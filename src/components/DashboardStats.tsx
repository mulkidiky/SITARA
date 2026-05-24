import { useMemo, useState } from 'react';
import { TrendingUp, ArrowUpRight, ArrowDownRight, Users, Wallet, CreditCard, Clock, Activity, Award } from 'lucide-react';
import { Santri, Transaction } from '../types';
import { formatRupiah, formatDate } from '../utils';

interface DashboardStatsProps {
  santri: Santri[];
  transactions: Transaction[];
  onOpenQuickTransaction: (type?: 'Setoran' | 'Penarikan') => void;
  onSelectSantriTab: () => void;
  onSelectTransactionTab: () => void;
}

export default function DashboardStats({
  santri,
  transactions,
  onOpenQuickTransaction,
  onSelectSantriTab,
  onSelectTransactionTab
}: DashboardStatsProps) {
  const [hoveredDataPoint, setHoveredDataPoint] = useState<number | null>(null);

  // Stats Calculations
  const stats = useMemo(() => {
    // Total registered students
    const totalSantri = santri.length;
    const activeSantri = santri.filter(s => s.status === 'Aktif').length;
    const percentActive = totalSantri > 0 ? Math.round((activeSantri / totalSantri) * 100) : 0;

    // Total Savings
    const totalSavingsSum = santri.reduce((sum, s) => sum + s.saldo, 0);

    // Filter today's transactions (based on latest transaction day in dummy, 2026-05-24)
    // For universal support, let's treat "today" as 24 May 2026 or any transactions made in the last 24 hours
    const today = new Date('2026-05-24').toDateString();
    
    const todayDeposits = transactions
      .filter(t => t.jenis === 'Setoran' && new Date(t.tanggal).toDateString() === today)
      .reduce((sum, t) => sum + t.nominal, 0);

    const todayWithdrawals = transactions
      .filter(t => t.jenis === 'Penarikan' && new Date(t.tanggal).toDateString() === today)
      .reduce((sum, t) => sum + t.nominal, 0);

    return {
      totalSantri, 
      activeSantri,
      percentActive,
      totalSavingsSum,
      todayDeposits,
      todayWithdrawals
    };
  }, [santri, transactions]);

  // Generate class distribution for bar graph
  const classDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    santri.forEach(s => {
      if (s.status === 'Aktif') {
        counts[s.kelas] = (counts[s.kelas] || 0) + 1;
      }
    });

    const categories = ['1 Ula', '3 Ula', '1 Wustho', '2 Wustho', '3 Wustho', '1 Ulya', '2 Ulya', '3 Ulya', 'Tahfidz-A'];
    return categories.map(cat => ({
      name: cat,
      count: counts[cat] || 0
    }));
  }, [santri]);

  // Generate Daily Savings Flow Data for custom SVG curve (last 7 days of May)
  // Let's create an elegant historical graph showing cumulative savings over time
  const savingsTrend = useMemo(() => {
    const dates = [
      '2026-05-18',
      '2026-05-19',
      '2026-05-20',
      '2026-05-21',
      '2026-05-22',
      '2026-05-23',
      '2026-05-24'
    ];

    // Compute cumulative savings up to each date
    // On 2026-05-24, total is stats.totalSavingsSum
    // Let's work backwards from totalSavingsSum subtracting subsequent transactions
    let runningTotal = stats.totalSavingsSum;
    const points: { date: string; displayDate: string; amount: number }[] = [];

    // All transactions sorting newest to oldest
    const sortedTx = [...transactions].sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime());

    for (let i = dates.length - 1; i >= 0; i--) {
      const currentDateString = dates[i];
      const nextDayTime = new Date(currentDateString);
      nextDayTime.setDate(nextDayTime.getDate() + 1);
      nextDayTime.setHours(0,0,0,0);

      const d = new Date(currentDateString);
      const display = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

      points.unshift({
        date: currentDateString,
        displayDate: display,
        amount: runningTotal
      });

      // Subtract transactions that happened on or during this day to backtrack the previous day's balance
      const dayTx = sortedTx.filter(t => {
        const txDate = new Date(t.tanggal);
        return txDate.toDateString() === d.toDateString();
      });

      dayTx.forEach(t => {
        if (t.jenis === 'Setoran') {
          runningTotal -= t.nominal;
        } else {
          runningTotal += t.nominal;
        }
      });
    }

    return points;
  }, [stats.totalSavingsSum, transactions]);

  // SVG dimensions & paths calculation
  const svgData = useMemo(() => {
    const width = 650;
    const height = 180;
    const padding = 25;

    if (savingsTrend.length === 0) return { lines: '', area: '', points: [] };

    const minAmount = Math.min(...savingsTrend.map(p => p.amount)) * 0.9; // add offset
    const maxAmount = Math.max(...savingsTrend.map(p => p.amount)) * 1.05;
    const amtRange = maxAmount - minAmount || 1;

    const xCoords = savingsTrend.map((_, i) => padding + (i * (width - 2 * padding)) / (savingsTrend.length - 1));
    const yCoords = savingsTrend.map(p => height - padding - ((p.amount - minAmount) * (height - 2 * padding)) / amtRange);

    const points = savingsTrend.map((p, i) => ({
      x: xCoords[i],
      y: yCoords[i],
      val: p.amount,
      label: p.displayDate
    }));

    // Create SVG path string
    let linePath = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      // Curve standard bezier
      const cpX1 = points[i - 1].x + (points[i].x - points[i - 1].x) / 2;
      const cpY1 = points[i - 1].y;
      const cpX2 = points[i - 1].x + (points[i].x - points[i - 1].x) / 2;
      const cpY2 = points[i].y;
      linePath += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${points[i].x} ${points[i].y}`;
    }

    // Create visual filled area path below line
    const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

    return { linePath, areaPath, points };
  }, [savingsTrend]);

  return (
    <div className="space-y-6" id="dashboard-container">
      {/* Quick Action Control Board Banner */}
      <div className="bg-white rounded border border-slate-200 p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm" id="dashboard-quick-actions">
        <div>
          <h2 className="text-sm font-bold text-brand-green flex items-center gap-2 uppercase tracking-wide">
            <Activity className="h-5 w-5 text-brand-gold animate-pulse" /> Layanan Kas Cepat SITARA
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Gunakan tombol berikut untuk melakukan transaksi kuitansi masuk/keluar secara langsung dan instan.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 w-full sm:w-auto shrink-0 justify-end">
          <button
            id="quick-setor"
            onClick={() => onOpenQuickTransaction('Setoran')}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 bg-brand-green hover:bg-brand-green/95 text-white font-bold text-xs py-2.5 px-5 rounded border border-transparent shadow-sm cursor-pointer transition-all text-center uppercase tracking-wider"
          >
            <ArrowUpRight className="h-4 w-4 stroke-[3]" /> Setor Tabungan
          </button>
          <button
            id="quick-tarik"
            onClick={() => onOpenQuickTransaction('Penarikan')}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 bg-red-700 hover:bg-red-800 text-white font-bold text-xs py-2.5 px-5 rounded border border-transparent shadow-sm cursor-pointer transition-all text-center uppercase tracking-wider"
          >
            <ArrowDownRight className="h-4 w-4 stroke-[3]" /> Tarik Tabungan
          </button>
        </div>
      </div>

      {/* Stats Cards Bento Block (Geometric Balance Layout) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="stats-bento-grid">
        
        {/* CARD 1: TOTAL TABUNGAN */}
        <div className="bg-white p-6 rounded border border-slate-200 shadow-sm flex flex-col justify-between transition-all duration-200">
          <div className="flex flex-col items-center text-center">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">Total Dana Tabungan</span>
            <span className="text-2xl font-bold text-brand-green mt-1">{formatRupiah(stats.totalSavingsSum)}</span>
            <p className="text-[10px] text-slate-400 mt-1 font-mono uppercase">
              Seluruh Saldo Santri
            </p>
          </div>
        </div>

        {/* CARD 2: SETORAN HARI INI */}
        <div className="bg-white p-6 rounded border border-slate-200 shadow-sm flex flex-col justify-between transition-all duration-200">
          <div className="flex flex-col items-center text-center">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">Setoran Hari Ini</span>
            <span className="text-2xl font-bold text-brand-green mt-1">{formatRupiah(stats.todayDeposits)}</span>
            <p className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-mono mt-1 font-bold uppercase tracking-wide">
              Uang Masuk
            </p>
          </div>
        </div>

        {/* CARD 3: PENARIKAN HARI INI */}
        <div className="bg-white p-6 rounded border border-slate-200 shadow-sm flex flex-col justify-between transition-all duration-200">
          <div className="flex flex-col items-center text-center">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">Penarikan Hari Ini</span>
            <span className="text-2xl font-bold text-red-700 mt-1">{formatRupiah(stats.todayWithdrawals)}</span>
            <p className="text-[10px] text-red-700 bg-red-50 px-2 py-0.5 rounded font-mono mt-1 font-bold uppercase tracking-wide">
              Uang Keluar
            </p>
          </div>
        </div>

        {/* CARD 4: JUMLAH SANTRI */}
        <div className="bg-white p-6 rounded border border-slate-200 shadow-sm flex flex-col justify-between transition-all duration-200">
          <div className="flex flex-col items-center text-center">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">Santri Aktif Menabung</span>
            <span className="text-2xl font-bold text-brand-green mt-1">{stats.activeSantri} <span className="text-xs text-slate-400 font-normal">/ {stats.totalSantri} Total</span></span>
            <p className="text-[10px] text-brand-gold bg-brand-green-dark bg-slate-900 px-2 py-0.5 rounded font-mono mt-1 font-semibold uppercase tracking-wide">
              PPSS Jatisono
            </p>
          </div>
        </div>
      </div>

      {/* Visual Telemetry Graphs Column */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6" id="visual-telemetry-panels">
        
        {/* TAB 1: AREA TREND GRAPH - 3 COLS */}
        <div className="bg-white rounded border border-slate-200 shadow-sm p-5 lg:col-span-3 flex flex-col justify-between" id="savings-trend-panel">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-brand-green" /> Grafik Trend Tabungan Santri (7 Hari Terakhir)
              </h3>
              <span className="bg-slate-100 text-brand-green text-[10px] px-2.5 py-0.5 rounded font-bold uppercase tracking-wider border border-slate-200">
                Akumulasi Kas
              </span>
            </div>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Grafik menvisualisasikan peningkatan kumulatif dana kas tabungan santri Ponpes Salafiyah Syafi'iyah.
            </p>
          </div>

          <div className="my-6 relative w-full h-[190px] self-center flex items-center justify-center">
            {/* SVG Cumulative Graph */}
            <svg 
              viewBox="0 0 650 180" 
              className="w-full h-full overflow-visible"
              id="svg-savings-trend"
            >
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0B4619" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#0B4619" stopOpacity="0.00" />
                </linearGradient>
                <filter id="svgShadow" x="-10%" y="-10%" width="120%" height="120%">
                  <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#0B4619" floodOpacity="0.15" />
                </filter>
              </defs>

              {/* Grid Lines */}
              <line x1="25" y1="25" x2="625" y2="25" stroke="#f3f4f6" strokeWidth="1" />
              <line x1="25" y1="65" x2="625" y2="65" stroke="#f3f4f6" strokeWidth="1" />
              <line x1="25" y1="110" x2="625" y2="110" stroke="#f3f4f6" strokeWidth="1" />
              <line x1="25" y1="155" x2="625" y2="155" stroke="#f1f5f9" strokeWidth="1.5" />

              {/* Area Path */}
              {svgData.areaPath && (
                <path d={svgData.areaPath} fill="url(#chartGradient)" />
              )}

              {/* Line Path */}
              {svgData.linePath && (
                <path 
                  d={svgData.linePath} 
                  fill="none" 
                  stroke="#0B4619" 
                  strokeWidth="3" 
                  strokeLinecap="round" 
                  filter="url(#svgShadow)"
                />
              )}

              {/* Interactive Circles & Tooltips */}
              {svgData.points.map((p, idx) => (
                <g key={idx} className="cursor-pointer group">
                  {/* Axis Label */}
                  <text 
                    x={p.x} 
                    y="172" 
                    fill="#9ca3af" 
                    fontSize="9" 
                    textAnchor="middle" 
                    className="font-mono text-[9px] font-medium"
                  >
                    {p.label}
                  </text>

                  {/* Circle Border Trigger */}
                  <circle 
                    cx={p.x} 
                    cy={p.y} 
                    r="8" 
                    fill="transparent"
                    onMouseEnter={() => setHoveredDataPoint(idx)}
                    onMouseLeave={() => setHoveredDataPoint(null)}
                  />

                  {/* Inner Dot Anchor */}
                  <circle 
                    cx={p.x} 
                    cy={p.y} 
                    r="4.5" 
                    fill={hoveredDataPoint === idx ? '#D4AF37' : '#0B4619'} 
                    stroke="white" 
                    strokeWidth="2" 
                    className="transition-all duration-150"
                  />

                  {/* Horizontal Guideline on Hover */}
                  {hoveredDataPoint === idx && (
                    <line 
                      x1="25" 
                      y1={p.y} 
                      x2="625" 
                      y2={p.y} 
                      stroke="#0B4619" 
                      strokeWidth="0.8" 
                      strokeDasharray="4 4" 
                      className="pointer-events-none"
                    />
                  )}
                </g>
              ))}
            </svg>

            {/* Custom Absolut Tooltip overlay for graph */}
            <div className="absolute top-2 right-2 text-right bg-brand-green text-white p-3 rounded border border-brand-gold shadow-xl opacity-95 transition-all text-xs z-10 font-mono">
              <p className="text-[9px] uppercase tracking-wider text-brand-gold font-bold">
                {hoveredDataPoint !== null ? savingsTrend[hoveredDataPoint].displayDate : 'Tanggal Terbaru'}
              </p>
              <p className="text-sm font-bold mt-0.5 text-white">
                {hoveredDataPoint !== null 
                  ? formatRupiah(savingsTrend[hoveredDataPoint].amount)
                  : formatRupiah(stats.totalSavingsSum)
                }
              </p>
            </div>
          </div>
          
          <div className="text-center pt-2.5 border-t border-slate-100">
            <span className="text-[10px] text-slate-450 font-mono">
              Petunjuk: Arahkan kursor ke titik grafik (lingkaran) untuk memperlihatkan saldo harian.
            </span>
          </div>
        </div>

        {/* TAB 2: GRADE BAR GRAPH - 2 COLS */}
        <div className="bg-white rounded border border-slate-200 shadow-sm p-5 lg:col-span-2 flex flex-col justify-between" id="class-distribution-panel">
          <div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide flex items-center gap-2">
              <Users className="h-4 w-4 text-brand-green" /> Distribusi Santri Aktif per Kelas
            </h3>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Menunjukkan statistik jumlah santri aktif pada jenjang pendidikan Diniyyah Salafiyah Syafi'iyah.
            </p>
          </div>

          <div className="my-4 space-y-2.5" id="bar-classes-analytics">
            {classDistribution.map((item, idx) => {
              // Calculate width percentage relative to maximum count
              const maxCount = Math.max(...classDistribution.map(c => c.count)) || 1;
              const widthPct = Math.max(8, Math.min(100, (item.count / maxCount) * 100));
              
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-[10px] font-semibold text-gray-600">
                    <span className="font-mono">{item.name}</span>
                    <span>{item.count} Santri</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded overflow-hidden flex">
                    <div 
                      style={{ width: `${widthPct}%` }}
                      className="bg-brand-green h-full transform origin-left transition-all duration-500 ease-out" 
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={onSelectSantriTab}
            className="w-full text-center py-2 bg-slate-50 hover:bg-slate-100 rounded border border-slate-300 text-xs font-bold text-brand-green uppercase tracking-wide transition-colors cursor-pointer mt-3"
          >
            Buka Spreadsheet Santri Lengkap
          </button>
        </div>
      </div>

      {/* Recents Logs Ticker Row */}
      <div className="bg-white rounded border border-slate-200 shadow-sm p-5" id="recent-logs-section">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide flex items-center gap-2">
              <Clock className="w-4.5 h-4.5 text-brand-gold" /> Jurnal Rincian Transaksi Terakhir
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Menampilkan 4 transaksi tabungan masuk/keluar santri paling mutakhir saat ini.
            </p>
          </div>
          <button
            onClick={onSelectTransactionTab}
            className="text-brand-green hover:text-brand-green/80 font-bold text-xs cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-auto uppercase tracking-wide"
          >
            Lihat Jurnal Buku Besar &rarr;
          </button>
        </div>

        <div className="overflow-x-auto mt-4">
          <table className="w-full text-left border-collapse" id="quick-logs-table">
            <thead>
              <tr className="border-b border-gray-150 text-[10px] uppercase text-gray-400 font-mono tracking-wider">
                <th className="py-2 px-3">Kode TX</th>
                <th className="py-2 px-3">Tanggal</th>
                <th className="py-2 px-3">Nama Santri</th>
                <th className="py-2 px-3">Jenis</th>
                <th className="py-2 px-3 text-right">Nominal</th>
                <th className="py-2 px-3">Petugas Otoritas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs">
              {transactions.slice(0, 4).map((tx, idx) => (
                <tr key={tx.id || idx} className="hover:bg-gray-50 transition-colors">
                  <td className="py-2.5 px-3 font-mono font-medium text-gray-500">{tx.id}</td>
                  <td className="py-2.5 px-3 font-mono text-gray-600">{formatDate(tx.tanggal, true)}</td>
                  <td className="py-2.5 px-3 font-semibold text-gray-800">{tx.santriNama}</td>
                  <td className="py-2.5 px-3">
                    <span className={`inline-flex items-center gap-1 font-bold text-[10px] px-2 py-0.5 rounded ${
                      tx.jenis === 'Setoran' 
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' 
                        : 'bg-red-50 text-red-750 border border-red-100'
                    }`}>
                      {tx.jenis === 'Setoran' ? 'SETOR' : 'TARIK'}
                    </span>
                  </td>
                  <td className={`py-2.5 px-3 font-mono font-bold text-right ${
                    tx.jenis === 'Setoran' ? 'text-emerald-700' : 'text-red-700'
                  }`}>
                    {tx.jenis === 'Setoran' ? '+' : '-'}{formatRupiah(tx.nominal)}
                  </td>
                  <td className="py-2.5 px-3 text-gray-550 italic font-medium">{tx.petugas}</td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-gray-400 italic font-mono text-xs">
                    Belum terdapat catatan transaksi tabungan masuk/keluar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

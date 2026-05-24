import { useState, useMemo } from 'react';
import { 
  FileSpreadsheet, Search, SlidersHorizontal, Download, 
  ArrowUpRight, ArrowDownRight, Calendar, UserCheck
} from 'lucide-react';
import { Transaction, Officer } from '../types';
import { formatRupiah, formatDate, calculateFormula } from '../utils';

interface SpreadsheetTransactionsProps {
  transactions: Transaction[];
  officers: Officer[];
}

export default function SpreadsheetTransactions({ transactions, officers }: SpreadsheetTransactionsProps) {
  // Select highlight
  const [selectedRow, setSelectedRow] = useState<number | null>(null);

  // Filters & Sorting state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('Semua');
  const [filterOfficer, setFilterOfficer] = useState('Semua');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Auto compile list of active officers from transaction history logs
  const availableOfficersFromTx = useMemo(() => {
    const list = new Set(transactions.map(t => t.petugas));
    return Array.from(list).sort();
  }, [transactions]);

  // Execute Spreadsheet Filters
  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      // 1. Text Search query (ID Santri, Nama, Keterangan, ID TX)
      const query = searchQuery.toLowerCase().trim();
      const matchQuery = 
        query === '' ||
        tx.id.toLowerCase().includes(query) ||
        tx.santriId.toLowerCase().includes(query) ||
        tx.santriNama.toLowerCase().includes(query) ||
        tx.keterangan.toLowerCase().includes(query);

      // 2. Transaction Type Setor/Tarik
      const matchType = filterType === 'Semua' || tx.jenis === filterType;

      // 3. Officer/Petugas Filter
      const matchOfficer = filterOfficer === 'Semua' || tx.petugas === filterOfficer;

      // 4. Date Range
      let matchDate = true;
      if (startDate) {
        const sTime = new Date(startDate).getTime();
        const txTime = new Date(tx.tanggal).getTime();
        matchDate = matchDate && txTime >= sTime;
      }
      if (endDate) {
        // Enforce boundary end of day
        const eTime = new Date(endDate);
        eTime.setHours(23, 59, 59, 999);
        const txTime = new Date(tx.tanggal).getTime();
        matchDate = matchDate && txTime <= eTime.getTime();
      }

      return matchQuery && matchType && matchOfficer && matchDate;
    });
  }, [transactions, searchQuery, filterType, filterOfficer, startDate, endDate]);

  // Calculate Ledger Statistics based on filtered records
  const statistics = useMemo(() => {
    const count = filteredTransactions.length;
    
    const setoranSum = filteredTransactions
      .filter(t => t.jenis === 'Setoran')
      .reduce((sum, t) => sum + t.nominal, 0);

    const penarikanSum = filteredTransactions
      .filter(t => t.jenis === 'Penarikan')
      .reduce((sum, t) => sum + t.nominal, 0);

    const netCashflow = setoranSum - penarikanSum;

    return {
      count,
      setoranSum,
      penarikanSum,
      netCashflow
    };
  }, [filteredTransactions]);

  // Export ledger spreadsheet data to CSV
  const handleExportCSV = () => {
    const csvHeaders = [
      { key: 'id' as keyof Transaction, label: 'Kode Transaksi (TX)' },
      { key: 'tanggal' as keyof Transaction, label: 'Tanggal Kas' },
      { key: 'santriId' as keyof Transaction, label: 'No Rekening Santri' },
      { key: 'santriNama' as keyof Transaction, label: 'Nama Santri' },
      { key: 'jenis' as keyof Transaction, label: 'Jenis Mutasi' },
      { key: 'nominal' as keyof Transaction, label: 'Nominal Mutasi' },
      { key: 'keterangan' as keyof Transaction, label: 'Keterangan' },
      { key: 'petugas' as keyof Transaction, label: 'Petugas Otentik' },
    ];

    const d = new Date().toISOString().split('T')[0];
    const filename = `Jurnal_Kas_Tabungan_Santri_PPSS_${d}`;

    // Prepend UTF-8 BOM and sep=; for Excel double-click auto-column formatting
    let csvContent = '\uFEFFsep=;\r\n' + csvHeaders.map(lh => `"${lh.label}"`).join(';') + '\r\n';

    filteredTransactions.forEach(item => {
      const row = csvHeaders.map(lh => {
        let val = item[lh.key];
        if (lh.key === 'nominal') val = String(val); // numeric column
        return `"${String(val || '').replace(/"/g, '""')}"`;
      });
      csvContent += row.join(';') + '\r\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded border border-slate-200 shadow-sm overflow-hidden" id="spreadsheet-transaction-workspace">
      
      {/* Spreadsheet Workspace Control Ribbon (Geometric Balance Layout) */}
      <div className="bg-brand-green text-white px-5 py-4 sm:flex sm:items-center sm:justify-between border-b-4 border-brand-gold gap-4" id="ledger-ribbon">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="h-6 w-6 text-brand-gold" />
          <div>
            <h2 className="text-sm font-bold tracking-wide uppercase flex items-center gap-1.5 text-white">
              Buku Kas Besar / Jurnal Transaksi
            </h2>
            <p className="text-[10px] text-white/80">
              Pencatatan rincian debet & kredit tabungan santri lengkap dengan ringkasan mutasi bersih.
            </p>
          </div>
        </div>

        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-brand-gold hover:bg-brand-gold/90 text-brand-green text-xs font-bold rounded transition-all cursor-pointer shadow-sm"
        >
          <Download className="w-3.5 h-3.5" /> Ekspor Buku Kas (.csv)
        </button>
      </div>

      {/* FILTRATION SYSTEM BOX */}
      <div className="bg-slate-50 border-b border-slate-200 p-4 space-y-3" id="ledger-filters">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          
          {/* Query Search */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Cari Kata Kunci</label>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ID, Nama, Memo..."
                className="w-full bg-white text-slate-900 font-semibold text-xs pl-8 pr-3 py-1.5 rounded border border-slate-300 focus:outline-none focus:ring-1 focus:ring-brand-green focus:border-brand-green shadow-inner"
              />
            </div>
          </div>

          {/* Type Filter */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Jenis Mutasi</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full bg-white text-slate-900 font-bold text-xs p-1.5 rounded border border-slate-300 focus:outline-none focus:ring-1 focus:ring-brand-green focus:border-brand-green"
            >
              <option value="Semua">Semua Mutasi (Setor/Tarik)</option>
              <option value="Setoran">Setoran (Kredit/Masuk)</option>
              <option value="Penarikan">Penarikan (Debet/Keluar)</option>
            </select>
          </div>

          {/* Officer Filter */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Otorisasi Petugas</label>
            <select
              value={filterOfficer}
              onChange={(e) => setFilterOfficer(e.target.value)}
              className="w-full bg-white text-slate-900 font-bold text-xs p-1.5 rounded border border-slate-300 focus:outline-none focus:ring-1 focus:ring-brand-green focus:border-brand-green"
            >
              <option value="Semua">Semua Petugas</option>
              {availableOfficersFromTx.map(off => (
                <option key={off} value={off}>{off}</option>
              ))}
            </select>
          </div>

          {/* Start Date */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-brand-green" /> Dari Tanggal
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-white text-slate-900 text-xs p-1.5 rounded border border-slate-300 focus:outline-none focus:ring-1 focus:ring-brand-green focus:border-brand-green font-mono font-bold"
            />
          </div>

          {/* End Date */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-brand-green" /> Sampai Tanggal
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-white text-slate-900 text-xs p-1.5 rounded border border-slate-300 focus:outline-none focus:ring-1 focus:ring-brand-green focus:border-brand-green font-mono font-bold"
            />
          </div>

        </div>
      </div>

      {/* SPREADSHEET TABLE GRID CONTROLLER */}
      <div className="overflow-x-auto" id="spreadsheet-transaction-grid">
        <table className="w-full border-collapse text-left text-xs bg-slate-100">
          <thead>
            {/* Column Alphabet indicators */}
            <tr className="bg-slate-200 border-b border-slate-300 text-center text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider">
              <th className="py-1.5 border-r border-slate-300 w-10 text-center select-none bg-slate-250">#</th>
              <th className="py-1.5 border-r border-slate-300 w-24">A (Kode TX)</th>
              <th className="py-1.5 border-r border-slate-300 w-44">B (Tanggal & Jam)</th>
              <th className="py-1.5 border-r border-slate-300 w-28">C (No Rekening)</th>
              <th className="py-1.5 border-r border-slate-300 w-48">D (Nama Lengkap Santri)</th>
              <th className="py-1.5 border-r border-slate-300 w-24">E (Jenis Mutasi)</th>
              <th className="py-1.5 border-r border-slate-300 text-right pr-4">F (Nominal Rupiah)</th>
              <th className="py-1.5 border-r border-slate-300 w-64">G (Keterangan / Keperluan)</th>
              <th className="py-1.5 w-44">H (Petugas Otoritas)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {filteredTransactions.map((row, idx) => {
              const isSelected = selectedRow === idx;
              return (
                <tr 
                  key={row.id || idx}
                  onClick={() => setSelectedRow(idx)}
                  className={`border-b border-slate-200 hover:bg-slate-50 transition-colors cursor-cell select-none ${
                    isSelected ? 'bg-amber-100/70 font-semibold ring-1 ring-brand-gold ring-inset' : ''
                  }`}
                >
                  {/* Row Indicator */}
                  <td className="bg-slate-50 border-r border-slate-300 text-center font-mono text-[10px] text-slate-450 py-3 font-bold">
                    {idx + 1}
                  </td>

                  {/* A (ID TX) */}
                  <td className="p-2 border-r border-slate-200 font-mono font-bold text-slate-400 text-center">
                    {row.id}
                  </td>

                  {/* B (Tanggal) */}
                  <td className="p-2 border-r border-slate-200 font-mono text-slate-600 font-semibold">
                    {formatDate(row.tanggal, true)}
                  </td>

                  {/* C (No Rekening) */}
                  <td className="p-2 border-r border-slate-200 font-mono font-bold text-center text-brand-green">
                    {row.santriId}
                  </td>

                  {/* D (Nama Santri) */}
                  <td className="p-2 border-r border-slate-200 font-bold text-slate-800">
                    {row.santriNama}
                  </td>

                  {/* E (Jenis Mutasi: Setor/Tarik) */}
                  <td className="p-2 border-r border-slate-200 text-center">
                    <span className={`inline-flex items-center gap-1 font-bold text-[10px] px-2 py-0.5 rounded border uppercase tracking-wider ${
                      row.jenis === 'Setoran' 
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-150' 
                        : 'bg-red-50 text-red-750 border border-red-150'
                    }`}>
                      {row.jenis === 'Setoran' ? 'SETOR' : 'TARIK'}
                    </span>
                  </td>

                  {/* F (Nominal) */}
                  <td className={`p-2 border-r border-slate-200 text-right pr-4 font-mono font-bold ${
                    row.jenis === 'Setoran' ? 'text-emerald-700' : 'text-red-700'
                  }`}>
                    {row.jenis === 'Setoran' ? '+' : '-'}{formatRupiah(row.nominal)}
                  </td>

                  {/* G (Keterangan) */}
                  <td className="p-2 border-r border-slate-200 text-slate-600 italic font-semibold">
                    {row.keterangan || '-'}
                  </td>

                  {/* H (Petugas) */}
                  <td className="p-2 text-slate-700 font-bold italic">
                    {row.petugas}
                  </td>

                </tr>
              );
            })}

            {filteredTransactions.length === 0 && (
              <tr>
                <td colSpan={9} className="py-12 bg-slate-50 text-center text-slate-400 italic text-xs font-mono">
                  Belum ada baris transaksi tabungan yang sesuai dengan filter pencarian di atas.
                </td>
              </tr>
            )}
          </tbody>

          {/* SPREADSHEET SUMMARIES */}
          <tfoot>
            {/* Calculation Row: Setoran */}
            <tr className="bg-slate-100 text-xs font-bold text-brand-green border-t-2 border-brand-green uppercase">
              <td className="bg-slate-200 border-r border-slate-300 text-center font-mono text-base font-bold text-brand-green">∑</td>
              <td colSpan={5} className="p-3 border-r border-slate-200 font-bold text-brand-green">
                TOTAL AKUMULASI KREDIT (SETORAN SANTRI)
              </td>
              <td className="p-3 text-right font-mono font-black text-emerald-800 text-xs text-right pr-4 border-r border-slate-300 bg-emerald-50">
                +{formatRupiah(statistics.setoranSum)}
              </td>
              <td colSpan={2} className="bg-slate-200"></td>
            </tr>

            {/* Calculation Row: Penarikan */}
            <tr className="bg-slate-100 text-xs font-bold text-red-800 border-t border-slate-300 uppercase">
              <td className="bg-slate-200 border-r border-slate-300 text-center font-mono text-base font-bold text-red-800">∑</td>
              <td colSpan={5} className="p-3 border-r border-slate-200 font-bold text-red-850">
                TOTAL AKUMULASI DEBET (PENARIKAN SANTRI)
              </td>
              <td className="p-3 text-right font-mono font-black text-red-850 text-xs text-right pr-4 border-r border-slate-300 bg-red-50">
                -{formatRupiah(statistics.penarikanSum)}
              </td>
              <td colSpan={2} className="bg-slate-200"></td>
            </tr>

            {/* Calculation Row: Selisih Net Balance */}
            <tr className="bg-slate-100 text-xs font-bold text-slate-755 border-t border-slate-300 uppercase">
              <td className="bg-slate-200 border-r border-slate-300 text-center font-mono text-base font-bold text-slate-600">∑</td>
              <td colSpan={5} className="p-3 border-r border-slate-200 font-bold text-slate-700">
                ARUS MUTASI BERSIH (NET CASHFLOW SELISIH_KAS)
              </td>
              <td className={`p-3 text-right font-mono font-black text-xs text-right pr-4 border-r border-slate-300 bg-white ${
                statistics.netCashflow >= 0 ? 'text-emerald-700' : 'text-red-700'
              }`}>
                {statistics.netCashflow >= 0 ? '+' : ''}{formatRupiah(statistics.netCashflow)}
              </td>
              <td colSpan={2} className="bg-slate-200 font-mono text-[10px] text-slate-500 font-bold px-3 normal-case tracking-wide">
                Total data terhitung: {statistics.count} baris transaksi
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

    </div>
  );
}

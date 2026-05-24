import { useState, useMemo, useRef } from 'react';
import { 
  Book, Printer, Search, User, CreditCard, Award, 
  MapPin, Phone, History, Calendar, CheckSquare, Sparkles, X
} from 'lucide-react';
import { Santri, Transaction } from '../types';
import { formatRupiah, formatDate } from '../utils';

interface PassbookViewProps {
  santri: Santri[];
  transactions: Transaction[];
}

export default function PassbookView({ santri, transactions }: PassbookViewProps) {
  const [selectedId, setSelectedId] = useState<string>(santri[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receiptTx, setReceiptTx] = useState<Transaction | null>(null);

  const printAreaRef = useRef<HTMLDivElement>(null);

  // Active student object
  const activeSantri = useMemo(() => {
    return santri.find(s => s.id === selectedId);
  }, [selectedId, santri]);

  // Compute this specific student's complete transaction journal sorted oldest to newest to compute running balance
  const activeSantriTransactions = useMemo(() => {
    if (!selectedId) return [];
    
    // Sort oldest first to calculate running balance correctly
    const filtered = transactions
      .filter(t => t.santriId === selectedId)
      .sort((a, b) => new Date(a.tanggal).getTime() - new Date(b.tanggal).getTime());

    let runningBalance = 0;
    return filtered.map(t => {
      if (t.jenis === 'Setoran') {
        runningBalance += t.nominal;
      } else {
        runningBalance -= t.nominal;
      }
      return {
        ...t,
        runningBalance
      };
    }).reverse(); // Reverse back to show newest at the top
  }, [selectedId, transactions]);

  // Search filter for students
  const filteredSantri = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return santri.filter(s => 
      q === '' ||
      s.nama.toLowerCase().includes(q) ||
      s.id.toLowerCase().includes(q) ||
      s.kelas.toLowerCase().includes(q)
    );
  }, [searchQuery, santri]);

  // Trigger browser statement print
  const handlePrintStatement = () => {
    window.print();
  };

  // Trigger individual thermal receipt printing modal
  const handleOpenReceipt = (tx: Transaction) => {
    setReceiptTx(tx);
    setShowReceiptModal(true);
  };

  const handlePrintThermalReceipt = () => {
    const printContent = document.getElementById('thermal-receipt-container')?.innerHTML;
    const originalContent = document.body.innerHTML;
    
    if (printContent) {
      const win = window.open('', '_blank');
      if (win) {
        win.document.write(`
          <html>
            <head>
              <title>Print Kuitansi SSP</title>
              <style>
                body {
                  font-family: 'Courier New', Courier, monospace;
                  width: 80mm;
                  margin: 0;
                  padding: 10px;
                  font-size: 12px;
                  color: #000;
                  line-height: 1.4;
                }
                .text-center { text-align: center; }
                .text-right { text-align: right; }
                .bold { font-weight: bold; }
                .divider { border-top: 1px dashed #000; margin: 8px 0; }
                .ticket-header { margin-bottom: 12px; }
                .kv-row { display: flex; justify-content: space-between; margin-bottom: 4px; }
                .nominal-box { 
                  border: 1px solid #000; 
                  padding: 8px; 
                  text-align: center; 
                  font-size: 15px; 
                  font-weight: bold; 
                  margin: 10px 0; 
                }
                @media print {
                  @page { margin: 0; }
                }
              </style>
            </head>
            <body onload="window.print(); window.close();">
              ${printContent}
            </body>
          </html>
        `);
        win.document.close();
      }
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="digital-passbook-view">
      
      {/* LEFT COLUMN: CHOOSE STUDENT COLUMN (4 COLS) */}
      <div className="bg-white rounded border border-slate-200 shadow-sm p-4 lg:col-span-4 flex flex-col h-[75vh]">
        <div className="border-b border-slate-200 pb-3 mb-3">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 font-sans">
            <Search className="w-4 h-4 text-brand-green" /> Pilih Rekening Santri
          </h3>
          <p className="text-[10px] text-slate-500 mt-0.5">
            Temukan akun santri aktif untuk membuka rincian riwayat buku tabungan saku.
          </p>
        </div>

        {/* Filter input */}
        <div className="relative mb-3">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Ketik ID, Nama, atau Kelas..."
            className="w-full bg-white text-slate-900 font-semibold text-xs pl-8 pr-3 py-2 rounded border border-slate-300 focus:outline-none focus:ring-1 focus:ring-brand-green shadow-inner"
          />
        </div>

        {/* Scrollable List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-200 border border-slate-200 rounded" id="passbook-students-list">
          {filteredSantri.map(s => (
            <button
              key={s.id}
              onClick={() => setSelectedId(s.id)}
              className={`w-full text-left p-3 flex items-center justify-between transition-colors cursor-pointer ${
                selectedId === s.id
                  ? 'bg-slate-100 border-l-4 border-brand-green text-slate-900 font-bold'
                  : 'hover:bg-slate-50 text-slate-700'
              }`}
            >
              <div>
                <p className="font-bold text-xs truncate max-w-[180px]">{s.nama}</p>
                <p className="text-[9.5px] text-slate-450 font-mono mt-0.5 font-bold">
                  {s.id} &bull; Kelas {s.kelas}
                </p>
              </div>
              <span className="font-mono text-xs font-bold text-slate-900 shrink-0">
                {formatRupiah(s.saldo)}
              </span>
            </button>
          ))}
          {filteredSantri.length === 0 && (
            <div className="p-8 text-center text-slate-400 italic font-mono text-[10px]/relaxed bg-slate-50 rounded">
              Tidak ditemukan santri aktif.
            </div>
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: PASSBOOK LEDGER PANEL (8 COLS) */}
      <div className="lg:col-span-8 space-y-6">
        {activeSantri ? (
          <div className="bg-white rounded border border-slate-200 shadow-sm overflow-hidden" ref={printAreaRef} id="printable-area-buku-tabungan">
            
            {/* Elegant Passbook Cover Header Accent */}
            <div className="print:hidden bg-brand-green p-6 text-white border-b-4 border-brand-gold relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#ffffff_1.5px,transparent_1.5px)] [background-size:20px_20px]" />
              
              <div className="flex items-center gap-4 z-10">
                <div className="p-3 bg-brand-gold text-brand-green font-black rounded">
                  <Book className="w-8 h-8" />
                </div>
                <div>
                  <span className="bg-brand-gold/20 text-brand-gold text-[9px] font-mono tracking-widest px-2.5 py-0.5 rounded border border-brand-gold/30 uppercase font-black">
                    BUKU REKENING TABUNGAN
                  </span>
                  <h2 className="text-xl font-bold tracking-tight mt-1 text-white">{activeSantri.nama}</h2>
                  <p className="text-xs text-white/90 mt-0.5 font-mono">
                    Nomor Rekening Buku: <span className="font-bold text-brand-gold">{activeSantri.id}</span>
                  </p>
                </div>
              </div>

              <button
                onClick={handlePrintStatement}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-brand-gold hover:bg-brand-gold/90 text-brand-green font-bold text-xs rounded shadow-sm cursor-pointer transition-colors z-10 self-start md:self-auto uppercase tracking-wider"
              >
                <Printer className="w-4 h-4" /> Cetak (A4)
              </button>
            </div>

            {/* PRINT ONLY STATEMENT BANNER (Visible on Printer Statement paper) */}
            <div className="hidden print:block p-6 border-b-4 border-brand-green mb-6 font-serif">
              <div className="text-center">
                <h2 className="text-xl font-bold uppercase tracking-wide">Pondok Pesantren Salafiyah Syafi'iyah Jatisono</h2>
                <p className="text-xs italic text-gray-500">Jatisono, Gajah, Gajah, Kabupaten Demak, Jawa Tengah</p>
                <p className="text-sm font-bold mt-2 border-y border-amber-500 py-1 uppercase tracking-widest">
                  BUKU LAPORAN PERUBAHAN SALDO TABUNGAN SANTRI (REKENING KORAN)
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4 text-xs font-mono">
                <div>
                  <p><strong>NAMA SANTRI:</strong> {activeSantri.nama}</p>
                  <p><strong>NOMOR REKENING:</strong> {activeSantri.id}</p>
                  <p><strong>JENJANG DINIYAH:</strong> Kelas {activeSantri.kelas}</p>
                </div>
                <div className="text-right">
                  <p><strong>ALAMAT ASAL:</strong> {activeSantri.alamat}</p>
                  <p><strong>TANGGAL CETAK:</strong> {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  <p><strong>SALDO AKHIR:</strong> {formatRupiah(activeSantri.saldo)}</p>
                </div>
              </div>
            </div>

            {/* Santri Card Data info panel */}
            <div className="p-5 border-b border-slate-200 bg-slate-50/50 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs" id="passbook-student-profile-info">
              
              <div className="space-y-1 bg-white p-3 rounded border border-slate-200 relative">
                <div className="absolute right-3 top-3 bg-slate-100 text-brand-green p-1 rounded">
                  <User className="w-4 h-4" />
                </div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Profil Santri</p>
                <p className="font-bold text-slate-800 text-xs mt-1.5">{activeSantri.nama}</p>
                <p className="text-[10px] text-slate-500 font-mono font-bold">{activeSantri.gender === 'L' ? 'Laki-laki (Putra)' : 'Perempuan (Putri)'}</p>
              </div>

              <div className="space-y-1 bg-white p-3 rounded border border-slate-200 relative">
                <div className="absolute right-3 top-3 bg-slate-100 text-brand-green p-1 rounded">
                  <Award className="w-4 h-4" />
                </div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Kelas & Pendidikan</p>
                <p className="font-bold text-slate-800 text-xs mt-1.5">{activeSantri.kelas}</p>
                <p className="text-[10px] text-slate-500 font-semibold text-slate-500">Mulai Masuk: {formatDate(activeSantri.tanggalMasuk)}</p>
              </div>

              <div className="space-y-1 bg-white p-3 rounded border border-slate-200 relative">
                <div className="absolute right-3 top-3 bg-slate-100 text-brand-green p-1 rounded">
                  <MapPin className="w-4 h-4" />
                </div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Asal & Kontak Wali</p>
                <p className="font-bold text-slate-800 text-xs mt-1.5">{activeSantri.alamat}</p>
                <p className="text-[10px] text-slate-500 font-mono font-bold">{activeSantri.noHpOrangTua ? `Telepon: ${activeSantri.noHpOrangTua}` : 'Kontak belum direkam'}</p>
              </div>

            </div>

            {/* Individual Table History Ledger */}
            <div className="p-5" id="passbook-ledger-history-rows">
              <div className="flex items-center justify-between mb-4 print:hidden">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                  <History className="w-4 h-4 text-brand-green" /> Transaksi Terkait Rekening
                </h3>
                <span className="text-[10px] text-slate-500 font-mono font-bold uppercase">
                  Menampilkan {activeSantriTransactions.length} riwayat mutasi
                </span>
              </div>

              <div className="overflow-x-auto rounded border border-slate-200" id="statement-ledger-scrollbox">
                <table className="w-full text-left text-xs border-collapse bg-slate-50">
                  <thead>
                    <tr className="bg-slate-200 border-b border-slate-300 text-[10px] uppercase font-mono font-bold text-slate-500 tracking-wider">
                      <th className="py-2.5 px-3 w-24">Kode TX</th>
                      <th className="py-2.5 px-3 w-40">Tanggal Buku</th>
                      <th className="py-2.5 px-3 w-28 text-center">Mutasi</th>
                      <th className="py-2.5 px-3 text-right">Debit / Kredit</th>
                      <th className="py-2.5 px-3 text-right pr-4">Saldo Buku</th>
                      <th className="py-2.5 px-3 font-normal print:hidden">Keterangan</th>
                      <th className="py-2.5 px-3 text-center w-20 print:hidden">Kuitansi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-250 font-semibold bg-white">
                    {activeSantriTransactions.map((tx, idx) => {
                      const isSetor = tx.jenis === 'Setoran';
                      return (
                        <tr key={tx.id || idx} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-3 font-mono font-bold text-slate-400">{tx.id}</td>
                          <td className="py-3 px-3 font-mono text-slate-600">{formatDate(tx.tanggal, true)}</td>
                          <td className="py-3 px-3 text-center">
                            <span className={`inline-block font-bold text-[9px] px-2 py-0.5 rounded border uppercase ${
                              isSetor 
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-150' 
                                : 'bg-red-50 text-red-750 border border-red-150'
                            }`}>
                              {isSetor ? 'Setor' : 'Tarik'}
                            </span>
                          </td>
                          <td className={`py-3 px-3 text-right font-mono font-bold ${
                            isSetor ? 'text-emerald-700' : 'text-red-700'
                          }`}>
                            {isSetor ? '+' : '-'}{formatRupiah(tx.nominal)}
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-black text-slate-900 pr-4 bg-slate-50/40">
                            {formatRupiah(tx.runningBalance)}
                          </td>
                          <td className="py-3 px-3 text-slate-500 italic font-medium truncate max-w-[170px] print:hidden" title={tx.keterangan}>
                            {tx.keterangan || '-'}
                          </td>
                          <td className="py-3 px-3 text-center print:hidden">
                            <button
                              onClick={() => handleOpenReceipt(tx)}
                              className="inline-flex items-center gap-1 text-[10px] text-brand-green hover:bg-brand-gold hover:text-brand-green font-bold px-2 py-1 rounded border border-slate-300 transition-colors cursor-pointer"
                            >
                              <Printer className="w-3 h-3" /> Cetak
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {activeSantriTransactions.length === 0 && (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-slate-400 italic font-mono text-xs">
                          Belum terdaftar entri mutasi tabungan pada rekening ini.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* STATS AT TAB BOTTOM COVER */}
              <div className="mt-4 p-4 bg-slate-50 rounded border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 font-sans text-xs print:hidden">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-slate-200 text-brand-green rounded">
                    <History className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-850">Ikhtisar Rekening Buku</h4>
                    <p className="text-[10px] text-slate-500">Akumulasi likuiditas saku terhitung dari awal pembukaan rekening.</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-center sm:text-right shrink-0">
                  <div>
                    <p className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Frekuensi Transaksi</p>
                    <p className="font-mono font-bold text-slate-800 text-sm mt-0.5">{activeSantriTransactions.length} Kali Mutasi</p>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase font-bold text-brand-green tracking-wider">Saldo Suku Bersih</p>
                    <p className="font-mono font-black text-brand-green text-sm mt-0.5">{formatRupiah(activeSantri.saldo)}</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        ) : (
          <div className="bg-white rounded border border-slate-200 shadow-sm p-12 text-center text-slate-400 italic font-mono text-xs">
            Silakan pilih data rekening santri terlebih dahulu di kolom sebelah kiri.
          </div>
        )}
      </div>

      {/* INDIVIDUAL CARA SAKU THERMAL RECEIPT MODAL pop-up */}
      {showReceiptModal && receiptTx && (
        <>
          <div 
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 transition-opacity" 
            onClick={() => setShowReceiptModal(false)}
          />
          <div className="fixed inset-0 flex items-center justify-center p-4 z-55">
            <div className="bg-white rounded border-t-4 border-brand-green shadow-xl w-full max-w-sm overflow-hidden p-5 animate-in fade-in zoom-in-95 duration-100">
              
              <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-4">
                <h4 className="text-xs font-bold text-brand-green uppercase tracking-widest flex items-center gap-1 font-sans">
                  <Printer className="w-4 h-4" /> Kuitansi Transaksi
                </h4>
                <button 
                  onClick={() => setShowReceiptModal(false)}
                  className="p-1 text-slate-400 hover:text-slate-650 rounded border border-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* TICKET CONTAINER FOR PRINT EXTRACTION */}
              <div 
                id="thermal-receipt-container" 
                className="bg-slate-50 p-4 border border-dashed border-slate-300 rounded font-mono text-[11px] text-slate-900 leading-relaxed shadow-inner"
              >
                <div className="text-center ticket-header">
                  <p className="bold text-xs">PONDOK PESANTREN</p>
                  <p className="bold text-xs">SALAFIYAH SYAFI'IYAH JATISONO</p>
                  <p className="text-[9px]">Gajah - Demak - Jawa Tengah</p>
                  <p className="text-[9px]">Telp: (0291) Diniyyah Salafiyah</p>
                  <div className="divider"></div>
                  <p className="bold">BUKTI TRANSAKSI TABUNGAN</p>
                </div>

                <div className="kv-row mt-3">
                  <span>No Rek/SSP:</span>
                  <span className="bold">{receiptTx.santriId}</span>
                </div>
                <div className="kv-row">
                  <span>Nama Santri:</span>
                  <span className="bold text-right truncate max-w-[160px]">{receiptTx.santriNama}</span>
                </div>
                <div className="kv-row">
                  <span>ID Transaksi:</span>
                  <span>{receiptTx.id}</span>
                </div>
                <div className="kv-row">
                  <span>Jenis Kas:</span>
                  <span className="bold uppercase text-brand-green">{receiptTx.jenis === 'Setoran' ? 'SETORAN (MASUK)' : 'PENARIKAN (KELUAR)'}</span>
                </div>
                <div className="kv-row">
                  <span>Waktu Buku:</span>
                  <span>{formatDate(receiptTx.tanggal, true)}</span>
                </div>

                <div className="divider"></div>

                <div className="nominal-box p-3 bg-white border border-slate-250 rounded text-center font-bold text-sm my-3">
                  NOMINAL: <br />
                  <span className="text-brand-green text-base">{formatRupiah(receiptTx.nominal)}</span>
                </div>

                <div className="kv-row italic text-[10px] mt-2 mb-2 leading-tight">
                  <span>Catatan:</span>
                  <span className="text-right">"{receiptTx.keterangan || '-'}"</span>
                </div>

                <div className="divider"></div>

                <div className="grid grid-cols-2 gap-2 text-center text-[10px] mt-2">
                  <div>
                    <p>Otoritas Kas,</p>
                    <p className="mt-8 font-bold text-[9px] truncate">{receiptTx.petugas}</p>
                  </div>
                  <div>
                    <p>Penabung,</p>
                    <p className="mt-8 font-bold">({receiptTx.santriNama.split(' ')[0]})</p>
                  </div>
                </div>

                <div className="text-center text-[9px] mt-5 text-slate-400">
                  <p>*** Simpan Kuitansi ini sebagai ***</p>
                  <p>bukti transaksi tabungan yang sah</p>
                  <p>Syukron wa Jazaakumullahu Khairan</p>
                </div>
              </div>

              {/* Actions */}
              <div className="grid grid-cols-2 gap-2 mt-4 font-bold text-xs text-center">
                <button
                  type="button"
                  onClick={() => setShowReceiptModal(false)}
                  className="py-2.5 bg-white border border-slate-300 rounded hover:bg-slate-50 text-slate-700 cursor-pointer"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={handlePrintThermalReceipt}
                  className="py-2.5 bg-brand-green hover:bg-brand-green/95 rounded text-white font-bold cursor-pointer uppercase tracking-wider"
                >
                  Cetak Thermal
                </button>
              </div>

            </div>
          </div>
        </>
      )}

    </div>
  );
}

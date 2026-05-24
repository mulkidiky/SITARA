import { useState, useMemo, useEffect, FormEvent } from 'react';
import { 
  X, Check, Wallet, Search, ArrowUpRight, ArrowDownRight, 
  HelpCircle, AlertTriangle, FileText
} from 'lucide-react';
import { Santri, Transaction, Officer } from '../types';
import { formatRupiah } from '../utils';

interface TransactionFormProps {
  santri: Santri[];
  currentOfficer: Officer;
  onSubmitTransaction: (tx: Omit<Transaction, 'id' | 'tanggal' | 'petugas'>) => void;
  onClose: () => void;
  initialType?: 'Setoran' | 'Penarikan';
  initialSantriId?: string;
}

export default function TransactionForm({
  santri,
  currentOfficer,
  onSubmitTransaction,
  onClose,
  initialType = 'Setoran',
  initialSantriId = ''
}: TransactionFormProps) {
  // Form states
  const [jenis, setJenis] = useState<'Setoran' | 'Penarikan'>(initialType);
  const [selectedSantriId, setSelectedSantriId] = useState<string>(initialSantriId);
  const [searchQuery, setSearchQuery] = useState('');
  const [nominal, setNominal] = useState<string>('');
  const [keterangan, setKeterangan] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // If initialSantriId changes, update state
  useEffect(() => {
    if (initialSantriId) {
      setSelectedSantriId(initialSantriId);
    }
  }, [initialSantriId]);

  // Synchronize transaction type if changed
  useEffect(() => {
    if (initialType) {
      setJenis(initialType);
    }
  }, [initialType]);

  // Handle setting selected santri directly on match
  const activeSantri = useMemo(() => {
    return santri.find(s => s.id === selectedSantriId);
  }, [selectedSantriId, santri]);

  // Search filter for students selector
  const filteredSantriOptions = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return santri
      .filter(s => s.status === 'Aktif') // Only active students can do transactions
      .filter(s => 
        q === '' || 
        s.nama.toLowerCase().includes(q) || 
        s.id.toLowerCase().includes(q) ||
        s.kelas.toLowerCase().includes(q)
      );
  }, [searchQuery, santri]);

  // Incremental quick money click triggers
  const quickNominals = [10000, 20000, 50000, 100000, 200000, 500000];

  const handleQuickNominalClick = (amount: number) => {
    const current = parseFloat(nominal) || 0;
    setNominal(String(current + amount));
  };

  // Form Submission validator
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedSantriId) {
      setErrorMsg('Silakan pilih salah satu nama santri terlebih dahulu.');
      return;
    }

    const numericNominal = parseFloat(nominal);
    if (isNaN(numericNominal) || numericNominal <= 0) {
      setErrorMsg('Nominal transaksi harus lebih besar dari Rp 0.');
      return;
    }

    if (!activeSantri) {
      setErrorMsg('Data santri tidak ditemukan.');
      return;
    }

    // CRITICAL: Prevent withdrawal (Penarikan) if balance is insufficient
    if (jenis === 'Penarikan' && activeSantri.saldo < numericNominal) {
      setErrorMsg(`Saldo santri TIDAK mencukupi! Saldo saat ini hanya ${formatRupiah(activeSantri.saldo)}, sedangkan Anda menarik sebesar ${formatRupiah(numericNominal)}. Kuitansi keluar digagalkan secara otomatis.`);
      return;
    }

    onSubmitTransaction({
      santriId: selectedSantriId,
      santriNama: activeSantri.nama,
      jenis,
      nominal: numericNominal,
      keterangan: keterangan.trim() || (jenis === 'Setoran' ? 'Setor tabungan santri' : 'Tarik mandiri uang saku')
    });
  };

  return (
    <>
      {/* Blurred Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 transition-opacity" 
        onClick={onClose}
      />

      {/* Floating Center Card Container */}
      <div className="fixed inset-0 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded border border-slate-200 shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto transform scale-100 transition-all animate-in fade-in zoom-in-95 duration-100">
          
          {/* Header */}
          <div className="bg-brand-green text-white px-5 py-4 flex items-center justify-between border-b-4 border-brand-gold">
            <div className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-brand-gold" />
              <div>
                <h3 className="font-bold text-sm tracking-wide uppercase">
                  Formulir Transaksi Kas Masuk & Keluar
                </h3>
                <p className="text-[10px] text-white/80">
                  Otorisasi langsung oleh: <span className="text-brand-gold font-black">{currentOfficer.nama}</span>
                </p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="p-1 text-white/80 hover:text-white rounded border border-white/20 hover:bg-white/10 cursor-pointer transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
            {/* 1. TRANSACTION TYPE (SETOR vs TARIK) SELECTOR GATES */}
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">Jenis Transaksi Kas</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => { setJenis('Setoran'); setErrorMsg(null); }}
                  className={`py-3 px-4 rounded font-bold flex items-center justify-center gap-2 border shadow-sm transition-all cursor-pointer ${
                    jenis === 'Setoran'
                      ? 'bg-slate-100 text-slate-900 border-slate-300 border-l-4 border-l-brand-green'
                      : 'bg-white text-slate-705 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <ArrowUpRight className={`h-4 w-4 stroke-[3] ${jenis === 'Setoran' ? 'text-brand-green' : 'text-slate-400'}`} />
                  SETORAN (KAS MASUK)
                </button>

                <button
                  type="button"
                  onClick={() => { setJenis('Penarikan'); setErrorMsg(null); }}
                  className={`py-3 px-4 rounded font-bold flex items-center justify-center gap-2 border shadow-sm transition-all cursor-pointer ${
                    jenis === 'Penarikan'
                      ? 'bg-slate-100 text-slate-900 border-slate-300 border-l-4 border-l-red-650'
                      : 'bg-white text-slate-755 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <ArrowDownRight className={`h-4 w-4 stroke-[3] ${jenis === 'Penarikan' ? 'text-red-700' : 'text-slate-400'}`} />
                  PENARIKAN (KAS KELUAR)
                </button>
              </div>
            </div>

            {/* 2. CHOOSE STUDENT SEARCH SYSTEM */}
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                Pilih Akun Rekening Santri *
              </label>

              {activeSantri ? (
                // Selected student showcase badge
                <div className="p-3 bg-slate-50 hover:bg-slate-100 rounded border border-slate-200 flex items-center justify-between transition-colors">
                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 bg-brand-green text-white rounded flex items-center justify-center font-bold font-mono">
                      {activeSantri.gender}
                    </div>
                    <div>
                      <p className="font-bold text-slate-950 text-xs">{activeSantri.nama}</p>
                      <p className="text-[10px] text-slate-600 font-mono font-bold">
                        Rekening: {activeSantri.id} &bull; Kelas: {activeSantri.kelas} &bull; Asal: {activeSantri.alamat}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] text-slate-500 font-bold uppercase">Saldo Saku Aktif</p>
                    <p className="text-xs font-mono font-bold text-brand-green">{formatRupiah(activeSantri.saldo)}</p>
                    <button
                      type="button"
                      onClick={() => { setSelectedSantriId(''); setSearchQuery(''); }}
                      className="text-[9px] text-red-700 hover:text-red-900 font-bold underline cursor-pointer mt-0.5"
                    >
                      Ubah Santri
                    </button>
                  </div>
                </div>
              ) : (
                // Searchable Student Menu list
                <div className="space-y-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Ketik Kode SSP, Nama, atau Kelas Diniyah Santri..."
                      className="w-full bg-white text-slate-900 font-semibold text-xs pl-8 pr-3 py-2 rounded border border-slate-300 focus:outline-none focus:ring-1 focus:ring-brand-green focus:border-brand-green shadow-inner"
                    />
                  </div>

                  <div className="bg-white border border-slate-200 rounded max-h-40 overflow-y-auto divide-y divide-slate-100 shadow-inner">
                    {filteredSantriOptions.map(row => (
                      <button
                        key={row.id}
                        type="button"
                        onClick={() => { setSelectedSantriId(row.id); setErrorMsg(null); }}
                        className="w-full text-left p-2.5 hover:bg-slate-100 flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <div>
                          <p className="font-bold text-slate-800">{row.nama}</p>
                          <p className="text-[9.5px] text-slate-450 font-mono mt-0.5">
                            {row.id} &bull; Kelas: {row.kelas} &bull; Asal: {row.alamat}
                          </p>
                        </div>
                        <div className="text-right font-mono font-bold text-slate-700">
                          {formatRupiah(row.saldo)}
                        </div>
                      </button>
                    ))}
                    {filteredSantriOptions.length === 0 && (
                      <div className="p-4 text-center text-slate-400 italic font-mono text-[10px]/relaxed bg-slate-50 rounded-b">
                        Tidak ditemukan santri aktif yang cocok dengan kata kunci "{searchQuery}"
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* 3. NOMINAL VALUE & QUICK AMOUNTS */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[10px] uppercase font-bold text-slate-500">Nominal Transaksi *</label>
                {nominal && (
                  <span className="font-mono font-bold text-brand-green text-xs">
                    Terhitung: {formatRupiah(parseFloat(nominal) || 0)}
                  </span>
                )}
              </div>
              
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-slate-450 font-bold font-mono">Rp</span>
                <input
                  type="number"
                  required
                  value={nominal}
                  onChange={(e) => setNominal(e.target.value)}
                  placeholder="Ketik jumlah rupiah, misal: 100000"
                  className="w-full bg-white text-slate-900 text-sm font-semibold font-mono pl-9 pr-3 py-2 rounded border border-slate-300 focus:outline-none focus:ring-1 focus:ring-brand-green shadow-inner"
                />
              </div>

              {/* Quick Nominal Increments Buttons */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 mt-2">
                {quickNominals.map(amount => (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => handleQuickNominalClick(amount)}
                    className="p-1.5 bg-slate-100 hover:bg-brand-gold hover:text-brand-green rounded text-[10px] border border-slate-200 hover:border-brand-gold transition-colors cursor-pointer text-center font-bold"
                  >
                    +{amount >= 100000 ? `${amount / 1000}k` : `${amount / 1000}rb`}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. TRANSACTION MEMO MEMO */}
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Catatan Keterangan / Keperluan</label>
              <div className="relative">
                <FileText className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  placeholder={jenis === 'Setoran' ? 'e.g. Kiriman bulanan paman, jajan santri' : 'e.g. Belanja kitab fathul qorib, bayar her'}
                  className="w-full pl-9 pr-3 py-2 bg-white text-slate-900 text-xs rounded border border-slate-300 focus:outline-none focus:ring-1 focus:ring-brand-green shadow-inner font-semibold"
                />
              </div>
            </div>

            {/* Dynamic Warnings and Errors */}
            {jenis === 'Penarikan' && activeSantri && activeSantri.saldo > 0 && (
              <div className="p-2.5 bg-amber-50 border border-amber-200 text-amber-850 rounded flex gap-2 leading-relaxed">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <span className="font-bold">Info Penarikan:</span> Pengeluaran saku tidak boleh melebihi saldo aktif santri sebesar <strong>{formatRupiah(activeSantri.saldo)}</strong>.
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded flex items-start gap-2 leading-relaxed animate-shake">
                <AlertTriangle className="w-5 h-5 text-red-650 shrink-0 mt-0.5" />
                <div className="font-bold text-xs text-red-700">
                  {errorMsg}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="border-t border-slate-200 pt-4 flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 bg-white border border-slate-300 font-bold text-slate-700 rounded hover:bg-slate-50 text-center cursor-pointer transition-colors uppercase tracking-wider text-[11px]"
              >
                Kembali
              </button>
              <button
                type="submit"
                className={`flex-[2] py-2.5 text-white font-bold rounded text-center shadow cursor-pointer transition-transform duration-100 hover:scale-[1.01] flex items-center justify-center gap-1.5 uppercase tracking-wider text-[11px] ${
                  jenis === 'Setoran'
                    ? 'bg-brand-green hover:bg-brand-green/95 border border-brand-green'
                    : 'bg-red-650 hover:bg-red-700 border border-red-600'
                }`}
              >
                <Check className="w-4 h-4 stroke-[3]" /> Tuntaskan Pencatatan Kuitansi
              </button>
            </div>

          </form>

        </div>
      </div>
    </>
  );
}

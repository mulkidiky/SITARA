import { useState, useEffect, ChangeEvent } from 'react';
import { 
  BarChart3, FileSpreadsheet, History, BookOpen, 
  HelpCircle, Settings, Download, Upload, RefreshCw, Sparkles, CheckSquare
} from 'lucide-react';

import { Santri, Transaction, Officer, ActiveTab } from './types';
import { defaultSantri, defaultTransactions, defaultOfficers } from './data/defaultData';

import Header from './components/Header';
import DashboardStats from './components/DashboardStats';
import SpreadsheetSantri from './components/SpreadsheetSantri';
import SpreadsheetTransactions from './components/SpreadsheetTransactions';
import PassbookView from './components/PassbookView';
import Panduan from './components/Panduan';
import TransactionForm from './components/TransactionForm';

export default function App() {
  // Main persistent states
  const [santri, setSantri] = useState<Santri[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [officers, setOfficers] = useState<Officer[]>([]);
  const [currentOfficer, setCurrentOfficer] = useState<Officer | null>(null);
  
  // Navigation & Modal states
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isTxFormOpen, setIsTxFormOpen] = useState(false);
  const [txFormInitialType, setTxFormInitialType] = useState<'Setoran' | 'Penarikan'>('Setoran');
  const [txFormInitialSantriId, setTxFormInitialSantriId] = useState('');

  // Settings Panel State
  const [showSettingsDrawer, setShowSettingsDrawer] = useState(false);

  // Initialize and Seed LocalStorage
  useEffect(() => {
    try {
      // 1. Load Santri
      const localSantri = localStorage.getItem('SSP_TAB_SANTRI');
      if (localSantri) {
        setSantri(JSON.parse(localSantri));
      } else {
        localStorage.setItem('SSP_TAB_SANTRI', JSON.stringify(defaultSantri));
        setSantri(defaultSantri);
      }

      // 2. Load Transactions
      const localTx = localStorage.getItem('SSP_TAB_TRANSACTIONS');
      if (localTx) {
        setTransactions(JSON.parse(localTx));
      } else {
        localStorage.setItem('SSP_TAB_TRANSACTIONS', JSON.stringify(defaultTransactions));
        setTransactions(defaultTransactions);
      }

      // 3. Load Officers
      const localOfficers = localStorage.getItem('SSP_TAB_OFFICERS');
      let savedOffList = localOfficers ? JSON.parse(localOfficers) : [...defaultOfficers];
      
      // Ensure Ustadz Kholid is in the list
      const hasKholid = savedOffList.some((o: Officer) => o.nama.toLowerCase().includes('kholid'));
      if (!hasKholid) {
        const kholidOff: Officer = {
          id: 'OFF-KH',
          nama: 'Ustadz Kholid',
          jabatan: 'Bendahara Utama',
          isDefault: true
        };
        savedOffList = [kholidOff, ...savedOffList.map((o: Officer) => ({ ...o, isDefault: false }))];
        localStorage.setItem('SSP_TAB_OFFICERS', JSON.stringify(savedOffList));
      }
      
      setOfficers(savedOffList);
      if (!localOfficers) {
        localStorage.setItem('SSP_TAB_OFFICERS', JSON.stringify(savedOffList));
      }

      // 4. Load Active Officer (Default to Ustadz Kholid)
      const kholidOffObj = savedOffList.find((o: Officer) => o.nama.toLowerCase().includes('kholid')) || savedOffList[0];
      setCurrentOfficer(kholidOffObj);
      localStorage.setItem('SSP_TAB_ACTIVE_OFFICER_ID', kholidOffObj.id);
      
    } catch (e) {
      console.error('Gagal memuat local storage tabungan santri.', e);
      // Fallback
      setSantri(defaultSantri);
      setTransactions(defaultTransactions);
      setOfficers(defaultOfficers);
      setCurrentOfficer(defaultOfficers[0]);
    }
  }, []);

  // Sync back state modifications to LocalStorage
  const saveSantriToStorage = (updatedSantri: Santri[]) => {
    setSantri(updatedSantri);
    localStorage.setItem('SSP_TAB_SANTRI', JSON.stringify(updatedSantri));
  };

  const saveTransactionsToStorage = (updatedTx: Transaction[]) => {
    setTransactions(updatedTx);
    localStorage.setItem('SSP_TAB_TRANSACTIONS', JSON.stringify(updatedTx));
  };

  // Switch officers trigger
  const handleOfficerChange = (off: Officer) => {
    setCurrentOfficer(off);
    localStorage.setItem('SSP_TAB_ACTIVE_OFFICER_ID', off.id);
  };

  // Open Quick Transaction Form
  const handleOpenTxForm = (type?: 'Setoran' | 'Penarikan', initialId = '') => {
    setTxFormInitialType(type || 'Setoran');
    setTxFormInitialSantriId(initialId);
    setIsTxFormOpen(true);
  };

  // Process transaction entry
  const handleSubmitTransaction = (newTxData: Omit<Transaction, 'id' | 'tanggal' | 'petugas'>) => {
    // 1. Generate Transaction ID automatically
    const txIndex = transactions.length > 0 
      ? Math.max(...transactions.map(t => parseInt(t.id.replace('TX-', '')))) + 1 
      : 10001;
    const nextTxId = `TX-${txIndex}`;

    // 2. Create final transaction record
    const addedTx: Transaction = {
      id: nextTxId,
      santriId: newTxData.santriId,
      santriNama: newTxData.santriNama,
      jenis: newTxData.jenis,
      nominal: newTxData.nominal,
      tanggal: new Date().toISOString(),
      keterangan: newTxData.keterangan,
      petugas: currentOfficer?.nama || 'Petugas Administrasi'
    };

    // 3. Update Balance in targeted Student Row
    const studentIdx = santri.findIndex(s => s.id === newTxData.santriId);
    if (studentIdx === -1) {
      alert('Santri tidak ditemukan pada file sprei.');
      return;
    }

    const updatedStudentsList = [...santri];
    const targetStudent = { ...updatedStudentsList[studentIdx] };

    // Apply ledger maths
    if (newTxData.jenis === 'Setoran') {
      targetStudent.saldo += newTxData.nominal;
    } else {
      // Balance boundary checks
      if (targetStudent.saldo < newTxData.nominal) {
        alert('Gagal! Saldo saku tidak mencukupi untuk melakukan penarikan keuangan ini.');
        return;
      }
      targetStudent.saldo -= newTxData.nominal;
    }

    updatedStudentsList[studentIdx] = targetStudent;

    // 4. Save lists
    saveSantriToStorage(updatedStudentsList);
    saveTransactionsToStorage([addedTx, ...transactions]); // Prepend newest first
    setIsTxFormOpen(false);

    alert(`Sukses mencatat ${addedTx.jenis} sebesar Rp ${newTxData.nominal.toLocaleString('id-ID')} atas nama ${addedTx.santriNama}!`);
  };

  // Reset database back to seed defaults demo mode
  const handleSystemRestoreDefaultSeed = () => {
    const confirmSeedReset = window.confirm('Apakah Anda yakin ingin mengatur ulang data tabungan dan menghapus seluruh mutasi baru kembali ke data pendaftaran awal Pondok Pesantren?');
    if (confirmSeedReset) {
      localStorage.setItem('SSP_TAB_SANTRI', JSON.stringify(defaultSantri));
      localStorage.setItem('SSP_TAB_TRANSACTIONS', JSON.stringify(defaultTransactions));
      localStorage.setItem('SSP_TAB_ACTIVE_OFFICER_ID', defaultOfficers[0].id);
      
      setSantri(defaultSantri);
      setTransactions(defaultTransactions);
      setCurrentOfficer(defaultOfficers[0]);
      setShowSettingsDrawer(false);
      alert('Sistem berhasil dibersihkan dan diatur ulang ke data bawaan.');
    }
  };

  // Advanced JSON Backup Export
  const handleExportSystemBackup = () => {
    const systemBackupData = {
      santri,
      transactions,
      exportedAt: new Date().toISOString(),
      institution: "Pondok Pesantren Salafiyah Syafi'iyah Jatisono Gajah Demak"
    };

    const blob = new Blob([JSON.stringify(systemBackupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SITARA_Backup_Database_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Advanced JSON Backup Restore Importer
  const handleImportSystemBackup = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);

        if (Array.isArray(parsed.santri) && Array.isArray(parsed.transactions)) {
          saveSantriToStorage(parsed.santri);
          saveTransactionsToStorage(parsed.transactions);
          setShowSettingsDrawer(false);
          alert(`Sukses memulihkan backup! Terpasang ${parsed.santri.length} santri dan ${parsed.transactions.length} mutasi kuitansi.`);
        } else {
          alert('Format berkas backup JSON tidak cocok dengan struktur SITARA.');
        }
      } catch (err) {
        alert('Gagal mendefinisikan kode dalam berkas backup JSON. Selidiki keutuhan baris data.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col font-sans selection:bg-amber-100 text-gray-900 leading-normal" id="app-wrapper">
      
      {/* 1. PP BRAND HEADER ACCENT */}
      {currentOfficer && (
        <Header 
          currentOfficer={currentOfficer} 
          officers={officers} 
          onOfficerChange={handleOfficerChange}
          systemTime="2026-05-24T08:37:04Z"
        />
      )}

      {/* 2. TABBED CHASSIS NAVIGATION BAR */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-sm print:hidden" id="app-navigation-bar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-14 items-center">
            
            {/* Primary Tab Triggers */}
            <div className="flex space-x-1 sm:space-x-1.5 md:space-x-2 overflow-x-auto py-1 scrollbar-none w-full md:w-auto">
              {/* TAB 1 */}
              <button
                id="menu-dashboard"
                onClick={() => setActiveTab('dashboard')}
                className={`py-2 px-3 text-xs font-bold rounded flex items-center gap-1.5 transition-all shrink-0 cursor-pointer ${
                  activeTab === 'dashboard'
                    ? 'bg-brand-green text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent hover:border-slate-200'
                }`}
              >
                <BarChart3 className="w-4 h-4 shrink-0" /> Ikhtisar Utama
              </button>

              {/* TAB 2 */}
              <button
                id="menu-spreadsheet-santri"
                onClick={() => setActiveTab('spreadsheet-santri')}
                className={`py-2 px-3 text-xs font-bold rounded flex items-center gap-1.5 transition-all shrink-0 cursor-pointer  ${
                  activeTab === 'spreadsheet-santri'
                    ? 'bg-brand-green text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent hover:border-slate-200'
                }`}
              >
                <FileSpreadsheet className="w-4 h-4 shrink-0" /> Spreadsheet Santri
              </button>

              {/* TAB 3 */}
              <button
                id="menu-spreadsheet-transaksi"
                onClick={() => setActiveTab('spreadsheet-transaksi')}
                className={`py-2 px-3 text-xs font-bold rounded flex items-center gap-1.5 transition-all shrink-0 cursor-pointer  ${
                  activeTab === 'spreadsheet-transaksi'
                    ? 'bg-brand-green text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent hover:border-slate-200'
                }`}
              >
                <History className="w-4 h-4 shrink-0" /> Jurnal Buku Besar
              </button>

              {/* TAB 4 */}
              <button
                id="menu-buku-tabungan"
                onClick={() => setActiveTab('buku-tabungan')}
                className={`py-2 px-3 text-xs font-bold rounded flex items-center gap-1.5 transition-all shrink-0 cursor-pointer  ${
                  activeTab === 'buku-tabungan'
                    ? 'bg-brand-green text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent hover:border-slate-200'
                }`}
              >
                <BookOpen className="w-4 h-4 shrink-0" /> Cetak Buku Saku
              </button>

              {/* TAB 5 */}
              <button
                id="menu-panduan"
                onClick={() => setActiveTab('panduan')}
                className={`py-2 px-3 text-xs font-bold rounded flex items-center gap-1.5 transition-all shrink-0 cursor-pointer  ${
                  activeTab === 'panduan'
                    ? 'bg-brand-green text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent hover:border-slate-200'
                }`}
              >
                <HelpCircle className="w-4 h-4 shrink-0" /> Panduan
              </button>
            </div>

            {/* Utility Settings Switcher button */}
            <div className="hidden md:flex items-center gap-2">
              <button
                id="menu-settings"
                onClick={() => setShowSettingsDrawer(!showSettingsDrawer)}
                className={`p-2 rounded border border-slate-200 shadow-sm transition-colors cursor-pointer hover:bg-slate-100 text-slate-700 ${
                  showSettingsDrawer ? 'bg-amber-50 border-brand-gold text-brand-green font-bold' : 'bg-white'
                }`}
                title="Sistem Utilitas SITARA"
              >
                <Settings className="w-4.5 h-4.5" />
              </button>
            </div>

          </div>
        </div>
      </nav>

      {/* 3. SETTINGS SYSTEM DRAWER MODAL */}
      {showSettingsDrawer && (
        <div className="print:hidden">
          <div className="fixed inset-0 bg-emerald-950/20 backdrop-blur-xs z-30" onClick={() => setShowSettingsDrawer(false)} />
          <div className="fixed right-0 top-0 bottom-0 w-80 bg-white border-l border-gray-200 p-6 z-40 shadow-2xl space-y-6 overflow-y-auto animate-in slide-in-from-right duration-200">
            <div className="flex items-center justify-between border-b pb-3 border-gray-100">
              <h3 className="font-bold text-xs uppercase text-emerald-950 tracking-wider flex items-center gap-1">
                <Settings className="w-4 h-4 text-emerald-800" /> Pengaturan Data Tabungan
              </h3>
              <button 
                onClick={() => setShowSettingsDrawer(false)}
                className="p-1 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                &times;
              </button>
            </div>

            {/* Sub-Section backup */}
            <div className="space-y-3.5 text-xs text-gray-750">
              <div>
                <h4 className="font-bold text-emerald-850">Ekspor Database Komplet</h4>
                <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">
                  Amankan data tabungan dengan menyimpannya ke komputer lokal dalam berkas berekstensi .json.
                </p>
                <button
                  onClick={handleExportSystemBackup}
                  className="w-full flex items-center justify-center gap-1.5 py-2 mt-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-lg shadow-sm border border-emerald-600 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Unduh Backup JSON
                </button>
              </div>

              <div className="border-t border-gray-100 pt-3.5">
                <h4 className="font-bold text-emerald-850">Pulihkan Database Backup</h4>
                <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">
                  Ganti data aplikasi saat ini dengan mengunggah berkas backup JSON yang sudah Anda unduh sebelumnya.
                </p>
                <label className="w-full flex items-center justify-center gap-1.5 py-2 mt-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold rounded-lg border border-emerald-250 transition-colors cursor-pointer text-center">
                  <Upload className="w-3.5 h-3.5 animate-bounce-slow" /> Unggah & Timpa Database
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportSystemBackup}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="border-t border-gray-150 pt-5 text-center">
                <button
                  onClick={handleSystemRestoreDefaultSeed}
                  className="inline-flex items-center justify-center gap-1 py-2 px-3 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg text-red-700 hover:text-red-900 font-bold tracking-wide transition-colors cursor-pointer text-center w-full"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Kosongkan & Reset Sistem
                </button>
                <p className="text-[10px] text-gray-400 mt-1">
                  Menghilangkan seluruh data modifikasi dan mengembalikan database ke konfigurasi default demo santri Jatisono Demak.
                </p>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-4 text-center text-gray-400 font-mono text-[9px]/relaxed">
              <p>SITARA (Sistem Tabungan Santri)</p>
              <p>v1.0.0 &bull; 2026 PPSS Jatisono</p>
            </div>
          </div>
        </div>
      )}

      {/* 4. MAIN CENTRAL CONTENT BLOCK */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 z-10" id="app-main-content">
        
        {/* Render Target Tab Component */}
        {activeTab === 'dashboard' && (
          <DashboardStats 
            santri={santri} 
            transactions={transactions} 
            onOpenQuickTransaction={handleOpenTxForm}
            onSelectSantriTab={() => setActiveTab('spreadsheet-santri')}
            onSelectTransactionTab={() => setActiveTab('spreadsheet-transaksi')}
          />
        )}

        {activeTab === 'spreadsheet-santri' && (
          <SpreadsheetSantri
            santri={santri}
            onUpdateSantri={saveSantriToStorage}
            onAddSantri={(newS) => saveSantriToStorage([newS, ...santri])}
            onOpenQuickTransaction={handleOpenTxForm}
          />
        )}

        {activeTab === 'spreadsheet-transaksi' && (
          <SpreadsheetTransactions 
            transactions={transactions} 
            officers={officers}
          />
        )}

        {activeTab === 'buku-tabungan' && (
          <PassbookView 
            santri={santri} 
            transactions={transactions} 
          />
        )}

        {activeTab === 'panduan' && (
          <Panduan />
        )}

      </main>

      {/* 5. APP ACCURACY FOOTER NOTE */}
      <footer className="bg-white px-8 py-3.5 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-2 print:hidden" id="app-footer">
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider text-center sm:text-left">
          Sistem Informasi Tabungan SITARA v1.0 &bull; Pondok Pesantren Salafiyah Syafi'iyah Jatisono Demak
        </p>
        <div className="flex gap-3 text-[10px] font-bold">
          <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded border border-emerald-100 font-bold uppercase">
            Data Sinkron
          </span>
          <span className="text-slate-400 font-bold uppercase">
            Jawa Tengah, 2026
          </span>
        </div>
      </footer>

      {/* 6. TRANASACTION FORM INPUT LAYOVER MODAL */}
      {isTxFormOpen && currentOfficer && (
        <TransactionForm
          santri={santri}
          currentOfficer={currentOfficer}
          onSubmitTransaction={handleSubmitTransaction}
          onClose={() => setIsTxFormOpen(false)}
          initialType={txFormInitialType}
          initialSantriId={txFormInitialSantriId}
        />
      )}

    </div>
  );
}

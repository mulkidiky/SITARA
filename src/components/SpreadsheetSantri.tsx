import { useState, useMemo, useRef, FormEvent, ChangeEvent } from 'react';
import { 
  FileSpreadsheet, Plus, Trash2, Search, SlidersHorizontal, 
  Download, Upload, ClipboardPaste, Check, X, ArrowUpAZ, ArrowDownZA,
  Sparkles, ListFilter, HelpCircle
} from 'lucide-react';
import { Santri } from '../types';
import { formatRupiah, calculateFormula } from '../utils';

interface SpreadsheetSantriProps {
  santri: Santri[];
  onUpdateSantri: (updated: Santri[]) => void;
  onAddSantri: (newSantri: Santri) => void;
  onOpenQuickTransaction: (type?: 'Setoran' | 'Penarikan', initialSantriId?: string) => void;
}

type SortField = 'id' | 'nama' | 'kelas' | 'alamat' | 'gender' | 'saldo' | 'status';
type SortOrder = 'asc' | 'desc';

export default function SpreadsheetSantri({ 
  santri, 
  onUpdateSantri, 
  onAddSantri,
  onOpenQuickTransaction
}: SpreadsheetSantriProps) {
  // Spreadsheet Interaction States
  const [selectedCell, setSelectedCell] = useState<{ rowIdx: number; colKey: keyof Santri } | null>(null);
  const [editingCell, setEditingCell] = useState<{ rowIdx: number; colKey: keyof Santri } | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  
  // Filtering & Sorting States
  const [searchQuery, setSearchQuery] = useState('');
  const [filterKelas, setFilterKelas] = useState('Semua');
  const [filterGender, setFilterGender] = useState('Semua');
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [sortField, setSortField] = useState<SortField>('id');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  // Copy-Paste Area State
  const [pasteText, setPasteText] = useState('');
  const [showPasteZone, setShowPasteZone] = useState(false);
  const [pasteError, setPasteError] = useState<string | null>(null);
  const [pasteSuccess, setPasteSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // New Student Manual Row State
  const [newRow, setNewRow] = useState({
    nama: '',
    kelas: '1 Wustho',
    alamat: 'Gajah, Demak',
    gender: 'L' as 'L' | 'P',
    noHpOrangTua: '',
    status: 'Aktif' as 'Aktif' | 'Nonaktif',
    saldo: '0'
  });
  const [showAddForm, setShowAddForm] = useState(false);

  // Dynamic Selected Formula Column
  const [formulaColumn, setFormulaColumn] = useState<'saldo' | 'id'>('saldo');
  const [formulaType, setFormulaType] = useState<'SUM' | 'AVERAGE' | 'MIN' | 'MAX' | 'COUNT'>('SUM');

  // Available unique classes for filters
  const availableClasses = useMemo(() => {
    const list = new Set(santri.map(s => s.kelas));
    return Array.from(list).sort();
  }, [santri]);

  // Handle cell click selection
  const handleCellClick = (rowIdx: number, colKey: keyof Santri) => {
    setSelectedCell({ rowIdx, colKey });
  };

  // Handle double click to activate inline input editor
  const handleCellDoubleClick = (rowIdx: number, colKey: keyof Santri, currentVal: any) => {
    if (colKey === 'id') return; // Prevent editing ID manually to protect relational integrity
    setEditingCell({ rowIdx, colKey });
    setEditValue(String(currentVal));
  };

  // Save inline cell modification
  const handleSaveCell = (rowIdx: number, colKey: keyof Santri, originalId: string) => {
    if (!editingCell) return;
    
    // Find absolute index inside original student array
    const originalIndex = santri.findIndex(s => s.id === originalId);
    if (originalIndex === -1) return;

    const updatedList = [...santri];
    const item = { ...updatedList[originalIndex] };

    // Format value conversion
    let typedValue: any = editValue.trim();
    if (colKey === 'saldo') {
      const parsed = parseFloat(typedValue.replace(/[^\d]/g, ''));
      typedValue = isNaN(parsed) ? 0 : parsed;
    } else if (colKey === 'gender') {
      const parsed = typedValue.toUpperCase();
      typedValue = parsed === 'P' ? 'P' : 'L';
    } else if (colKey === 'status') {
      typedValue = typedValue === 'Nonaktif' || typedValue === 'nonaktif' ? 'Nonaktif' : 'Aktif';
    }

    item[colKey as any] = typedValue;
    updatedList[originalIndex] = item;
    
    onUpdateSantri(updatedList);
    setEditingCell(null);
  };

  // Filter and Sort Santri list for Spreadsheet Grid view
  const processedSantri = useMemo(() => {
    let result = [...santri];

    // 1. Filter by Search Query (Nama/Alamat/ID)
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        s => 
          s.nama.toLowerCase().includes(query) || 
          s.alamat.toLowerCase().includes(query) || 
          s.id.toLowerCase().includes(query)
      );
    }

    // 2. Filter by Diniyyah Level/Kelas
    if (filterKelas !== 'Semua') {
      result = result.filter(s => s.kelas === filterKelas);
    }

    // 3. Filter by Gender
    if (filterGender !== 'Semua') {
      result = result.filter(s => s.gender === filterGender);
    }

    // 4. Filter by Status
    if (filterStatus !== 'Semua') {
      result = result.filter(s => s.status === filterStatus);
    }

    // 5. Excel Sort Execution
    result.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (typeof valA === 'string' && typeof valB === 'string') {
        return sortOrder === 'asc' 
          ? valA.localeCompare(valB) 
          : valB.localeCompare(valA);
      } else {
        // Numeric sort (for Saldo)
        const numA = (valA as number) || 0;
        const numB = (valB as number) || 0;
        return sortOrder === 'asc' ? numA - numB : numB - numA;
      }
    });

    return result;
  }, [santri, searchQuery, filterKelas, filterGender, filterStatus, sortField, sortOrder]);

  // Calculate spreadsheet summary formula based on filtered rows
  const calculatedFormulaValue = useMemo(() => {
    return calculateFormula(processedSantri, formulaColumn, formulaType);
  }, [processedSantri, formulaColumn, formulaType]);

  // Insert a student manually
  const handleAddNewSantriSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newRow.nama.trim()) return;

    // Generate unique SSP ID automatically
    const validIds = santri
      .map(s => parseInt(s.id.replace('SSP-', '')))
      .filter(num => !isNaN(num));
    const nextNum = validIds.length > 0 ? Math.max(...validIds) + 1 : 1;
    const paddingId = String(nextNum).padStart(3, '0');
    const newId = `SSP-${paddingId}`;

    const parsedSaldo = parseFloat(newRow.saldo.replace(/[^\d]/g, '')) || 0;

    const student: Santri = {
      id: newId,
      nama: newRow.nama.trim(),
      kelas: newRow.kelas,
      alamat: newRow.alamat,
      gender: newRow.gender,
      noHpOrangTua: newRow.noHpOrangTua.trim() || undefined,
      tanggalMasuk: new Date().toISOString().split('T')[0],
      saldo: parsedSaldo,
      status: newRow.status
    };

    onAddSantri(student);
    
    // Clear Form Row
    setNewRow({
      nama: '',
      kelas: '1 Wustho',
      alamat: 'Gajah, Demak',
      gender: 'L',
      noHpOrangTua: '',
      status: 'Aktif',
      saldo: '0'
    });
    setShowAddForm(false);
  };

  // Delete a student student
  const handleDeleteSantri = (id: string, nama: string) => {
    const confirmDelete = window.confirm(`Apakah Anda yakin ingin menghapus data santri "${nama}" beserta seluruh rekonsiliasi saldo dari sistem?`);
    if (confirmDelete) {
      const updated = santri.filter(s => s.id !== id);
      onUpdateSantri(updated);
    }
  };

  // Export spreadsheet Grid to pure Excel CSV format
  const handleExportCSV = () => {
    const exportHeaders = [
      { key: 'id' as keyof Santri, label: 'No Rekening (ID)' },
      { key: 'nama' as keyof Santri, label: 'Nama Lengkap' },
      { key: 'kelas' as keyof Santri, label: 'Kelas/Jenjang Diniyah' },
      { key: 'alamat' as keyof Santri, label: 'Alamat Asal' },
      { key: 'gender' as keyof Santri, label: 'L/P' },
      { key: 'noHpOrangTua' as keyof Santri, label: 'No HP Wali' },
      { key: 'tanggalMasuk' as keyof Santri, label: 'Tanggal Pendaftaran' },
      { key: 'saldo' as keyof Santri, label: 'Total Saldo Tabungan' },
      { key: 'status' as keyof Santri, label: 'Status Keaktifan' },
    ];
    
    // Download filename appropriate for Pesantren Salafiyah Syafi'iyah
    const d = new Date().toISOString().split('T')[0];
    const filename = `Spreadsheet_Tabungan_Santri_PPSS_${d}`;
    onUpdateSantri([...santri]); // Force reactivity
    
    // Invoke utility export function
    const csvExportData = processedSantri.map(s => ({
      ...s,
      saldo: s.saldo // Keep numeric
    }));
    
    const element = document.createElement('a');
    // Prepend UTF-8 BOM and sep=; for Excel double-click auto-column formatting
    let csvContent = '\uFEFFsep=;\r\n' + exportHeaders.map(lh => `"${lh.label}"`).join(';') + '\r\n';
    
    csvExportData.forEach(item => {
      const row = exportHeaders.map(lh => {
        let val = item[lh.key];
        if (lh.key === 'saldo') val = String(val); // raw numeric
        return `"${String(val || '').replace(/"/g, '""')}"`;
      });
      csvContent += row.join(';') + '\r\n';
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    element.href = url;
    element.download = `${filename}.csv`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Read files and parse into CSV
  const handleCSVUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;

      try {
        const rows = text.split('\n');
        const parsedRows: Santri[] = [];
        
        // Find existing maximum numeric code inside SSP-
        const validIds = santri
          .map(s => parseInt(s.id.replace('SSP-', '')))
          .filter(num => !isNaN(num));
        let nextNum = validIds.length > 0 ? Math.max(...validIds) + 1 : 1;

        // Determine if there is a 'sep=' line to adjust header skip index
        let startIdx = 1;
        if (rows[0] && rows[0].trim().toLowerCase().startsWith('sep=')) {
          startIdx = 2; // Row 0 is sep=, Row 1 is Headers, Row 2 is start of actual record data
        }

        for (let i = startIdx; i < rows.length; i++) {
          const rowText = rows[i].trim();
          if (!rowText) continue;

          // Split row elements with quotes handling (supports both comma and semicolon)
          const cols: string[] = [];
          let insideQuote = false;
          let entry = '';
          for (let cIdx = 0; cIdx < rowText.length; cIdx++) {
            const char = rowText[cIdx];
            if (char === '"') insideQuote = !insideQuote;
            else if ((char === ',' || char === ';') && !insideQuote) {
              cols.push(entry.replace(/^"|"$/g, '').trim());
              entry = '';
            } else {
              entry += char;
            }
          }
          cols.push(entry.replace(/^"|"$/g, '').trim());

          if (cols.length < 4) continue; // At least Nama, Kelas, Alamat, Gender

          // Generate sequential SSP ID automatically
          const idStr = `SSP-${String(nextNum++).padStart(3, '0')}`;
          
          let nama = cols[1] || cols[0];
          let kelas = cols[2] || '1 Wustho';
          let alamat = cols[3] || 'Demak';
          let gender = (cols[4] || 'L').toUpperCase().startsWith('P') ? 'P' : 'L';
          let phone = cols[5] || '';
          let saldoStr = cols[7] || cols[6] || '0';
          let parsedSaldo = parseFloat(saldoStr.replace(/[^\d]/g, '')) || 0;
          let statusStr = cols[8] || 'Aktif';
          let status: 'Aktif' | 'Nonaktif' = statusStr.toLowerCase().startsWith('non') ? 'Nonaktif' : 'Aktif';

          parsedRows.push({
            id: idStr,
            nama,
            kelas,
            alamat,
            gender: gender as 'L' | 'P',
            noHpOrangTua: phone || undefined,
            tanggalMasuk: new Date().toISOString().split('T')[0],
            saldo: parsedSaldo,
            status
          });
        }

        if (parsedRows.length > 0) {
          onUpdateSantri([...santri, ...parsedRows]);
          alert(`Sukses mengimpor ${parsedRows.length} data spreadsheet santri baru!`);
        } else {
          alert('Format CSV tidak valid atau baris data kosong. Pastikan mengikut format ekspor.');
        }
      } catch (err) {
        alert('Gagal memproses file CSV. Pastikan struktur file valid.');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = ''; // Reset input
  };

  // Bulk Excel Copy-Paste Tab Area Submission
  const handleParsePasteData = () => {
    if (!pasteText.trim()) {
      setPasteError('Area teks kosong. Silakan salin tabel dari Microsoft Excel terlebih dahulu.');
      return;
    }

    try {
      // Split rows
      const lines = pasteText.split('\n');
      const parsedRows: Santri[] = [];
      
      const validIds = santri
        .map(s => parseInt(s.id.replace('SSP-', '')))
        .filter(num => !isNaN(num));
      let nextNum = validIds.length > 0 ? Math.max(...validIds) + 1 : 1;

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        // Microsoft Excel uses tabs (\t) as separator when copy-pasting tables
        const cols = line.split('\t');
        if (cols.length < 2) continue; // Must have Nama and Kelas at least

        const idStr = `SSP-${String(nextNum++).padStart(3, '0')}`;
        
        let nama = cols[0].trim();
        let kelas = cols[1]?.trim() || '1 Wustho';
        let alamat = cols[2]?.trim() || 'Demak';
        let gender = (cols[3]?.trim() || 'L').toUpperCase().startsWith('P') ? 'P' : 'L';
        let phone = cols[4]?.trim() || '';
        let saldoStr = cols[5]?.trim() || '0';
        let parsedSaldo = parseFloat(saldoStr.replace(/[^\d]/g, '')) || 0;
        let statusStr = cols[6]?.trim() || 'Aktif';
        let status: 'Aktif' | 'Nonaktif' = statusStr.toLowerCase().startsWith('non') ? 'Nonaktif' : 'Aktif';

        // Filter out headers if they are copied
        if (nama.toLowerCase().includes('nama') || nama.toLowerCase().includes('identity')) {
          nextNum--; // Revert ID increment
          continue;
        }

        parsedRows.push({
          id: idStr,
          nama,
          kelas,
          alamat,
          gender: gender as 'L' | 'P',
          noHpOrangTua: phone || undefined,
          tanggalMasuk: new Date().toISOString().split('T')[0],
          saldo: parsedSaldo,
          status
        });
      }

      if (parsedRows.length > 0) {
        onUpdateSantri([...santri, ...parsedRows]);
        setPasteSuccess(`Selesai! Berhasil memproses & menyisipkan ${parsedRows.length} baris santri sekaligus.`);
        setPasteText('');
        setPasteError(null);
        setTimeout(() => setPasteSuccess(null), 5000);
      } else {
        setPasteError('Tidak ada data yang dapat diparsing. Pastikan Anda menyalin kolom yang benar (Nama [Tab] Kelas [Tab] Alamat).');
      }
    } catch (e) {
      setPasteError('Gagal memparsing teks spreadsheet. Silakan periksa format pemisah kolom.');
    }
  };

  return (
    <div className="bg-white rounded border border-slate-200 shadow-sm overflow-hidden" id="spreadsheet-santri-workspace">
      
      {/* Spreadsheet Workspace Control Ribbon (Geometric Balance Layout) */}
      <div className="bg-brand-green text-white px-5 py-4 sm:flex sm:items-center sm:justify-between border-b-4 border-brand-gold gap-4" id="spreadsheet-ribbon">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="h-6 w-6 text-brand-gold" />
          <div>
            <h2 className="text-sm font-bold tracking-wide uppercase flex items-center gap-1.5 text-white">
              Sprei Data Santri Pesantren <Sparkles className="h-3.5 w-3.5 text-brand-gold animate-spin-slow" />
            </h2>
            <p className="text-[10px] text-white/80">
              Lakukan edit langsung pada tabel, tambahkan rumus kalkulasi di bagian margin bawah, atau ekspor laporan CSV.
            </p>
          </div>
        </div>

        <div className="mt-3 sm:mt-0 flex flex-wrap gap-2">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-gold hover:bg-brand-gold/90 text-brand-green font-bold text-xs rounded transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" /> Tambah Baris
          </button>
          
          <button
            onClick={() => setShowPasteZone(!showPasteZone)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-brand-green text-xs font-bold rounded border border-slate-300 transition-colors cursor-pointer"
          >
            <ClipboardPaste className="w-3.5 h-3.5" /> Pasta Cepat Excel
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-brand-green text-xs font-bold rounded border border-slate-300 transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" /> Unggah CSV
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleCSVUpload} 
            accept=".csv" 
            className="hidden" 
          />

          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green hover:bg-brand-green/95 text-white text-xs font-bold rounded border border-brand-green/30 transition-colors cursor-pointer shadow-sm"
          >
            <Download className="w-3.5 h-3.5" /> Unduh .csv
          </button>
        </div>
      </div>

      {/* QUICK BATCH PASTE EXPANSION BOARD */}
      {showPasteZone && (
        <div className="bg-slate-50 p-5 border-b border-slate-200 animate-in fade-in slide-in-from-top-3 duration-205">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1">
              <ClipboardPaste className="w-4 h-4 text-brand-green" /> Papan Salin Excel Cepat (Bulk Import)
            </h4>
            <button 
              onClick={() => setShowPasteZone(false)}
              className="p-1 bg-white hover:bg-slate-100 rounded border border-slate-200 text-slate-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed mb-3">
            Salin tabel dari aplikasi <strong>Excel / Google Sheets</strong> Anda dengan susunan urutan kolom: <br />
            <span className="font-mono bg-white px-2 py-1 rounded border border-slate-200 mt-1 inline-block text-[10px] text-slate-900 font-semibold shadow-sm">
              Nama Lengkap [TAB] Kelas [TAB] Alamat [TAB] L/P (Gender) [TAB] No HP Wali [TAB] Saldo Awal [TAB] Status
            </span>
          </p>

          <textarea
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            placeholder={`Salin data santri dari Microsoft Excel, lalu paste di sini...\nContoh:\nAhmad Fatih\t3 Wustho\tGajah, Demak\tL\t0812345\t500000\tAktif`}
            rows={4}
            className="w-full bg-white text-slate-900 font-mono text-[11px] p-2.5 rounded border border-slate-300 focus:outline-none focus:ring-1 focus:ring-brand-green focus:border-brand-green shadow-sm"
          />

          {pasteError && (
            <div className="p-2 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded mt-2 flex items-center gap-2">
              <X className="w-4 h-4" /> {pasteError}
            </div>
          )}

          {pasteSuccess && (
            <div className="p-2 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded mt-2 flex items-center gap-2 animate-pulse">
              <Check className="w-4 h-4" /> {pasteSuccess}
            </div>
          )}

          <div className="flex justify-end gap-2 mt-3">
            <button
              onClick={() => setPasteText('')}
              className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 text-xs font-bold rounded hover:bg-slate-50 cursor-pointer"
            >
              Kosongkan Teks
            </button>
            <button
              onClick={handleParsePasteData}
              className="px-4 py-1.5 bg-brand-green hover:bg-brand-green/95 text-white text-xs font-bold rounded cursor-pointer uppercase tracking-wider"
            >
              Parse Data & Sinkronkan
            </button>
          </div>
        </div>
      )}

      {/* NEW SANTRI ROW MANUAL FORM */}
      {showAddForm && (
        <form onSubmit={handleAddNewSantriSubmit} className="bg-amber-50/40 p-5 border-b border-amber-200 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="sm:col-span-1">
            <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-600 mb-1">Nama Santri *</label>
            <input
              type="text"
              required
              value={newRow.nama}
              onChange={e => setNewRow({...newRow, nama: e.target.value})}
              placeholder="Nama Lengkap"
              className="w-full bg-white text-slate-900 p-2 text-xs rounded border border-slate-300 focus:ring-1 focus:ring-brand-green focus:border-brand-green focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-600 mb-1">Kelas</label>
            <select
              value={newRow.kelas}
              onChange={e => setNewRow({...newRow, kelas: e.target.value})}
              className="w-full bg-white text-slate-950 p-2 text-xs rounded border border-slate-300 focus:ring-1 focus:ring-brand-green focus:border-brand-green focus:outline-none font-medium"
            >
              <option value="1 Ula">1 Ula (Basica)</option>
              <option value="2 Ula">2 Ula (Basica)</option>
              <option value="3 Ula">3 Ula (Basica)</option>
              <option value="1 Wustho">1 Wustho (Menengah)</option>
              <option value="2 Wustho">2 Wustho (Menengah)</option>
              <option value="3 Wustho">3 Wustho (Menengah)</option>
              <option value="1 Ulya">1 Ulya (Tinggi)</option>
              <option value="2 Ulya">2 Ulya (Tinggi)</option>
              <option value="3 Ulya">3 Ulya (Tinggi)</option>
              <option value="Tahfidz-A">Tahfidz-A</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-600 mb-1">Alamat Asal</label>
            <input
              type="text"
              value={newRow.alamat}
              onChange={e => setNewRow({...newRow, alamat: e.target.value})}
              placeholder="Kabupaten"
              className="w-full bg-white text-slate-950 p-2 text-xs rounded border border-slate-300 focus:ring-1 focus:ring-brand-green focus:border-brand-green focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-600 mb-1">Jenis Kelamin</label>
            <div className="flex gap-4 h-9 items-center">
              <label className="flex items-center gap-1.5 text-xs text-slate-700 font-medium">
                <input 
                  type="radio" 
                  name="edit-gen" 
                  checked={newRow.gender === 'L'} 
                  onChange={() => setNewRow({...newRow, gender: 'L'})} 
                  className="accent-brand-green"
                /> L (Putra)
              </label>
              <label className="flex items-center gap-1.5 text-xs text-slate-700 font-medium">
                <input 
                  type="radio" 
                  name="edit-gen" 
                  checked={newRow.gender === 'P'} 
                  onChange={() => setNewRow({...newRow, gender: 'P'})} 
                  className="accent-brand-green"
                /> P (Putri)
              </label>
            </div>
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-600 mb-1">Saldo Awal (Rp)</label>
            <input
              type="number"
              value={newRow.saldo}
              onChange={e => setNewRow({...newRow, saldo: e.target.value})}
              placeholder="Rp 0"
              className="w-full bg-white text-slate-950 p-2 text-xs rounded border border-slate-300 focus:ring-1 focus:ring-brand-green focus:border-brand-green focus:outline-none font-mono"
            />
          </div>
          <div className="flex items-end gap-1.5 h-full">
            <button
              type="submit"
              className="flex-1 bg-brand-green hover:bg-brand-green/95 text-white text-xs font-bold py-2.5 rounded cursor-pointer uppercase tracking-wider"
            >
              Sisipkan
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold py-2.5 px-3 rounded border border-slate-300 cursor-pointer"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      {/* FILTER BAR ROW */}
      <div className="bg-slate-50 border-b border-slate-200 p-3 sm:flex sm:items-center sm:justify-between gap-3 space-y-2 sm:space-y-0 text-xs" id="spreadsheet-filter-panel">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 text-slate-500 font-bold font-mono text-[10px] uppercase">
            <ListFilter className="w-4 h-4 text-brand-green" /> Filter:
          </div>
          
          {/* Class Filter dropdown */}
          <select
            value={filterKelas}
            onChange={(e) => setFilterKelas(e.target.value)}
            className="bg-white p-1.5 border border-slate-300 rounded text-xs focus:ring-1 focus:ring-brand-green focus:outline-none font-bold text-slate-700"
          >
            <option value="Semua">Semua Kelas</option>
            {availableClasses.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Gender Filter dropdown */}
          <select
            value={filterGender}
            onChange={(e) => setFilterGender(e.target.value)}
            className="bg-white p-1.5 border border-slate-300 rounded text-xs focus:ring-1 focus:ring-brand-green focus:outline-none font-bold text-slate-700"
          >
            <option value="Semua">Semua Gender (L/P)</option>
            <option value="L">Hanya L (Putra)</option>
            <option value="P">Hanya P (Putri)</option>
          </select>

          {/* Status Filter dropdown */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-white p-1.5 border border-slate-300 rounded text-xs focus:ring-1 focus:ring-brand-green focus:outline-none font-bold text-slate-700"
          >
            <option value="Semua">Semua Status</option>
            <option value="Aktif">Aktif</option>
            <option value="Nonaktif">Nonaktif/Lulus</option>
          </select>
        </div>

        {/* Global Search Bar input */}
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari ID, Nama, Alamat..."
            className="w-full pl-9 pr-4 py-1.5 bg-white text-slate-900 placeholder-slate-400 rounded border border-slate-300 focus:outline-none focus:ring-1 focus:ring-brand-green focus:border-brand-green text-xs shadow-inner font-semibold"
          />
        </div>
      </div>

      {/* SPREADSHEET MAIN EDITABLE GRID */}
      <div className="overflow-x-auto select-none" id="spreadsheet-editable-grid-scroll-box">
        <table className="w-full border-collapse text-left text-xs bg-slate-100" id="main-spreadsheet-grid">
          <thead>
            {/* Excel-like Column Indicators Row (A, B, C, D, E, F, G, H) */}
            <tr className="bg-slate-200 border-b border-slate-300 text-center text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider">
              <th className="py-1.5 border-r border-slate-300 w-10 text-center select-none bg-slate-250">#</th>
              <th className="py-1.5 border-r border-slate-300 w-28 uppercase selective-cell">A (Kode Rekening)</th>
              <th className="py-1.5 border-r border-slate-300 uppercase selective-cell">B (Nama Lengkap Santri)</th>
              <th className="py-1.5 border-r border-slate-300 w-28 uppercase selective-cell">C (Kelas)</th>
              <th className="py-1.5 border-r border-slate-300 w-44 uppercase selective-cell">D (Alamat Asal)</th>
              <th className="py-1.5 border-r border-slate-300 w-16 uppercase selective-cell">E (Sex)</th>
              <th className="py-1.5 border-r border-slate-300 w-24 uppercase selective-cell">F (Status)</th>
              <th className="py-1.5 border-r border-slate-300 w-36 uppercase selective-cell text-right pr-4">G (Saldo Rupiah)</th>
              <th className="py-1.5 w-24 text-center">H (Fungsi / Aksi)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {processedSantri.map((row, idx) => {
              const isSelected = (colKey: keyof Santri) => 
                selectedCell?.rowIdx === idx && selectedCell?.colKey === colKey;
                
              const isEditing = (colKey: keyof Santri) => 
                editingCell?.rowIdx === idx && editingCell?.colKey === colKey;

              const renderEditableCell = (colKey: keyof Santri, type: 'text' | 'select' | 'number' = 'text', options: string[] = []) => {
                const cellValue = row[colKey];
                const selected = isSelected(colKey);
                const editing = isEditing(colKey);

                if (editing) {
                  return (
                    <td className="p-0 border-r border-slate-200 relative bg-amber-50" key={colKey}>
                      {type === 'select' ? (
                        <select
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onBlur={() => handleSaveCell(idx, colKey, row.id)}
                          autoFocus
                          className="w-full h-full border-0 focus:ring-1 focus:ring-brand-gold bg-white p-1 text-xs text-gray-950 font-bold focus:outline-none"
                        >
                          {options.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onBlur={() => handleSaveCell(idx, colKey, row.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveCell(idx, colKey, row.id);
                            if (e.key === 'Escape') setEditingCell(null);
                          }}
                          autoFocus
                          className="w-full h-full border-0 focus:ring-1 focus:ring-brand-gold bg-white p-2 text-xs text-gray-950 font-bold focus:outline-none font-mono"
                        />
                      )}
                    </td>
                  );
                }

                // Render Regular formatted values with unique highlight states
                let renderedText = String(cellValue || '');
                let textStyles = "text-slate-800 font-semibold";
                if (colKey === 'saldo') {
                  renderedText = formatRupiah(Number(cellValue));
                  textStyles = "text-right font-mono font-bold text-slate-900 pr-4 block";
                } else if (colKey === 'gender') {
                  renderedText = cellValue === 'P' ? 'P' : 'L';
                  textStyles = "text-center font-mono font-bold";
                } else if (colKey === 'id') {
                  textStyles = "font-mono font-bold text-slate-400 text-center";
                } else if (colKey === 'status') {
                  textStyles = "text-center font-bold text-[10px]";
                }

                return (
                  <td
                    onClick={() => handleCellClick(idx, colKey)}
                    onDoubleClick={() => handleCellDoubleClick(idx, colKey, cellValue)}
                    className={`p-2 border-r border-slate-200 cursor-cell transition-all select-none ${
                      selected ? 'bg-amber-100/70 ring-1 ring-brand-gold ring-inset' : 'hover:bg-slate-50'
                    }`}
                    key={colKey}
                  >
                    {colKey === 'status' ? (
                      <span className={`px-2 py-0.5 rounded inline-block font-bold text-[10px] uppercase tracking-wider ${
                        cellValue === 'Aktif' 
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-150' 
                          : 'bg-slate-100 text-slate-500 border border-slate-200 border-dashed'
                      }`}>
                        {cellValue === 'Aktif' ? 'Aktif' : 'Nonaktif'}
                      </span>
                    ) : (
                      <span className={textStyles}>{renderedText}</span>
                    )}
                  </td>
                );
              };

              return (
                <tr key={row.id} className="hover:bg-slate-50/50 group border-b border-slate-200">
                  {/* Row Index Indicator Cell */}
                  <td className="bg-slate-50 border-r border-slate-300 text-center font-mono text-[10px] text-slate-450 py-2.5 font-bold select-none">
                    {idx + 1}
                  </td>
                  
                  {/* COLS A-G */}
                  {renderEditableCell('id')}
                  {renderEditableCell('nama')}
                  {renderEditableCell('kelas', 'select', ['1 Ula', '2 Ula', '3 Ula', '1 Wustho', '2 Wustho', '3 Wustho', '1 Ulya', '2 Ulya', '3 Ulya', 'Tahfidz-A'])}
                  {renderEditableCell('alamat')}
                  {renderEditableCell('gender', 'select', ['L', 'P'])}
                  {renderEditableCell('status', 'select', ['Aktif', 'Nonaktif'])}
                  {renderEditableCell('saldo')}

                  {/* COL H - QUICK ACTION FUNCTION CELLS */}
                  <td className="py-1 px-2 text-center flex items-center justify-center gap-1.5 h-full">
                    <button
                      onClick={() => onOpenQuickTransaction('Setoran', row.id)}
                      title="Mutasi Tabungan santri"
                      className="p-1 text-brand-green bg-slate-50 hover:bg-brand-gold/75 border border-slate-200 rounded cursor-pointer transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteSantri(row.id, row.nama)}
                      title="Hapus baris santri"
                      className="p-1 text-red-700 bg-slate-50 hover:bg-red-100 border border-slate-200 rounded cursor-pointer transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}

            {processedSantri.length === 0 && (
              <tr>
                <td colSpan={9} className="py-12 bg-slate-50 text-center text-slate-400 italic text-xs font-mono">
                  Belum ada baris data santri yang memenuhi kriteria pencarian atau penyaringan.
                </td>
              </tr>
            )}
          </tbody>

          {/* SPREADSHEET FORMULAS FOOTER INTERACTIVE BAR */}
          <tfoot>
            <tr className="bg-slate-100 border-t-2 border-brand-green text-brand-green font-bold text-xs uppercase">
              <td className="bg-slate-200 border-r border-slate-300 text-center font-mono text-base font-bold text-brand-green">
                ∑
              </td>
              <td colSpan={2} className="p-3 border-r border-slate-200">
                <div className="flex items-center gap-2">
                  <span className="text-[9px] uppercase font-mono tracking-wider text-brand-green bg-white border border-slate-250 px-2.5 py-1 rounded">RUMUS FORMULA</span>
                  <select 
                    value={formulaType}
                    onChange={(e) => setFormulaType(e.target.value as any)}
                    className="bg-white text-slate-900 select-xs text-[11px] p-1 border border-slate-300 rounded font-bold cursor-pointer focus:outline-none"
                  >
                    <option value="SUM font-mono">PENJUMLAHAN (SUM)</option>
                    <option value="AVERAGE">RATA-RATA (AVERAGE)</option>
                    <option value="MIN border border-slate-300">TERKECIL (MIN)</option>
                    <option value="MAX">TERBESAR (MAX)</option>
                    <option value="COUNT text-[11px]">TOTAL BARIS (COUNT)</option>
                  </select>
                </div>
              </td>
              <td colSpan={4} className="p-3 border-r border-slate-200 text-slate-500 font-bold">
                <span className="font-semibold text-slate-500 normal-case">Kalkulasi kolom aktif:</span>
                <select
                  value={formulaColumn}
                  onChange={(e) => setFormulaColumn(e.target.value as any)}
                  className="bg-white text-slate-900 select-xs text-[11px] p-1 border border-slate-300 rounded font-bold cursor-pointer inline-block mx-1.5 focus:outline-none"
                >
                  <option value="saldo">G (Saldo Rupiah)</option>
                  <option value="id">A (Banyaknya ID)</option>
                </select>
              </td>
              <td className="p-3 text-right bg-brand-green/10 font-mono font-black text-brand-green border-r border-slate-300 text-xs text-right pr-4 tracking-tight">
                {formulaColumn === 'saldo' && formulaType !== 'COUNT'
                  ? formatRupiah(calculatedFormulaValue)
                  : `${calculatedFormulaValue} baris`
                }
              </td>
              <td className="bg-slate-200"></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* FOOTER QUICK HELPER NOTICE */}
      <div className="p-3.5 bg-slate-50 text-slate-500 border-t border-slate-200 flex items-center gap-2 text-[10px] uppercase font-bold tracking-wide">
        <HelpCircle className="w-4 h-4 text-brand-gold shrink-0" />
        <span className="text-slate-700">Tips Operasional Inline:</span>
        <span className="normal-case font-semibold text-slate-500">Klik satu kali untuk highlighting. <strong>Klik dua kali (Double-Click)</strong> untuk mengedit langsung di tempat, lalu tekan <strong>Enter</strong> untuk menyimpan atau klik di luar untuk membatalkan.</span>
      </div>

    </div>
  );
}

import { BookOpen, FileSpreadsheet, Printer, ShieldCheck, RefreshCw, Layers } from 'lucide-react';

export default function Panduan() {
  return (
    <div className="bg-white rounded border border-slate-200 shadow-sm p-6 space-y-6" id="panduan-dokumentasi">
      <div className="border-b border-slate-200 pb-3">
        <h2 className="text-base font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2 font-sans">
          <BookOpen className="w-5 h-5 text-brand-green" /> Buku Panduan Aplikasi SITARA (Tabungan Santri)
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Selamat datang di Sistem Informasi Tabungan Santri (SITARA) Pondok Pesantren Salafiyah Syafi'iyah Jatisono Gajah Demak. Berikut adalah panduan pengoperasian spreadsheet dan transaksi keuangan.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-700">
        
        {/* SECTION 1: SPREADSHEET SYSTEM */}
        <div className="space-y-3 bg-slate-50 p-4 rounded border border-slate-200">
          <h3 className="font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wider text-[11px] font-sans">
            <FileSpreadsheet className="w-4.5 h-4.5 text-brand-green" /> 1. Fitur Utama Spreadsheet
          </h3>
          <ul className="space-y-2 list-disc list-inside leading-relaxed">
            <li>
              <strong>Double-Click Inline Editing:</strong> Klik dua kali pada sel Kelas, Alamat, Gender atau Saldo apa saja di dalam lembaran tabel santri untuk mengubah nilainya secara instan. Tekan tombol <kbd className="bg-white border text-slate-800 rounded px-1 text-[10px] font-mono shadow-sm font-bold">Enter</kbd> untuk menyimpan atau <kbd className="bg-white border text-slate-800 rounded px-1 text-[10px] font-mono shadow-sm font-bold">Esc</kbd> untuk membatalkan perubahan.
            </li>
            <li>
              <strong>Penyaringan Data:</strong> Gunakan menu filter di bagian atas halaman lembar kerja untuk menyeleksi santri berdasarkan Diniyah-Kelas, Jenis Kelamin (L/P), atau Status Aktif/Lulus.
            </li>
            <li>
              <strong>Rumus Formula Interaktif:</strong> Di baris paling bawah lembar kerja, terdapat kotak rumus matematika. Anda dapat menghitung penjumlahan <strong>(SUM)</strong>, rata-rata <strong>(AVERAGE)</strong>, saldo terkecil <strong>(MIN)</strong>, saldo terbesar <strong>(MAX)</strong>, atau hitung baris <strong>(COUNT)</strong> pada kolom saldo secara real-time.
            </li>
          </ul>
        </div>

        {/* SECTION 2: BULK EXCEL IMPORT */}
        <div className="space-y-3 bg-slate-50 p-4 rounded border border-slate-200">
          <h3 className="font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wider text-[11px] font-sans">
            <Layers className="w-4.5 h-4.5 text-brand-green" /> 2. Impor Paste Cepat dari Microsoft Excel
          </h3>
          <p className="leading-relaxed">
            Tidak perlu memasukkan data santri satu per satu secara manual. Gunakan fitur pintasan pemrosesan tumpukan (Bulk Import):
          </p>
          <ol className="space-y-1.5 list-decimal list-inside leading-relaxed ml-1">
            <li>Buka dokumen Microsoft Excel atau Google Sheets Anda.</li>
            <li>Buat kolom dengan urutan: <code className="bg-white px-1 py-0.5 rounded border border-slate-200 text-brand-green font-bold">Nama Lengkap</code> [Tab/Kanan] <code className="bg-white px-1 py-0.5 rounded border border-slate-200 text-brand-green font-bold">Kelas</code> [Tab/Kanan] <code className="bg-white px-1 py-0.5 rounded border border-slate-200 text-brand-green font-bold">Alamat</code> [Tab/Kanan] <code className="bg-white px-1 py-0.5 rounded border border-slate-200 text-brand-green font-bold">L/P</code> [Tab/Kanan] <code className="bg-white px-1 py-0.5 rounded border border-slate-200 text-brand-green font-bold">No HP Wali</code> [Tab/Kanan] <code className="bg-white px-1 py-0.5 rounded border border-slate-200 text-brand-green font-bold">Saldo Awal</code>.</li>
            <li>Blok semua baris data tersebut lalu salin (Ctrl+C / Cmd+C).</li>
            <li>Masuk ke Tab <strong>Spreadsheet Santri &rarr; Pasta Cepat Excel &rarr; Paste di Kotak Teks</strong>.</li>
            <li>Klik tombol <strong>Sinkronisasi</strong> untuk mengimpor seluruh baris secara otomatis sekali jalan.</li>
          </ol>
        </div>

        {/* SECTION 3: TRANSACTION LAWS */}
        <div className="space-y-3 bg-slate-50 p-4 rounded border border-slate-200">
          <h3 className="font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wider text-[11px] font-sans">
            <ShieldCheck className="w-4.5 h-4.5 text-brand-green" /> 3. Regulasi & Validasi Saldo
          </h3>
          <ul className="space-y-2 list-disc list-inside leading-relaxed">
            <li>
              <strong>Otoritas Petugas:</strong> Pastikan Anda menggunakan dropdown Petugas Aktif di pojok kanan atas sebelum mencetak kuitansi. Ini akan menentukan tanda tangan petugas pembuat bukti transaksi.
            </li>
            <li>
              <strong>Keamanan Penarikan (Uang Keluar):</strong> Sistem memvalidasi saldo santri secara otomatis. Apabila nominal penarikan saku melebihi sisa dana tabungan yang dimiliki santri, pengajuan transaksi akan <strong>DITOLAK</strong> secara otomatis untuk mencegah defisit kas saku.
            </li>
            <li>
              <strong>Status Nonaktif:</strong> Santri dengan status nonaktif/alumni tidak dapat melakukan penambahan mutasi kas saku baru demi keamanan arsip keuangan Ponpes.
            </li>
          </ul>
        </div>

        {/* SECTION 4: PRINTING LABS */}
        <div className="space-y-3 bg-slate-50 p-4 rounded border border-slate-200">
          <h3 className="font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wider text-[11px] font-sans">
            <Printer className="w-4.5 h-4.5 text-brand-green" /> 4. Pelaporan & Percetakan Kuitansi
          </h3>
          <ul className="space-y-2 list-disc list-inside leading-relaxed">
            <li>
              <strong>Cetak Rekening Koran (Statement):</strong> Pada halaman Buku Tabungan, klik tombol "Cetak Buku Tabungan". Sistem akan menghasilkan laporan tabular yang bersih dan terformat rapi, siap dicetak pada printer ukuran kertas A4.
            </li>
            <li>
              <strong>Printer Thermal Pos Kasir (Kuitansi Cepat):</strong> Klik tombol "Cetak" di samping baris mutasi saku untuk melayangkan kuitansi kasir berukuran kertas <strong>80mm</strong> (thermal roll). Ini sangat cocok digunakan oleh bendahara untuk diserahkan sebagai bukti ambil/setor uang saku santri.
            </li>
          </ul>
        </div>

      </div>

      {/* FOOTER ADVICE DEKORAN */}
      <div className="p-4 bg-slate-50 rounded border border-slate-200 text-center tracking-wide font-bold italic text-[11px] text-brand-green uppercase">
        "Barangsiapa menunjukkan suatu kebaikan, maka ia mendapatkan pahala seperti orang yang melakukannya." (HR. Muslim)
      </div>
    </div>
  );
}

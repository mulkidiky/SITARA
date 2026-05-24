export interface Santri {
  id: string; // Unique Member/Savings ID, e.g., "SSP-001"
  nama: string;
  kelas: string; // e.g., "1-Ula", "2-Ula", "1-Wustho", "2-Wustho", "3-Wustho", "1-Ulya", "2-Ulya"
  alamat: string; // Demak, Kudus, Jepara, Semarang, etc.
  gender: 'L' | 'P'; // Laki-laki / Perempuan
  noHpOrangTua?: string;
  tanggalMasuk: string;
  saldo: number;
  status: 'Aktif' | 'Nonaktif';
}

export interface Transaction {
  id: string; // Unique Transaction ID, e.g., "TX-10001"
  santriId: string;
  santriNama: string; // Denormalized for quick tabular display
  jenis: 'Setoran' | 'Penarikan';
  nominal: number;
  tanggal: string; // ISO date format, e.g., "2026-05-24T08:30:00Z"
  keterangan: string;
  petugas: string; // Name of officer handling the transaction
}

export interface Officer {
  id: string;
  nama: string;
  jabatan: string; // e.g., "Bendahara Utama", "Staf Administrasi"
  isDefault?: boolean;
}

export type ActiveTab = 'dashboard' | 'spreadsheet-santri' | 'spreadsheet-transaksi' | 'buku-tabungan' | 'panduan';

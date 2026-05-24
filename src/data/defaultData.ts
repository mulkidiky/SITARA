import { Santri, Transaction, Officer } from '../types';

export const defaultOfficers: Officer[] = [
  { id: 'OFF-KH', nama: 'Ustadz Kholid', jabatan: 'Bendahara Utama', isDefault: true },
  { id: 'OFF-1', nama: 'Ustadz KH. Ahmad Bashir, S.Pd.I', jabatan: 'Dewan Penasihat Keuangan' },
  { id: 'OFF-2', nama: 'Ustadzah Siti Aminah, S.Sy.', jabatan: 'Admin Tabungan Putri' },
  { id: 'OFF-3', nama: 'Kang M. Ridho El-Naim', jabatan: 'Staf Administrasi Putra' }
];

export const defaultSantri: Santri[] = [
  {
    id: 'SSP-001',
    nama: 'Ahmad Faiz Kamaluddin',
    kelas: '3 Wustho',
    alamat: 'Jatisono, Gajah, Demak',
    gender: 'L',
    noHpOrangTua: '081234567890',
    tanggalMasuk: '2024-07-15',
    saldo: 1250000,
    status: 'Aktif'
  },
  {
    id: 'SSP-002',
    nama: 'Siti Rodliyatul Mardliyah',
    kelas: '2 Ulya',
    alamat: 'Mijen, Demak',
    gender: 'P',
    noHpOrangTua: '082187654321',
    tanggalMasuk: '2023-07-10',
    saldo: 3750000,
    status: 'Aktif'
  },
  {
    id: 'SSP-003',
    nama: 'Muhammad Ainun Najib',
    kelas: '1 Wustho',
    alamat: 'Gajah, Demak',
    gender: 'L',
    noHpOrangTua: '085712345678',
    tanggalMasuk: '2025-07-12',
    saldo: 450000,
    status: 'Aktif'
  },
  {
    id: 'SSP-004',
    nama: 'Durrotun Nafisah',
    kelas: 'Tahfidz-A',
    alamat: 'Undaan, Kudus',
    gender: 'P',
    noHpOrangTua: '089900223344',
    tanggalMasuk: '2023-01-05',
    saldo: 4800000,
    status: 'Aktif'
  },
  {
    id: 'SSP-005',
    nama: 'Zainal Arifin',
    kelas: '3 Ula',
    alamat: 'Karanganyar, Demak',
    gender: 'L',
    noHpOrangTua: '081325476980',
    tanggalMasuk: '2025-07-15',
    saldo: 950000,
    status: 'Aktif'
  },
  {
    id: 'SSP-006',
    nama: 'Raudlatul Jannah',
    kelas: '3 Wustho',
    alamat: 'Welahan, Jepara',
    gender: 'P',
    noHpOrangTua: '087854213690',
    tanggalMasuk: '2024-07-15',
    saldo: 150000,
    status: 'Aktif'
  },
  {
    id: 'SSP-007',
    nama: 'Aisyah Zulfa Fauziah',
    kelas: '1 Ulya',
    alamat: 'Wedung, Demak',
    gender: 'P',
    noHpOrangTua: '085365432190',
    tanggalMasuk: '2024-07-15',
    saldo: 2350000,
    status: 'Aktif'
  },
  {
    id: 'SSP-008',
    nama: 'Abdul Hamid Al-Anshori',
    kelas: '2 Wustho',
    alamat: 'Tlogowungu, Pati',
    gender: 'L',
    noHpOrangTua: '081122334455',
    tanggalMasuk: '2024-07-15',
    saldo: 870000,
    status: 'Aktif'
  },
  {
    id: 'SSP-009',
    nama: 'Slamet Mujahidin',
    kelas: '1 Ula',
    alamat: 'Sayung, Demak',
    gender: 'L',
    noHpOrangTua: '082233445566',
    tanggalMasuk: '2025-07-12',
    saldo: 50000,
    status: 'Aktif'
  },
  {
    id: 'SSP-010',
    nama: 'Muhammad Ma Ruf',
    kelas: '3 Ulya',
    alamat: 'Gajah, Demak',
    gender: 'L',
    noHpOrangTua: '081299887766',
    tanggalMasuk: '2023-07-10',
    saldo: 0,
    status: 'Nonaktif'
  }
];

export const defaultTransactions: Transaction[] = [
  {
    id: 'TX-10001',
    santriId: 'SSP-001',
    santriNama: 'Ahmad Faiz Kamaluddin',
    jenis: 'Setoran',
    nominal: 1000000,
    tanggal: '2026-05-10T08:00:00Z',
    keterangan: 'Setoran Awal Tabungan Baru',
    petugas: 'Ustadz KH. Ahmad Bashir, S.Pd.I'
  },
  {
    id: 'TX-10002',
    santriId: 'SSP-002',
    santriNama: 'Siti Rodliyatul Mardliyah',
    jenis: 'Setoran',
    nominal: 3000000,
    tanggal: '2026-05-12T09:15:00Z',
    keterangan: 'Kiriman Bulanan Orang Tua',
    petugas: 'Ustadzah Siti Aminah, S.Sy.'
  },
  {
    id: 'TX-10003',
    santriId: 'SSP-001',
    santriNama: 'Ahmad Faiz Kamaluddin',
    jenis: 'Setoran',
    nominal: 500000,
    tanggal: '2026-05-15T07:45:00Z',
    keterangan: 'Tambahan uang saku',
    petugas: 'Ustadz KH. Ahmad Bashir, S.Pd.I'
  },
  {
    id: 'TX-10004',
    santriId: 'SSP-001',
    santriNama: 'Ahmad Faiz Kamaluddin',
    jenis: 'Penarikan',
    nominal: 250000,
    tanggal: '2026-05-18T10:30:00Z',
    keterangan: 'Ambil untuk bayar Kitab Kuning Fathul Qorib',
    petugas: 'Kang M. Ridho El-Naim'
  },
  {
    id: 'TX-10005',
    santriId: 'SSP-004',
    santriNama: 'Durrotun Nafisah',
    jenis: 'Setoran',
    nominal: 5000000,
    tanggal: '2026-05-19T11:00:00Z',
    keterangan: 'Tabungan Saku Tahfidz Syahriah',
    petugas: 'Ustadzah Siti Aminah, S.Sy.'
  },
  {
    id: 'TX-10006',
    santriId: 'SSP-004',
    santriNama: 'Durrotun Nafisah',
    jenis: 'Penarikan',
    nominal: 200000,
    tanggal: '2026-05-20T14:15:00Z',
    keterangan: 'Belanja keperluan pribadi putri',
    petugas: 'Ustadzah Siti Aminah, S.Sy.'
  },
  {
    id: 'TX-10007',
    santriId: 'SSP-003',
    santriNama: 'Muhammad Ainun Najib',
    jenis: 'Setoran',
    nominal: 600000,
    tanggal: '2026-05-22T08:20:00Z',
    keterangan: 'Setoran tabungan mingguan',
    petugas: 'Kang M. Ridho El-Naim'
  },
  {
    id: 'TX-10008',
    santriId: 'SSP-003',
    santriNama: 'Muhammad Ainun Najib',
    jenis: 'Penarikan',
    nominal: 150000,
    tanggal: '2026-05-23T09:00:00Z',
    keterangan: 'Iuran Jam\'iyyah Pondok',
    petugas: 'Kang M. Ridho El-Naim'
  },
  {
    id: 'TX-10009',
    santriId: 'SSP-005',
    santriNama: 'Zainal Arifin',
    jenis: 'Setoran',
    nominal: 950000,
    tanggal: '2026-05-24T06:30:00Z',
    keterangan: 'Kiriman awal pondok',
    petugas: 'Ustadz KH. Ahmad Bashir, S.Pd.I'
  },
  {
    id: 'TX-10010',
    santriId: 'SSP-007',
    santriNama: 'Aisyah Zulfa Fauziah',
    jenis: 'Setoran',
    nominal: 2350000,
    tanggal: '2026-05-24T07:15:00Z',
    keterangan: 'Titipan tabungan beasiswa santri berprestasi',
    petugas: 'Ustadzah Siti Aminah, S.Sy.'
  },
  {
    id: 'TX-10011',
    santriId: 'SSP-002',
    santriNama: 'Siti Rodliyatul Mardliyah',
    jenis: 'Setoran',
    nominal: 1000000,
    tanggal: '2026-05-24T08:00:00Z',
    keterangan: 'Tambahan uang saku',
    petugas: 'Ustadzah Siti Aminah, S.Sy.'
  },
  {
    id: 'TX-10012',
    santriId: 'SSP-002',
    santriNama: 'Siti Rodliyatul Mardliyah',
    jenis: 'Penarikan',
    nominal: 250000,
    tanggal: '2026-05-24T08:10:00Z',
    keterangan: 'Belanja mukena dan her-registrasi',
    petugas: 'Ustadzah Siti Aminah, S.Sy.'
  }
];

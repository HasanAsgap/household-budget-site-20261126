// data.js — data awal DompetKeluarga: contoh nyata rumah tangga Indonesia.
// Semua angka dalam Rupiah. Bulan aktif: November 2026.
// Data ini hanya benih awal: setelah dimuat, semua perubahan pengguna
// tersimpan di localStorage dan tidak lagi membaca file ini.

export const SEED = {
  household: 'Keluarga Santoso',
  members: 4,
  month: '2026-11',
  currency: 'IDR',

  income: [
    { id: 'p1', date: '2026-11-01', desc: 'Gaji bulanan — Budi Santoso', category: 'Gaji', amount: 7000000 },
    { id: 'p2', date: '2026-11-08', desc: 'Jualan online — Toko Sari', category: 'Usaha', amount: 1500000 },
    { id: 'p3', date: '2026-11-15', desc: 'Bonus proyek akhir tahun', category: 'Bonus', amount: 750000 },
  ],

  expenses: [
    // Belanja Harian — total Rp 1.961.000 (di atas budget Rp 1.800.000)
    { id: 'e01', date: '2026-11-02', desc: 'Beras 10 kg', category: 'Belanja Harian', amount: 125000 },
    { id: 'e02', date: '2026-11-03', desc: 'Sayur & lauk pasar', category: 'Belanja Harian', amount: 86000 },
    { id: 'e03', date: '2026-11-05', desc: 'Belanja mingguan Superindo', category: 'Belanja Harian', amount: 452000 },
    { id: 'e04', date: '2026-11-09', desc: 'Buah & susu', category: 'Belanja Harian', amount: 98000 },
    { id: 'e05', date: '2026-11-12', desc: 'Ayam & ikan pasar', category: 'Belanja Harian', amount: 145000 },
    { id: 'e06', date: '2026-11-16', desc: 'Belanja mingguan Superindo', category: 'Belanja Harian', amount: 438000 },
    { id: 'e07', date: '2026-11-19', desc: 'Minyak goreng & bumbu dapur', category: 'Belanja Harian', amount: 64000 },
    { id: 'e08', date: '2026-11-23', desc: 'Sayur & lauk pasar', category: 'Belanja Harian', amount: 92000 },
    { id: 'e09', date: '2026-11-26', desc: 'Belanja mingguan Superindo', category: 'Belanja Harian', amount: 461000 },
    // Tagihan — total Rp 852.000
    { id: 'e10', date: '2026-11-04', desc: 'Listrik PLN', category: 'Tagihan', amount: 385000 },
    { id: 'e11', date: '2026-11-06', desc: 'Air PDAM', category: 'Tagihan', amount: 118000 },
    { id: 'e12', date: '2026-11-10', desc: 'Internet IndiHome', category: 'Tagihan', amount: 299000 },
    { id: 'e13', date: '2026-11-11', desc: 'Iuran RT & kebersihan', category: 'Tagihan', amount: 50000 },
    // Transport — total Rp 560.000
    { id: 'e14', date: '2026-11-02', desc: 'Bensin motor', category: 'Transport', amount: 52000 },
    { id: 'e15', date: '2026-11-07', desc: 'Bensin mobil', category: 'Transport', amount: 200000 },
    { id: 'e16', date: '2026-11-13', desc: 'Bensin motor', category: 'Transport', amount: 48000 },
    { id: 'e17', date: '2026-11-18', desc: 'Tol & parkir', category: 'Transport', amount: 75000 },
    { id: 'e18', date: '2026-11-21', desc: 'Bensin mobil', category: 'Transport', amount: 185000 },
    // Pendidikan — total Rp 1.074.000
    { id: 'e19', date: '2026-11-01', desc: 'SPP sekolah Dimas', category: 'Pendidikan', amount: 650000 },
    { id: 'e20', date: '2026-11-08', desc: 'Buku & alat tulis', category: 'Pendidikan', amount: 124000 },
    { id: 'e21', date: '2026-11-14', desc: 'Les piano Rani', category: 'Pendidikan', amount: 300000 },
    // Kesehatan — total Rp 346.000
    { id: 'e22', date: '2026-11-17', desc: 'Obat & vitamin', category: 'Kesehatan', amount: 96000 },
    { id: 'e23', date: '2026-11-24', desc: 'Dokter gigi Rani', category: 'Kesehatan', amount: 250000 },
    // Hiburan — total Rp 219.000
    { id: 'e24', date: '2026-11-15', desc: 'Nonton bioskop sekeluarga', category: 'Hiburan', amount: 165000 },
    { id: 'e25', date: '2026-11-20', desc: 'Langganan streaming', category: 'Hiburan', amount: 54000 },
    // Lainnya — total Rp 180.000
    { id: 'e26', date: '2026-11-22', desc: 'Servis AC ruang tamu', category: 'Lainnya', amount: 180000 },
  ],

  // Budget bulanan per kategori (November 2026). Total Rp 5.200.000.
  budgets: {
    'Belanja Harian': 1800000,
    'Tagihan': 950000,
    'Transport': 650000,
    'Pendidikan': 1100000,
    'Kesehatan': 400000,
    'Hiburan': 300000,
  },

  goals: [
    { id: 'g1', name: 'Dana Darurat', target: 10000000, saved: 6250000, note: 'Untuk keadaan tak terduga, 3x pengeluaran bulanan.' },
    { id: 'g2', name: 'Liburan ke Yogyakarta', target: 5000000, saved: 2150000, note: 'Berangkat Juni 2027, 4 orang, 3 hari 2 malam.' },
    { id: 'g3', name: 'Laptop untuk Dimas', target: 7500000, saved: 1800000, note: 'Untuk tugas sekolah dan belajar coding.' },
  ],

  // Ringkasan bulan-bulan sebelumnya (untuk grafik laporan).
  history: [
    { month: '2026-06', income: 8900000, expense: 6120000 },
    { month: '2026-07', income: 9050000, expense: 5870000 },
    { month: '2026-08', income: 8750000, expense: 6340000 },
    { month: '2026-09', income: 9100000, expense: 5690000 },
    { month: '2026-10', income: 9400000, expense: 6010000 },
  ],
};

export const EXPENSE_CATEGORIES = Object.keys(SEED.budgets).concat(['Lainnya']);
export const INCOME_CATEGORIES = ['Gaji', 'Usaha', 'Bonus', 'Lainnya'];

export const CATEGORY_COLORS = {
  'Belanja Harian': '#2e7d4f',
  'Tagihan': '#c07a1a',
  'Transport': '#3f6fb5',
  'Pendidikan': '#7a4fa3',
  'Kesehatan': '#c04a5a',
  'Hiburan': '#2a9d8f',
  'Lainnya': '#8a8f98',
};

export const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${y}`;
}

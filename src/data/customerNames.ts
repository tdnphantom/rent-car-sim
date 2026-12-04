export const INDONESIAN_FIRST_NAMES = [
  'Adi', 'Agus', 'Ahmad', 'Andi', 'Arief',
  'Ayu', 'Budi', 'Dewi', 'Dian', 'Dimas',
  'Eko', 'Fitri', 'Hendra', 'Indra', 'Maya',
  'Nurul', 'Putri', 'Rina', 'Rizky', 'Siti',
  'Raya', 'Dinda', 'Zahra', 'Jundi', 'Miti',
  'Puja', 'Abdurrahman', 'Ridho', 'Alfin',
  'Fatih', 'Farhan', 'Fikri', 'Nabil',
  'Azfa', 'Rafi', 'Yugo', 'Khansa',
] as const;

export const INDONESIAN_LAST_NAMES = [
  'Arifin', 'Dewi', 'Gunawan', 'Handayani', 'Hermawan',
  'Hidayat', 'Kurniawan', 'Lestari', 'Maulana', 'Nugroho',
  'Prasetyo', 'Pratama', 'Putra', 'Putri', 'Rahayu',
  'Santoso', 'Saputra', 'Setiawan', 'Wibowo', 'Wijaya',
  'Ghefira', 'Aulia', 'Cahya', 'Arfa', 'Tan',
  'Saja', 'Al-Farizi', 'Mufarid', 'Almira',
] as const;

export const COMPANY_PREFIXES = ['PT', 'CV'] as const;

export const COMPANY_PART_1 = [
  'Bintang', 'Buana', 'Cahaya', 'Cipta', 'Duta',
  'Graha', 'Karya', 'Maju', 'Mega', 'Mitra',
  'Nusantara', 'Panca', 'Prima', 'Sinar', 'Surya',
] as const;

export const COMPANY_PART_2 = [
  'Abadi', 'Bhakti', 'Dharma', 'Jaya', 'Kencana',
  'Lestari', 'Makmur', 'Mandiri', 'Mulya', 'Nugraha',
  'Perkasa', 'Persada', 'Pratama', 'Sejahtera', 'Sentosa',
] as const;

export const COMPANY_PART_3 = [
  'Agung', 'Bersama', 'Energi', 'Gemilang', 'Global',
  'Indah', 'Inti', 'Logistik', 'Nusa', 'Putra',
  'Raya', 'Sakti', 'Sukses', 'Teknika', 'Utama',
] as const;

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateIndividualCustomerName(): string {
  return `${pick(INDONESIAN_FIRST_NAMES)} ${pick(INDONESIAN_LAST_NAMES)}`;
}

export function generateCompanyCustomerName(): string {
  const prefix = pick(COMPANY_PREFIXES);
  const w1 = pick(COMPANY_PART_1);
  const w2 = pick(COMPANY_PART_2);

  // 50% 2-word company (e.g. "CV Mitra Jaya"), 50% 3-word company (e.g. "PT Sinar Karya Utama")
  if (Math.random() < 0.5) {
    return `${prefix} ${w1} ${w2}`;
  }

  let w3: string = pick(COMPANY_PART_3);
  while (w3 === w1 || w3 === w2) {
    w3 = pick(COMPANY_PART_3);
  }
  return `${prefix} ${w1} ${w2} ${w3}`;
}

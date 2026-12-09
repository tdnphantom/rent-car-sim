/**
 * Indonesian renderings for sentences the game builds at run time (ledger lines, activity notes,
 * toasts). They contain car names, plates, bank names and amounts, so they cannot be exact keys in
 * id.json. Each rule matches the English sentence and rebuilds it in Bahasa Indonesia; captured
 * parts (brand/model, plates, IDR, bank names) are kept as they are. Fixed phrases are looked up in id.json.
 */
type Lookup = (key: string) => string;
type Rule = [RegExp, (m: RegExpMatchArray, t: Lookup) => string];

const idLate = (suffix: string): string =>
  suffix.includes('amnesty') ? ' (Amnesti pajak: denda dibebaskan)' : suffix.replace('late penalty', 'denda keterlambatan');

/** A trip phase inside a sentence, e.g. "driving to Kemang" */
const idPhase = (phase: string): string =>
  phase
    .replace(/^stopped by the roadside$/i, 'berhenti di pinggir jalan')
    .replace(/^driving to /i, 'menuju ')
    .replace(/^returning to /i, 'kembali ke ')
    .replace(/^local driving near /i, 'berkeliling di sekitar ')
    .replace(/^parked at /i, 'parkir di ')
    .replace(/destination$/i, 'tujuan')
    .replace(/base$/i, 'pangkalan');

/** A garage name is "kind · street": only the kind has a translation */
const idGarage = (name: string, t: Lookup): string => name.split(' · ').map((part) => t(part)).join(' · ');

const RULES: Rule[] = [
  // ── Ledger ──
  [/^Garage rent: (.+)$/, (m, t) => `Sewa garasi: ${idGarage(m[1], t)}`],
  [/^Security deposit: (.+)$/, (m, t) => `Uang jaminan: ${idGarage(m[1], t)}`],
  [/^Deposit refund: (.+)$/, (m, t) => `Pengembalian jaminan: ${idGarage(m[1], t)}`],
  [/^Freehold purchase \(incl\. 5% BPHTB\): (.+)$/, (m, t) => `Pembelian hak milik (termasuk BPHTB 5%): ${idGarage(m[1], t)}`],
  [/^Property sold: (.+)$/, (m, t) => `Properti dijual: ${idGarage(m[1], t)}`],
  [/^PBB-P2 property tax: (.+)$/, (m, t) => `Pajak PBB-P2: ${idGarage(m[1], t)}`],
  [/^(Fast charger|Flood wall|Canopy & CCTV): (.+)$/, (m, t) => `${t(m[1])}: ${idGarage(m[2], t)}`],
  [/^Mall lot parking \((\d+) cars\)$/, (m) => `Parkir mal (${m[1]} mobil)`],
  [/^Dishub fines for street parking \((\d+) cars\)$/, (m) => `Denda Dishub parkir liar (${m[1]} mobil)`],
  [/^Rent arrears paid: (.+) is open again\.$/, (m, t) => `Tunggakan sewa lunas: ${idGarage(m[1], t)} dibuka lagi.`],
  [/^Evicted from (.+): the rent is unpaid\. Its cars are parked outside until the arrears are paid\.$/, (m, t) => `Digusur dari ${idGarage(m[1], t)}: sewa belum dibayar. Mobilnya parkir di luar sampai tunggakan lunas.`],
  [/^Not enough cash for the rent of (.+)\. Eviction follows after (\d+) days\.$/, (m, t) => `Kas tidak cukup untuk sewa ${idGarage(m[1], t)}. Digusur setelah ${m[2]} hari.`],
  [/^PBB-P2 property tax is due for (.+)\. Pay it in Property & Garages\.$/, (m, t) => `PBB-P2 ${idGarage(m[1], t)} jatuh tempo. Bayar di Properti & Garasi.`],
  [/^Flood water reached (\d+) parked cars and lowered their condition\.$/, (m) => `Banjir menjangkau ${m[1]} mobil parkir dan menurunkan kondisinya.`],
  [/^Cash purchase: (.+)$/, (m) => `Pembelian tunai: ${m[1]}`],
  [/^Refurbished purchase: (.+) from (.+)$/, (m) => `Pembelian rekondisi: ${m[1]} dari Pusat Rekondisi Bersertifikat`],
  [/^DP \((\d+)%\) refurbished · (.+?): (.+)$/, (m) => `DP (${m[1]}%) rekondisi · ${m[2]}: ${m[3]}`],
  [/^Refurbished cars can be financed for at most (\d+) months\.$/, (m) => `Mobil rekondisi hanya bisa dikredit maksimal ${m[1]} bulan.`],
  [/^Used purchase: (.+) from (.+)$/, (m) => `Pembelian bekas: ${m[1]} dari ${m[2]}`],
  [/^DP \((\d+)%\) used · (.+?): (.+)$/, (m) => `DP (${m[1]}%) bekas · ${m[2]}: ${m[3]}`],
  [/^DP \((\d+)%\) · (.+?): (.+)$/, (m) => `DP (${m[1]}%) · ${m[2]}: ${m[3]}`],
  [/^Respray to (.+?): (.+)$/, (m, t) => `Cat ulang ke ${t(m[1])}: ${m[2]}`],
  [/^Fleet rebrand to (.+)$/, (m, t) => `Rebranding armada ke ${t(m[1])}`],
  [/^Legal entity: (.+) → (.+)$/, (m, t) => `Badan usaha: ${t(m[1])} → ${t(m[2])}`],
  [/^Plate mutasi to (.+?): (.+?)( \(Tax amnesty: fee waived\))?$/, (m) => `Mutasi pelat ke ${m[1]}: ${m[2]}${m[3] ? ' (Amnesti pajak: biaya dibebaskan)' : ''}`],
  [/^Relief mission mobilization \(fuel & logistics\): (.+)$/, (m) => `Mobilisasi misi bantuan (BBM & logistik): ${m[1]}`],
  [/^Upgrade: Auto-Dispatch level (\d+)$/, (m) => `Peningkatan: Auto-Dispatch level ${m[1]}`],
  [/^Upgrade: In-house roadside assistance level (\d+)$/, (m) => `Peningkatan: Bantuan jalan internal level ${m[1]}`],
  [/^Upgrade: Finance Office level (\d+) \((.+)\)$/, (m, t) => `Peningkatan: Kantor Keuangan level ${m[1]} (${t(m[2])})`],
  [/^Upgrade: Corporate Lawyer Retainer level (\d+)$/, (m) => `Peningkatan: Retainer Pengacara Korporat level ${m[1]}`],
  [/^Upgrade: Legal Counsel level (\d+)$/, (m) => `Peningkatan: Penasihat Hukum level ${m[1]}`],
  [/^Upgrade: In-house mechanic level (\d+) \((.+)\)$/, (m, t) => `Peningkatan: Montir internal level ${m[1]} (${t(m[2])})`],
  [/^In-house service: (.+)$/, (m) => `Servis internal: ${m[1]}`],
  [/^Engine overhaul: (.+)$/, (m) => `Turun mesin: ${m[1]}`],
  [/^only (\d+)% fuel for this trip$/, (m) => `BBM hanya ${m[1]}% untuk perjalanan ini`],
  [/^(\d+)% fuel$/, (m) => `BBM ${m[1]}%`],
  [/^(\d+)% condition$/, (m) => `kondisi ${m[1]}%`],
  [/^Financial Manager salary: (.+)$/, (m) => `Gaji Manajer Keuangan: ${m[1]}`],
  [/^Embezzled by Financial Manager (.+)$/, (m) => `Digelapkan oleh Manajer Keuangan ${m[1]}`],
  [/^Asset freeze recovery: (.+)$/, (m) => `Pengembalian dari pembekuan aset: ${m[1]}`],
  [/^Auto-sweep fee: (.+)$/, (m) => `Biaya sapu otomatis: ${m[1]}`],
  [/^The Corporate Lawyer's asset freeze recovered (Rp [\d.]+) from (.+)\.$/, (m) => `Pembekuan aset oleh Pengacara Korporat mengembalikan ${m[1]} dari ${m[2]}.`],
  [/^Financial Manager (.+?) ran away with (Rp [\d.]+)\.$/, (m) => `Manajer Keuangan ${m[1]} kabur membawa ${m[2]}.`],
  [/^The Corporate Lawyer froze assets: (Rp [\d.]+) should come back in (\d+) days\.$/, (m) => `Pengacara Korporat membekukan aset: ${m[1]} akan kembali dalam ${m[2]} hari.`],
  [/^Audit Alert: irregular vouchers flagged for (.+?)\. Fire within 48h to prevent theft\.$/, (m) => `Peringatan Audit: bukti kas janggal atas nama ${m[1]}. Pecat dalam 48 jam untuk mencegah pencurian.`],
  [/^Liquidity Shield: redeeming (Rp [\d.]+) of money market funds for upcoming bills\.$/, (m) => `Pelindung Likuiditas: mencairkan ${m[1]} dari reksadana pasar uang untuk tagihan mendatang.`],
  [/^Auto-sweep: (Rp [\d.]+) invested at (.+)\.$/, (m) => `Sapu otomatis: ${m[1]} diinvestasikan di ${m[2]}.`],
  [/^Auto e-Toll top-up for (.+?): (Rp [\d.]+), bypass taken\.$/, (m) => `Isi ulang e-Toll otomatis untuk ${m[1]}: ${m[2]}, lewat jalan tol pintas.`],
  [/^Half overhaul: (.+)$/, (m) => `Overhaul ringan: ${m[1]}`],
  [/^Full overhaul: (.+)$/, (m) => `Overhaul total: ${m[1]}`],
  [/^Half overhaul finished: (.+?) is back in the garage\.$/, (m) => `Overhaul ringan selesai: ${m[1]} sudah kembali ke garasi.`],
  [/^Full overhaul finished: (.+?) is back in the garage and starts its ([\d.]+) km break-in\.$/, (m) => `Overhaul total selesai: ${m[1]} sudah kembali ke garasi dan memulai inreyen ${m[2]} km.`],
  [/^Restoration: (.+)$/, (m) => `Restorasi: ${m[1]}`],
  [/^Restoration finished: (.+?) no longer counts as used\.$/, (m) => `Restorasi selesai: ${m[1]} tidak lagi dianggap bekas.`],
  [/^Major overhaul: (.+)$/, (m) => `Overhaul besar: ${m[1]}`],
  [/^Major overhaul finished: (.+?) is back in the garage\.$/, (m) => `Overhaul besar selesai: ${m[1]} sudah kembali ke garasi.`],
  [/^In-house engine overhaul: (.+)$/, (m) => `Turun mesin internal: ${m[1]}`],
  [/^Service: (.+)$/, (m) => `Servis: ${m[1]}`],
  [/^(Charge|Refuel) (.+?) @ (.+?): (.+)$/, (m) => `${m[1] === 'Charge' ? 'Isi daya' : 'Isi BBM'} ${m[2]} @ ${m[3]}: ${m[4]}`],
  [/^In-house (charge|refuel) (.+?) @ (Rp [\d.,]+): (.+)$/, (m) => `${m[1] === 'charge' ? 'Isi daya' : 'Isi BBM'} internal ${m[2]} @ ${m[3]}: ${m[4]}`],
  [/^Bulk refuel: (\d+) cars? \((.+)\)$/, (m) => `Isi BBM massal: ${m[1]} mobil (${m[2]})`],
  [/^Bulk service: (\d+) cars? \((\d+) in-house, (\d+) workshop\)$/, (m) => `Servis massal: ${m[1]} mobil (${m[2]} internal, ${m[3]} bengkel)`],
  [/^Bulk refuel and charge: (\d+) cars?$/, (m) => `Isi BBM dan daya massal: ${m[1]} mobil`],
  [/^Bulk (half|full) overhaul: (\d+) cars?$/, (m) => `${m[1] === 'half' ? 'Overhaul ringan' : 'Overhaul total'} massal: ${m[2]} mobil`],
  [/^Bulk All Risk annual premiums: (\d+) cars?$/, (m) => `Premi All Risk tahunan massal: ${m[1]} mobil`],
  [/^Bulk respray: (\d+) cars?$/, (m) => `Cat ulang massal: ${m[1]} mobil`],
  [/^Sold: (.+) · (.+) km · (\d+)% cond$/, (m) => `Terjual: ${m[1]} · ${m[2]} km · kondisi ${m[3]}%`],
  [/^Loan settled early on sale: (.+)$/, (m) => `Pinjaman dilunasi saat penjualan: ${m[1]}`],
  [/^Working-capital loan from (.+?): (\d+) months at (.+)$/, (m) => `Pinjaman modal kerja dari ${m[1]}: ${m[2]} bulan dengan bunga ${m[3]}`],
  [/^Early payoff of all loans \((\d+)\), including the (\d+)% fee$/, (m) => `Pelunasan dini semua pinjaman (${m[1]}), termasuk biaya ${m[2]}%`],
  [/^Early payoff(?: · (.+?))?: (.+) \(owed (.+) \+ (\d+)% fee\)$/, (m) => {
    const what = m[2] === 'working-capital loan' ? 'pinjaman modal kerja' : m[2] === 'vehicle loan' ? 'pinjaman kendaraan' : m[2];
    return `Pelunasan dini${m[1] ? ` · ${m[1]}` : ''}: ${what} (sisa ${m[3]} + biaya ${m[4]}%)`;
  }],
  [/^Loan installment \((\d+)\/(\d+)\): (.+)$/, (m) => `Cicilan pinjaman (${m[1]}/${m[2]}): ${m[3]}`],
  [/^Working-capital installment \((\d+)\/(\d+)\) · (.+)$/, (m) => `Cicilan modal kerja (${m[1]}/${m[2]}) · ${m[3]}`],
  [/^Rental payout \(trip ended by a crash\): (.+)$/, (m) => `Pembayaran sewa (perjalanan berakhir karena tabrakan): ${m[1]}`],
  [/^Third-party tow: (.+)$/, (m) => `Derek pihak ketiga: ${m[1]}`],
  [/^Legal damage recovery from (.+?): (.+)$/, (m) => `Pemulihan ganti rugi hukum dari ${m[1]}: ${m[2]}`],
  [/^Your lawyer settled a damage claim: \+(Rp [\d.]+)\.$/, (m) => `Pengacara Anda menyelesaikan klaim ganti rugi: +${m[1]}.`],
  [/^In-house mechanic started a half overhaul on (.+?) at (\d+)% extra wear \((\d+)h\)\.$/, (m) => `Mekanik internal memulai overhaul ringan pada ${m[1]} dengan keausan ekstra ${m[2]}% (${m[3]} jam).`],
  [
    /^(?:(.+?): )?the renter crashed (.+?)\. The trip ended on the spot and the full payout of (Rp [\d.]+) stays yours\. Body repair cost (Rp [\d.]+); (?:your roadside team towed it home for free|a third-party tow cost (Rp [\d.]+) and adds (\d+)h in the workshop)\.(?: Your lawyer filed a claim for (Rp [\d.]+), due in (\d+) days\.)?$/,
    (m) =>
      `${m[1] ? `${m[1]}: ` : ''}penyewa menabrakkan ${m[2]}. Perjalanan berakhir di tempat dan bayaran penuh ${m[3]} tetap menjadi milik Anda. Perbaikan bodi ${m[4]}; ${
        m[5] ? `derek pihak ketiga ${m[5]} dan menambah ${m[6]} jam di bengkel` : 'tim bantuan darurat Anda menderek mobil pulang gratis'
      }.${m[7] ? ` Pengacara Anda mengajukan klaim ${m[7]}, jatuh tempo dalam ${m[8]} hari.` : ''}`,
  ],
  [/^Rental payout: (.+)$/, (m) => `Pembayaran sewa: ${m[1]}`],
  [/^Freight charter payout: (.+)$/, (m) => `Pembayaran Sewa Niaga: ${m[1]}`],
  [/^Uji KIR \(auto-renewed\): (.+)$/, (m) => `Uji KIR (diperpanjang otomatis): ${m[1]}`],
  [/^Uji KIR: (.+)$/, (m) => `Uji KIR: ${m[1]}`],
  [/^Dishub fines for expired KIR on the street \((\d+) trucks\)$/, (m) => `Denda Dishub KIR kedaluwarsa di jalan (${m[1]} truk)`],
  [/^(.+): the rain soaked the open load on this freight trip\. Payout cut by (\d+)% and −(\d+) B2B reputation\.$/, (m) => `${m[1]}: hujan membasahi muatan terbuka pada perjalanan niaga ini. Bayaran dipotong ${m[2]}% dan reputasi B2B −${m[3]}.`],
  [/^Special Charter payout: (.+)$/, (m) => `Pembayaran Sewa Khusus: ${m[1]}`],
  [/^Special Charter breach penalty: (.+)$/, (m) => `Denda pelanggaran Sewa Khusus: ${m[1]}`],
  [/^(.+?): Special Charter contract broken by the traffic stop\. No payout and −(\d+) reputation\.$/, (m) => `${m[1]}: Kontrak Sewa Khusus batal karena tilang. Tanpa bayaran dan reputasi −${m[2]}.`],
  [/^Special Charter needs a list price of at least (Rp [\d.]+)\.$/, (m) => `Sewa Khusus butuh harga katalog minimal ${m[1]}.`],
  [/^Special Charter needs (\d+)%\+ condition\. Service first\.$/, (m) => `Sewa Khusus butuh kondisi ${m[1]}%+. Servis dulu.`],
  [/^Special Charter needs (\d+)%\+ fuel\. Refuel first\.$/, (m) => `Sewa Khusus butuh BBM ${m[1]}%+. Isi BBM dulu.`],
  [/^VIP substitute payout \((\d+)%\): (.+?) \((.+)\)$/, (m, t) => `Pembayaran pengganti VIP (${m[1]}%): ${t(m[2])} (${m[3]})`],
  [/^VIP job done with a substitute: (.+?)\. The client accepted the car but docked reputation for the downgrade\. Paid (Rp [\d.,]+), −(\d+) reputation\.$/, (m, t) => `Pekerjaan VIP selesai dengan mobil pengganti: ${t(m[1])}. Klien menerima mobilnya tetapi memotong reputasi karena turun kelas. Dibayar ${m[2]}, reputasi −${m[3]}.`],
  [/^VIP payout: (.+?) \((.+)\)$/, (m, t) => `Pembayaran VIP: ${t(m[1])} (${m[2]})`],
  [/^In-house mechanic payroll \(Lv\.(\d+)\)$/, (m) => `Gaji montir internal (Lv.${m[1]})`],
  [/^HQ roadside unit: (.+?) — (.+)$/, (m, t) => `Unit jalan kantor pusat: ${t(m[1])} — ${m[2]}`],
  [/^Traffic stop fine \(expired STNK\): (.+)$/, (m) => `Denda tilang (STNK mati): ${m[1]}`],
  [/^Annual PKB tax: (.+?)( \(\+\d+% late penalty\)| \(Tax amnesty: penalty waived\))?( \(CSR tax credit −25%\))?$/, (m) =>
    `Pajak PKB tahunan: ${m[1]}${m[2] ? idLate(m[2]) : ''}${m[3] ? ' (kredit pajak CSR −25%)' : ''}`],
  [/^5-year plate renewal with mutasi to (.+?): (.+?)( \(\+\d+% late penalty\)| \(Tax amnesty: penalty waived\))?$/, (m) => `Perpanjangan pelat 5 tahun dengan mutasi ke ${m[1]}: ${m[2]}${m[3] ? idLate(m[3]) : ''}`],
  [/^5-year plate renewal: (.+?)( \(\+\d+% late penalty\)| \(Tax amnesty: penalty waived\))?$/, (m) => `Perpanjangan pelat 5 tahun: ${m[1]}${m[2] ? idLate(m[2]) : ''}`],
  [/^Settled automatically: (.+?) \((.+)\)$/, (m, t) => `Diselesaikan otomatis: ${t(m[1])} (${t(m[2])})`],
  [/^(.+?) — (.+?): (.+)$/, (m, t) => (t(m[1]) !== m[1] || t(m[2]) !== m[2] ? `${t(m[1])} — ${t(m[2])}: ${m[3]}` : m[0])],

  // ── Bank, fleet and booking errors ──
  [/^(.+?) lends only to companies with (\d+)% reputation or more \(yours is (\d+)%\)\.$/, (m) => `${m[1]} hanya meminjamkan ke perusahaan dengan reputasi ${m[2]}% atau lebih (reputasi Anda ${m[3]}%).`],
  [/^(.+?) needs a down payment of at least (\d+)%\.$/, (m) => `${m[1]} meminta uang muka minimal ${m[2]}%.`],
  [/^(.+?) lends for at most (\d+) months\.$/, (m) => `${m[1]} meminjamkan paling lama ${m[2]} bulan.`],
  [/^(.+?) is limited to (\d+) vehicles\.(?: Upgrade to (.+?) in the Upgrades tab\.)?$/, (m, t) => `${t(m[1])} dibatasi ${m[2]} kendaraan.${m[3] ? ` Tingkatkan ke ${t(m[3])} di tab Peningkatan.` : ''}`],
  [/^Requires at least (\d+) seats\.$/, (m) => `Butuh minimal ${m[1]} kursi.`],
  [/^Customer wants (an automatic|a manual)\.$/, (m) => `Pelanggan ingin mobil ${m[1] === 'an automatic' ? 'matik' : 'manual'}.`],
  [/^Needs (.+?) class or higher\.$/, (m) => `Butuh kelas ${m[1]} atau lebih tinggi.`],
  [/^VIP jobs need (\d+)% reputation or more\.$/, (m) => `Pekerjaan VIP butuh reputasi ${m[1]}% atau lebih.`],

  // ── Tooltips and chips ──
  [/^In-house bay free \((\d+)\/(\d+) in use\): (Rp [\d.,]+) instead of (Rp [\d.,]+), ready in (.+?) instead of (.+?)\.$/, (m) => `Bay internal kosong (${m[1]}/${m[2]} terpakai): ${m[3]} dari ${m[4]}, siap dalam ${m[5]} dari ${m[6]}.`],
  [/^All in-house bays are busy \((\d+)\/(\d+)\), so this goes to the external workshop: (Rp [\d.,]+), about (.+?)\.$/, (m) => `Semua bay internal sibuk (${m[1]}/${m[2]}), jadi masuk bengkel luar: ${m[3]}, sekitar ${m[4]}.`],
  [/^External workshop: (Rp [\d.,]+), about (.+?)\. An in-house mechanic \(Upgrades tab\) is cheaper and faster\.$/, (m) => `Bengkel luar: ${m[1]}, sekitar ${m[2]}. Montir internal (tab Peningkatan) lebih murah dan cepat.`],
  [/^Sell (.+)\?$/, (m) => `Jual ${m[1] === 'vehicle ()' ? 'kendaraan' : m[1]}?`],
  [/^\+(Rp [\d.,]+) payout$/, (m) => `+${m[1]} bayaran`],
  [/^\+(\d+(?:\.\d+)?)h trip$/, (m) => `+${m[1]} jam perjalanan`],
  [/^([+−])(\d+(?:\.\d+)?) rep$/, (m) => `${m[1]}${m[2]} rep`],
  [/^([+−])(\d+(?:\.\d+)?)% cond$/, (m) => `${m[1]}${m[2]}% kondisi`],
  [/^(\d+) cars? (?:is|are) out earning\. Nothing needs you right now\.$/, (m) => `${m[1]} mobil sedang jalan menghasilkan uang. Tidak ada yang butuh Anda sekarang.`],
  [/^(\d+) accounts?$/, (m) => `${m[1]} akun`],
  [/^Needs (\d+)% reputation$/, (m) => `Butuh reputasi ${m[1]}%`],

  [/^VIP concierge sent (.+?) for (.+)\.$/, (m) => `Concierge VIP mengirim ${m[1]} untuk ${m[2]}.`],

  [/^Account "(.+)" was deleted\.$/, (m) => `Akun "${m[1]}" telah dihapus.`],

  // ── Trips and requirements ──
  [/^Driving to (.+)$/, (m) => `Menuju ${m[1]}`],
  [/^Returning to (.+)$/, (m) => `Kembali ke ${m[1]}`],
  [/^Local driving near (.+)$/, (m) => `Berkendara lokal di dekat ${m[1]}`],
  [/^Parked at (.+)$/, (m) => `Parkir di ${m[1]}`],
  [/^(\d+)\+ seats$/, (m) => `${m[1]}+ kursi`],
  [/^Condition (\d+)%\+$/, (m) => `Kondisi ${m[1]}%+`],
  [/^Fuel (\d+)%\+$/, (m) => `BBM ${m[1]}%+`],

  // ── Treasury and PT obligations ──
  [/^Time deposit matured · (.+?): interest (Rp [\d.,]+) − (\d+)% final tax$/, (m) => `Deposito jatuh tempo · ${m[1]}: bunga ${m[2]} − pajak final ${m[3]}%`],
  [/^Time deposit broken early · (.+?): (\d+)% penalty, interest forfeited$/, (m) => `Deposito dicairkan lebih awal · ${m[1]}: penalti ${m[2]}%, bunga hangus`],
  [/^(Money market fund|Fixed income fund) redeemed · (.+?): (gain|loss)$/, (m) => `Reksadana ${m[1] === 'Money market fund' ? 'Pasar Uang' : 'Pendapatan Tetap'} dicairkan · ${m[2]}: ${m[3] === 'gain' ? 'keuntungan' : 'kerugian'}`],
  [/^PT staff & pool overhead \((\d+) units\)$/, (m) => `Gaji staf & biaya operasional PT (${m[1]} unit)`],
  [/^PT commercial all-risk insurance \((\d+) units\)$/, (m) => `Asuransi all-risk komersial PT (${m[1]} unit)`],
  [/^PPh Badan: (\d+)% of (Rp [\d.,]+) 90-day net profit$/, (m) => `PPh Badan: ${m[1]}% dari laba bersih 90 hari ${m[2]}`],
  [/^Time deposit at (.+?) matured: (Rp [\d.,]+) back plus (Rp [\d.,]+) interest after tax\.$/, (m) => `Deposito di ${m[1]} jatuh tempo: ${m[2]} kembali plus bunga ${m[3]} setelah pajak.`],
  [/^Mutual fund at (.+?) redeemed: (Rp [\d.,]+) is in your cash\.$/, (m) => `Reksadana di ${m[1]} dicairkan: ${m[2]} masuk ke kas Anda.`],
  [/^PPh Badan for the quarter: (Rp [\d.,]+)\.$/, (m) => `PPh Badan kuartal ini: ${m[1]}.`],

  // ── Market and trip events ──
  [/^Pertamina raises non-subsidised fuel prices by (\d+)% after global crude prices climb\.$/, (m) => `Pertamina menaikkan harga BBM nonsubsidi sebesar ${m[1]}% setelah harga minyak mentah dunia naik.`],
  [/^Pertamina lowers Pertamax and Dexlite prices by (\d+)% this period\.$/, (m) => `Pertamina menurunkan harga Pertamax dan Dexlite sebesar ${m[1]}% pada periode ini.`],
  [/^PLN adjusts public charging \(SPKLU\) tariffs up by (\d+)%\.$/, (m) => `PLN menaikkan tarif pengisian daya umum (SPKLU) sebesar ${m[1]}%.`],
  [/^No cash now, but it takes (\d+) hours and the customer is annoyed\. The (charge|fuel) they buy comes off your payout\.$/, (m) => `Tanpa biaya sekarang, tetapi butuh ${m[1]} jam dan pelanggan kesal. ${m[2] === 'charge' ? 'Daya' : 'BBM'} yang mereka beli dipotong dari bayaran Anda.`],
  [/^Customer keeps the car another day and pays (Rp [\d.,]+) on return \(usual rate (Rp [\d.,]+)\)\.$/, (m) => `Pelanggan memakai mobil sehari lagi dan membayar ${m[1]} saat kembali (tarif biasa ${m[2]}).`],

  // ── Activity notes ──
  [/^New VIP offer: (.+)\.$/, (m, t) => `Tawaran VIP baru: ${t(m[1])}.`],
  [/^The VIP offer "(.+)" lapsed because it wasn't accepted in time\.$/, (m, t) => `Tawaran VIP "${t(m[1])}" hangus karena tidak diterima tepat waktu.`],
  [/^The lawsuit over "(.+)" was settled automatically for (Rp [\d.,]+)\.$/, (m, t) => `Gugatan terkait "${t(m[1])}" diselesaikan otomatis senilai ${m[2]}.`],
  [/^VIP job done: (.+?)\. Paid (Rp [\d.,]+), \+(\d+) reputation\.$/, (m, t) => `Pekerjaan VIP selesai: ${t(m[1])}. Dibayar ${m[2]}, reputasi +${m[3]}.`],
  [/^VIP job failed \((.+?)\): (.+?)\. −(\d+) reputation(, and the client is suing)?\.$/, (m, t) => `Pekerjaan VIP gagal (${t(m[1])}): ${m[2]}. Reputasi −${m[3]}${m[4] ? ', dan klien menggugat' : ''}.`],
  [/^(Remote relief|Relief) mission complete: (.+?) is back\. \+(\d+) reputation\.$/, (m) => `Misi bantuan${m[1] === 'Remote relief' ? ' daerah terpencil' : ''} selesai: ${m[2]} sudah kembali. Reputasi +${m[3]}.`],
  [/^(Remote relief|Relief) mission complete: (.+?) is back\. \+(\d+) reputation\. Your CSR story went viral: \+40% demand and \+20% rates for (\d+) days, and 25% off your next annual PKB\.$/, (m) =>
    `Misi bantuan${m[1] === 'Remote relief' ? ' daerah terpencil' : ''} selesai: ${m[2]} sudah kembali. Reputasi +${m[3]}. Kisah CSR Anda viral: permintaan +40% dan tarif +20% selama ${m[4]} hari, plus diskon 25% PKB tahunan berikutnya.`],
  [/^HQ roadside unit fixed (.+?) on (.+?)\. Back at HQ in (\d+(?:\.\d+)?)h\.$/, (m, t) => `Unit jalan kantor pusat memperbaiki ${t(m[1].charAt(0).toUpperCase() + m[1].slice(1)).toLowerCase()} pada ${m[2]}. Kembali ke kantor pusat dalam ${m[3]} jam.`],
  [/^In-house mechanic took (.+?) in for service at (\d+)% condition \((.+)h\)\.$/, (m) => `Montir internal membawa ${m[1]} untuk diservis pada kondisi ${m[2]}% (${m[3]} jam).`],
  [/^(.+?): Traffic stop: expired STNK\. Fined (Rp [\d.,]+) and −(\d+) reputation\. Pay the vehicle tax\.$/, (m) => `${m[1]}: Ditilang: STNK mati. Denda ${m[2]} dan reputasi −${m[3]}. Bayar pajak kendaraan.`],
  [/^Traffic stop: expired STNK\. Fined (Rp [\d.,]+) and −(\d+) reputation\. Pay the vehicle tax\.$/, (m) => `Ditilang: STNK mati. Denda ${m[1]} dan reputasi −${m[2]}. Bayar pajak kendaraan.`],
  [/^Auto-accepted (.+?)'s extension for (.+?): \+1 day at (Rp [\d.,]+) \(usual (Rp [\d.,]+)\)\.$/, (m) => `Perpanjangan ${m[1]} untuk ${m[2]} diterima otomatis: +1 hari dengan ${m[3]} (biasanya ${m[4]}).`],
  [/^Auto-declined an extension for (.+?): offer (Rp [\d.,]+) was below the usual (Rp [\d.,]+)\.$/, (m) => `Perpanjangan untuk ${m[1]} ditolak otomatis: tawaran ${m[2]} di bawah biasanya ${m[3]}.`],
  [/^(.+?) kept its base rate at (.+?) \(already at its limit\)\.$/, (m) => `${m[1]} mempertahankan suku bunga dasar di ${m[2]} (sudah di batasnya).`],
  [/^(.+?) (raised|cut) its base rate from (.+?) to (.+?)\. New loans follow it\.$/, (m) => `${m[1]} ${m[2] === 'raised' ? 'menaikkan' : 'menurunkan'} suku bunga dasarnya dari ${m[3]} menjadi ${m[4]}. Pinjaman baru mengikutinya.`],

  // ── Fleet risks ──
  [/^Missing \/ Repo \((\d+)h\)$/, (m) => `Hilang / Penarikan (${m[1]} jam)`],
  [/^Water-hammer engine repair( \(All Risk covered 70%\))?: (.+)$/, (m) => `Perbaikan mesin water hammer${m[1] ? ' (All Risk menanggung 70%)' : ''}: ${m[2]}`],
  [/^Collision body repair( \(All Risk own-risk deductible\))?: (.+)$/, (m) => `Perbaikan bodi akibat tabrakan${m[1] ? ' (risiko sendiri All Risk)' : ''}: ${m[2]}`],
  [/^Injector and fuel pump fouled by RON 90: (.+)$/, (m) => `Injektor dan pompa BBM kotor akibat RON 90: ${m[1]}`],
  [/^All Risk annual (premium|renewal): (.+)$/, (m) => `${m[1] === 'premium' ? 'Premi tahunan' : 'Perpanjangan tahunan'} All Risk: ${m[2]}`],
  [/^Total loss insurance payout: (.+)$/, (m) => `Pembayaran asuransi kehilangan total: ${m[1]}`],
  [/^Loan settled from insurance: (.+)$/, (m) => `Pinjaman dilunasi dari asuransi: ${m[1]}`],
  [/^(?:(.+?): )?Water-hammer in the flood\. Engine repair cost you (Rp [\d.]+); the car stays (\d+)h in the workshop after the trip\.$/, (m) => `${m[1] ? `${m[1]}: ` : ''}Water hammer saat banjir. Perbaikan mesin membebani Anda ${m[2]}; mobil ${m[3]} jam di bengkel setelah perjalanan.`],
  [/^(?:(.+?): )?Fender bender: −(\d+)% condition\. Body repair cost you (Rp [\d.]+); the car goes to the workshop after the trip\.$/, (m) => `${m[1] ? `${m[1]}: ` : ''}Tabrakan ringan: kondisi −${m[2]}%. Perbaikan bodi membebani Anda ${m[3]}; mobil masuk bengkel setelah perjalanan.`],
  [/^(.+?): engine knocking on RON 90 fouled the injectors\. Repair cost (Rp [\d.]+)\.$/, (m) => `${m[1]}: mesin ngelitik karena RON 90 mengotori injektor. Biaya perbaikan ${m[2]}.`],
  [/^Rental scam: (.+?) pawned (.+?)\. No rent was paid\. The GPS tracker found it: police recovery in (\d+)h\.$/, (m) => `Penipuan sewa: ${m[1]} menggadaikan ${m[2]}. Sewa tidak dibayar. GPS menemukannya: diambil polisi dalam ${m[3]} jam.`],
  [/^Rental scam: (.+?) pawned (.+?)\. No rent was paid\. Recovery will take about (\d+) days\.$/, (m) => `Penipuan sewa: ${m[1]} menggadaikan ${m[2]}. Sewa tidak dibayar. Pencarian sekitar ${m[3]} hari.`],
  [/^Recovered: (.+) is back in the garage after the rental scam\.$/, (m) => `Ditemukan: ${m[1]} kembali ke garasi setelah penipuan sewa.`],
  [/^(Engine|Body) repair finished: (.+) is back in the garage\.$/, (m) => `Perbaikan ${m[1] === 'Engine' ? 'mesin' : 'bodi'} selesai: ${m[2]} kembali ke garasi.`],
  [/^(.+?): not enough cash to renew All Risk\. The car is back on TLO\.$/, (m) => `${m[1]}: kas tidak cukup untuk memperpanjang All Risk. Mobil kembali ke TLO.`],
  [/^(.+) was never found\. Insurance paid (Rp [\d.]+)\.$/, (m) => `${m[1]} tidak pernah ditemukan. Asuransi membayar ${m[2]}.`],

  // ── Roadside events (the phase may be stored with any capitals) ──
  [/^(.+?) has a flat tire while (.+)\.$/, (m) => `${m[1]} bannya kempes saat ${idPhase(m[2])}.`],
  [/^(.+?) is overheating while (.+)\.$/, (m) => `${m[1]} mengalami overheat saat ${idPhase(m[2])}.`],
  [/^(.+?) shows a battery system warning and loses power while (.+)\.$/, (m) => `${m[1]} memunculkan peringatan sistem baterai dan kehilangan tenaga saat ${idPhase(m[2])}.`],
  [/^(.+?) won't restart: the battery is dead\.$/, (m) => `${m[1]} tidak bisa dinyalakan: akinya soak.`],
  [/^(.+?) ran out of (fuel|charge) while (.+)\.$/, (m) => `${m[1]} kehabisan ${m[2] === 'fuel' ? 'BBM' : 'daya'} saat ${idPhase(m[3])}.`],
  [/^GPS reports gridlock on (.+)'s route\.$/, (m) => `GPS melaporkan macet total di rute ${m[1]}.`],
  [/^(.+?) asks to keep (.+?) for one more day and offers (Rp [\d.]+)\.$/, (m) => `${m[1]} ingin memperpanjang ${m[2]} satu hari lagi dan menawarkan ${m[3]}.`],
  [/^(Fuel|Battery) almost empty — it may stall before the trip ends$/, (m) => `${m[1] === 'Fuel' ? 'BBM' : 'Baterai'} hampir habis — mobil bisa mogok sebelum perjalanan selesai`],

  // ── Market effect chips ──
  [/^(Pertalite|Pertamax Green 95|Pertamax Turbo|Pertamax|Dexlite) ([+−-]\d+%)$/, (m) => `${m[1]} ${m[2]}`],
  [/^Charging ([+−-]\d+%)$/, (m) => `Pengisian daya ${m[1]}`],
  [/^Demand ([+−-]\d+%)$/, (m) => `Permintaan ${m[1]}`],
  [/^Payouts ([+−-]\d+%)$/, (m) => `Bayaran ${m[1]}`],
  [/^Road speed ([+−-]\d+%)$/, (m) => `Kecepatan jalan ${m[1]}`],
  [/^Road incidents ×([\d.,]+)$/, (m) => `Insiden jalan ×${m[1]}`],
  [/^Wear ([+−-]\d+%)$/, (m) => `Keausan ${m[1]}`],

  // ── Court, relief, relocation, admin ──
  [/^(Won|Lost) in court: (.+)$/, (m, t) => `${m[1] === 'Won' ? 'Menang' : 'Kalah'} di pengadilan: ${t(m[2])}`],
  [/^You lost the case: (.+?)\. Damages paid and −3 reputation\.$/, (m, t) => `Anda kalah dalam perkara: ${t(m[1])}. Ganti rugi dibayar dan reputasi −3.`],
  [/^(Remote relief|Relief logistics): (.+) → (.+)$/, (m) => `${m[1] === 'Remote relief' ? 'Bantuan daerah terpencil' : 'Logistik bantuan'}: ${m[2]} → ${m[3]}`],
  [/^HQ relocation to (.+?): (\d+) cars? re-plated now \((.+)\)$/, (m) => `Pindah HQ ke ${m[1]}: ${m[2]} mobil langsung ganti pelat (${m[3]})`],
  [/^HQ relocation to (.+?): old plates kept until their 5-year renewal$/, (m) => `Pindah HQ ke ${m[1]}: pelat lama dipakai sampai perpanjangan 5 tahun`],
  [/^(\d+) cars? (?:is|are) out earning\. Nothing needs you right now\.$/, (m) => `${m[1]} mobil sedang menghasilkan. Belum ada yang perlu Anda lakukan.`],
  [/^Before it sends a car, it waits (\d+)–(\d+) seconds \(at 1x speed\) and shows its pick on the booking\. Press Reject, or dispatch by hand, to take over\. Faster speeds shorten the wait\.$/, (m) => `Sebelum mengirim mobil, sistem menunggu ${m[1]}–${m[2]} detik (pada kecepatan 1x) dan menampilkan pilihannya di pesanan. Tekan Tolak, atau kirim manual, untuk mengambil alih. Kecepatan lebih tinggi mempersingkat jeda.`],
  [/^Password for "(.+)" was reset\. They are signed out everywhere\.$/, (m) => `Kata sandi "${m[1]}" telah direset. Akun tersebut keluar dari semua perangkat.`],
  [/^Account "(.+)" was deleted\.$/, (m) => `Akun "${m[1]}" telah dihapus.`],
  [/^Server error \((\d+)\)$/, (m) => `Kesalahan server (${m[1]})`],

  // ── Toasts / messages ──
  [/^Dispatched booking for (.+)\.$/, (m) => `Pesanan dikirim untuk ${m[1]}.`],
  [/^Accepted: (.+?)\. Send a car when the window opens\.$/, (m, t) => `Diterima: ${t(m[1])}. Kirim mobil saat jendela waktu dibuka.`],
  [/^You won the case: (.+?)\. Nothing to pay\.$/, (m, t) => `Anda memenangkan kasus: ${t(m[1])}. Tidak ada yang dibayar.`],
  [/^VIP car sent for (.+?)\. Keep delays under (\d+) hours\.$/, (m, t) => `Mobil VIP dikirim untuk ${t(m[1])}. Jaga keterlambatan di bawah ${m[2]} jam.`],
  [/^(.+) needs (\d+)% reputation \(yours is (\d+)%\)\.$/, (m) => `${m[1]} butuh reputasi ${m[2]}% (reputasi Anda ${m[3]}%).`],
  [/^You already have a working-capital loan from (.+)\.$/, (m) => `Anda sudah punya pinjaman modal kerja dari ${m[1]}.`],
];

/** Counts in the "next action" bar */
const COUNT_RULES: Rule[] = [
  [/^(\d+) drivers need your decision\.$/, (m) => `${m[1]} pengemudi butuh keputusan Anda.`],
  [/^(\d+) lawsuits are waiting for your decision\.$/, (m) => `${m[1]} gugatan menunggu keputusan Anda.`],
  [/^(\d+) cars have overdue vehicle tax\. Police can fine them on a trip\.$/, (m) => `${m[1]} mobil punya pajak kendaraan menunggak. Polisi bisa menilangnya saat jalan.`],
  [/^(\d+) cars are low on fuel\.$/, (m) => `${m[1]} mobil hampir kehabisan BBM.`],
  [/^(\d+) cars are badly worn and due for service\.$/, (m) => `${m[1]} mobil sangat aus dan perlu servis.`],
  [/^(\d+) customers are waiting and you have cars that fit\.$/, (m) => `${m[1]} pelanggan menunggu dan Anda punya mobil yang cocok.`],
];

/** Returns the Indonesian sentence, or null when no rule applies */
export function translateDynamic(text: string, lookup: Lookup): string | null {
  for (const [re, fn] of [...RULES, ...COUNT_RULES]) {
    const m = text.match(re);
    if (m) {
      const out = fn(m, lookup);
      if (out !== text) return out;
    }
  }
  return null;
}

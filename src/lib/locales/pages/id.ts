// NEEDS_NATIVE_REVIEW
import type { LocalizedPageBundle, LocalizedToolPageContent } from './types';
import { SITE_COUNTS } from '../../siteCounts';

interface ToolSeedId {
  seoH1: string;
  directAnswerHeading: string;
  directAnswer: string;
  steps: [string, string, string, string, string, string];
  useCases: Array<[ 'Global' | 'US' | 'UK' | 'Canada' | 'Australia', string, string ]>;
  inputs: string;
  ramLimit: string;
  privacy: string;
  canDo: [string, string, string];
  limitations: [string, string, string];
  techIntro: string;
  techDetails: Array<[string, string]>;
  troubleshooting: Array<[string, string]>;
  faqs: Array<[string, string]>;
}

function buildToolId(s: ToolSeedId): LocalizedToolPageContent {
  return {
    seoH1: s.seoH1,
    directAnswerHeading: s.directAnswerHeading,
    directAnswer: s.directAnswer,
    howToSteps: [
      { step: '1', title: s.steps[0], description: s.steps[1] },
      { step: '2', title: s.steps[2], description: s.steps[3] },
      { step: '3', title: s.steps[4], description: s.steps[5] },
    ],
    useCases: s.useCases.map(([region, title, description]) => ({ region, title, description })),
    specsSummary: {
      supportedInputs: s.inputs,
      sizeAndMemoryLimit: s.ramLimit,
      privacyGuarantee: s.privacy,
    },
    capabilities: {
      canDo: s.canDo,
      limitations: s.limitations,
    },
    technicalIntro: s.techIntro,
    technicalDetails: s.techDetails.map(([title, content]) => ({ title, content })),
    troubleshooting: s.troubleshooting.map(([mistake, fix]) => ({ mistake, fix })),
    faqs: s.faqs.map(([question, answer]) => ({ question, answer })),
  };
}

const RAM_NOTE_ID =
  'Penjaga memori 4× terpadu: hingga 150–250 MB di desktop (600–1000 MB RAM) dan 40–80 MB di ponsel (160–320 MB RAM).';
const PRIVACY_NOTE_ID =
  'Tanpa unggah: semua berkas diproses eksklusif di RAM browser dan Web Worker lokal.';

export const idPages: LocalizedPageBundle = {
  home: {
    specsBadge: 'Transparansi teknis & privasi',
    specsTitle: 'Pemrosesan lokal yang jujur — langsung di perangkat Anda',
    specsSubtitle: 'Semua tugas dijalankan di dalam browser dengan batas memori yang jelas dan tanpa server unggah.',
    specRamTitle: 'Hanya di RAM browser',
    specRamDesc: 'File dibaca melalui File API lokal dan otomatis dilepas saat Anda menutup tab.',
    specEngineTitle: 'Web Worker & WebAssembly',
    specEngineDesc: 'Mesin pdf-lib, PDF.js, qpdf-wasm, dan Tesseract.js berjalan lokal di peramban tanpa antrean cloud.',
    specFilesTitle: 'Batas sesuai kemampuan perangkat',
    specFilesDesc: 'Pemeriksaan memori 4× (hingga 150–250 MB desktop / 40–80 MB ponsel) agar tab tidak mogok.',
    specOfflineTitle: 'Siap dipakai offline',
    specOfflineDesc: 'Setelah dimuat pertama kali, PWA menyimpan alat inti dan modul OCR untuk dipakai tanpa internet.',
    aeoBadge: 'Ringkasan cepat',
    aeoHeading: 'Bagaimana PDFQuick mengedit & mengonversi PDF tanpa unggah?',
    aeoDirectAnswer:
      'PDFQuick memproses dokumen langsung di memori browser menggunakan Web Worker dan pustaka WebAssembly lokal. Anda memilih berkas, mengatur opsi, lalu mengunduh hasilnya lewat URL blob: lokal tanpa mengirim file ke server mana pun.',
    aeoWorkflowTitle: 'Alur 3 langkah',
    aeoWorkflowDesc: 'Pilih alat, tambahkan PDF atau gambar, lalu simpan hasilnya secara instan.',
    aeoOutputTitle: 'Standar internasional',
    aeoOutputDesc: 'Mendukung kertas A4, US Letter, Legal, serta fon tersemat lintas bahasa.',
    bankingOverviewDesc:
      'Rapikan rekening koran, tutup informasi sensitif dengan perataan gambar permanen, dan siapkan lembar ringkasan finansial siap cetak dalam Letter atau A4.',
    whyCards: [
      {
        title: 'Keamanan nyata untuk dokumen penting',
        desc: 'Slip gaji, laporan pajak, kontrak, dan dokumen identitas tidak pernah dikirim ke server pihak ketiga.',
      },
      {
        title: 'Respon cepat tanpa menunggu unggah',
        desc: 'Pratinjau dan ekspor berjalan seketika di perangkat Anda tanpa antre atau batas unggahan harian.',
      },
      {
        title: 'Gratis tanpa akun maupun watermark',
        desc: 'Seluruh fitur terbuka langsung tanpa pendaftaran dan tidak menambahkan logo promosi di PDF Anda.',
      },
    ],
    regionalStandardsTitle: 'Dukungan ukuran kertas resmi internasional',
    regionalStandards: [
      {
        badge: 'AS',
        title: 'US Letter (8.5 × 11 inci)',
        desc: 'Ukuran standar dokumen pajak, perbankan, dan berkas administrasi di Amerika Serikat.',
      },
      {
        badge: 'Indonesia & Global',
        title: 'ISO A4 (210 × 297 mm)',
        desc: 'Standar utama di Indonesia, Asia, dan Eropa untuk kontrak, faktur, dan surat resmi.',
      },
      {
        badge: 'Hukum',
        title: 'Legal / F4 (8.5 × 14 inci)',
        desc: 'Menjaga halaman panjang tetap utuh saat digabung, dinomori, atau diberi header.',
      },
      {
        badge: 'Multibahasa',
        title: 'Dukungan fon lengkap',
        desc: 'Menjaga teks Latin, Arab RTL, hingga aksara kompleks tetap rapi dan dapat dicari.',
      },
    ],
    limitsDesktopTitle: 'Komputer desktop & laptop',
    limitsDesktopLines: [
      'Batas yang disarankan per sesi: 150 MB hingga 250 MB tergantung RAM tersedia.',
      'Penjaga memori 4× memperkirakan kebutuhan RAM sebelum eksekusi dimulai.',
      'Mendukung antrean batch berurutan dengan tombol pembatalan instan.',
    ],
    limitsMobileTitle: 'Ponsel & tablet',
    limitsMobileLines: [
      'Batas khusus perangkat seluler: 40 MB hingga 80 MB agar tab tetap stabil.',
      'Pecah dokumen ratusan halaman menjadi beberapa bagian agar tetap ringan.',
      'Tetap dapat dipakai saat offline setelah kunjungan pertama lewat aplikasi PWA.',
    ],
    schemaName: 'PDFQuick — Alat PDF di dalam browser',
    schemaDescription:
      'Rangkaian alat privat untuk menggabung, memisah, mengompres, menandatangani, menyensor, dan mengonversi PDF lokal di browser.',
    schemaFeatures: [
      'Gabung, pisah, ekstrak, putar, dan susun ulang halaman PDF',
      'Kompres, potong margin, dan tambah nomor halaman atau header',
      'Konversi dua arah antara JPG, PNG, WebP, Markdown, dan PDF',
      'OCR lokal, tanda tangan, enkripsi AES-256, dan perbaikan qpdf-wasm',
    ],
    faqs: [
      {
        question: 'Benarkah file PDF saya tidak pernah diunggah ke server mana pun?',
        answer:
          'Benar. Seluruh pembacaan dan pemrosesan dijalankan di RAM tab browser Anda lewat JavaScript dan WebAssembly. Anda bisa mengujinya sendiri di halaman /verify atau saat Wi-Fi dimatikan.',
      },
      {
        question: 'Apakah fitur PDFQuick gratis tanpa batas harian dan watermark?',
        answer: `Ya. Semua ${SITE_COUNTS.totalTools} alat dapat langsung dipakai gratis tanpa mendaftar dan tanpa membubuhkan stempel promosi pada file hasil.`,
      },
      {
        question: 'Bagaimana jika saya memproses rekening koran atau dokumen identitas?',
        answer:
          'Selain berjalan lokal di perangkat Anda, bagian Perbankan & Keuangan menyediakan fitur sensor aman yang meratakan halaman terdampak menjadi gambar dan menghapus metadata XMP.',
      },
      {
        question: 'Bisakah alat ini dipakai di HP atau saat tidak ada sinyal internet?',
        answer:
          'Bisa. Setelah halaman dimuat satu kali, Service Worker menyimpan skrip dan modul lokal sehingga pengeditan maupun konversi tetap berjalan walau mode pesawat aktif.',
      },
      {
        question: 'Berapa ukuran file maksimal supaya browser tidak melambat atau tertutup?',
        answer:
          'Kami memasang pengaman otomatis berbasis RAM perangkat: umumnya 150–250 MB di komputer dan 40–80 MB di ponsel. Untuk dokumen lebih besar, pisahkan menjadi beberapa bagian dulu.',
      },
    ],
  },
  allTools: {
    pageTitle: `Semua Alat PDF (${SITE_COUNTS.totalTools} fitur lokal) | PDFQuick`,
    pageDescription: `Jelajahi ${SITE_COUNTS.coreTools} alat PDF inti dan ${SITE_COUNTS.financialWorkflows} alur keuangan PDFQuick langsung di browser tanpa unggah file.`,
    seoH1: `Semua Alat PDF — ${SITE_COUNTS.totalTools} utilitas di browser`,
    badge: 'Katalog lengkap · Tanpa unggah',
    heroTitle: `${SITE_COUNTS.totalTools} alat PDF khusus di dalam browser Anda`,
    heroSubtitle: 'Kelola, kompres, konversi, tanda tangani, dan amankan dokumen PDF secara privat.',
    aeoTitle: 'Ringkasan katalog alat',
    aeoSubtitle: 'Panduan singkat memilih alat yang sesuai kebutuhan Anda.',
    aeoCards: [
      {
        title: 'Pengelolaan struktur dengan teks tetap utuh',
        body: 'Gabung, Pisah, Ekstrak, Putar, Potong, dan Penomoran menyalin objek PDF asli sehingga huruf dan tautan tetap tajam.',
      },
      {
        title: 'Konversi & alat privasi terisolasi',
        body: 'Konversi gambar/Markdown, OCR, perbaikan XRef, dan penyensoran berjalan aman di dalam Web Worker lokal.',
      },
    ],
    convertersHeading: 'Halaman konverter format & gambar khusus',
    convertersSubtitle: 'Halaman khusus yang telah disetel untuk JPG, PNG, WebP, dan ekspor gambar.',
    openConverterBtn: 'Buka konverter',
    matrixTitle: 'Tabel perbandingan cepat semua alat',
    matrixSubtitle: 'Ringkasan format input, privasi pemrosesan, dan dukungan offline per fitur.',
    matrixHeaders: {
      tool: 'Alat',
      purpose: 'Fungsi utama',
      input: 'Input didukung',
      privacy: 'Privasi',
      offline: 'Offline',
    },
    matrixOfflineYes: 'Ya (PWA)',
    matrixRows: {
      'merge-pdf': { purpose: 'Gabungkan beberapa PDF berurutan', input: '2+ file PDF', privacy: '100% di browser' },
      'split-pdf': { purpose: 'Pisah menurut rentang atau blok', input: '1 PDF atau batch', privacy: '100% di browser' },
      'extract-pdf-pages': { purpose: 'Ekstrak halaman pilihan ke PDF/ZIP', input: '1 file PDF', privacy: '100% di browser' },
      'crop-pdf': { purpose: 'Pangkas margin tanpa ubah teks', input: '1 file PDF', privacy: '100% di browser' },
      'header-footer-pdf': { purpose: 'Tambah header & footer dinamis', input: '1 file PDF', privacy: '100% di browser' },
      'fill-pdf-form': { purpose: 'Isi formulir AcroForm interaktif', input: 'PDF berformulir', privacy: '100% di browser' },
      'compare-pdfs': { purpose: 'Bandingkan teks & piksel 2 PDF', input: '2 file PDF', privacy: '100% di browser' },
      'repair-pdf': { purpose: 'Perbaiki tabel XRef yang rusak', input: '1 PDF (qpdf-wasm)', privacy: '100% di browser' },
      'markdown-to-pdf': { purpose: 'Ubah Teks/HTML/Markdown ke PDF', input: 'Teks, MD, HTML', privacy: '100% di browser' },
      'edit-pdf': { purpose: 'Tambah lapisan teks, bentuk & coretan', input: '1 file PDF', privacy: '100% di browser' },
    },
    financialWorkflowsSubtitle: 'Alur khusus untuk rekening koran dan dokumen keuangan pribadi.',
    bankingGuidesBannerTitle: 'Panduan lengkap rekening koran & privasi perbankan',
    bankingGuidesBannerDesc:
      'Pelajari cara menyiapkan dokumen bank, menutup nomor rekening secara aman, dan mencetak sesuai ukuran standar.',
    bankingGuidesBannerCta: 'Buka panduan bank',
  },
  privacyPolicy: {
    seoTitle: 'Kebijakan Privasi – Pemrosesan Lokal Tanpa Unggah | PDFQuick',
    seoDescription:
      'Pelajari bagaimana PDFQuick menjaga dokumen tetap di memori browser, menyimpan preferensi ringan, dan menghormati persetujuan Anda.',
    seoH1: 'Kebijakan Privasi',
    badge: 'Arsitektur mengutamakan privasi',
    effectiveDate: 'Berlaku sejak: {date} · Penjelasan transparan tentang privasi & persetujuan',
    summaryHeading: 'Ringkasan komitmen privasi kami',
    summaryBody:
      'PDFQuick dirancang agar dokumen sensitif tetap berada di perangkat Anda dan tidak pernah dikirim ke server mana pun.',
    sections: [
      {
        heading: '1. Tanpa unggahan maupun penyimpanan file PDF',
        paragraphs: [
          'Saat Anda memilih PDF atau gambar, data dibaca lewat API bawaan browser (FileReader dan Web Worker) hanya di RAM sementara perangkat Anda.',
        ],
        bullets: [
          'Tidak ada server penerima berkas ataupun basis data dokumen pengguna.',
          'Saat tab ditutup atau antrean dibersihkan, data sementara di memori langsung dibuang.',
        ],
      },
      {
        heading: '2. Preferensi antarmuka tersimpan lokal',
        paragraphs: [
          'Penyimpanan lokal browser hanya dipakai untuk tema gelap/terang, opsi unduh otomatis, dan pilihan persetujuan iklan bila aktif.',
        ],
      },
      {
        heading: '3. Iklan dibatasi hanya pada halaman informasi',
        paragraphs: [
          'Walaupun iklan diaktifkan, halaman alat PDF serta halaman /verify selalu memblokir pemuatan skrip iklan atau CMP agar sesi kerja Anda tetap bersih.',
        ],
      },
      {
        heading: '4. Cache offline aplikasi (PWA)',
        paragraphs: [
          'Service Worker hanya menyimpan aset aplikasi statis (kode, fon, dan kamus OCR) di perangkat Anda agar dapat berjalan saat offline.',
        ],
      },
      {
        heading: '5. Kewaspadaan di perangkat bersama',
        paragraphs: [
          'Situs web tidak dapat mengendalikan ekstensi pihak ketiga yang terpasang di browser Anda atau folder unduhan di komputer umum. Gunakan mode penyamaran dan bersihkan hasil unduhan saat memakai perangkat publik.',
        ],
      },
    ],
    consentHeading: 'Pengaturan persetujuan (Consent Mode v2)',
    consentBody: 'Anda dapat memeriksa atau mengubah status persetujuan lokal kapan saja di bawah ini.',
    consentUpdatedPrefix: 'Status saat ini:',
    consentAcceptBtn: 'Iklan non-personal (hanya halaman konten)',
    consentEssentialBtn: 'Tolak semua (privasi maksimal)',
    contactHeading: 'Kontak privasi',
    contactBody: 'Untuk pertanyaan teknis terkait privasi, hubungi kami di:',
    contactEmail: 'privacy@pdfquick.app',
  },
  privacyArchitecture: {
    seoTitle: 'Cara Kami Melindungi Privasi Anda: Arsitektur Lokal | PDFQuick',
    seoDescription:
      'Penjelasan jujur dan dapat diuji mengenai hal yang berjalan di browser Anda, isolasi iklan, dan data yang tidak pernah kami kumpulkan.',
    seoH1: 'Cara Kami Melindungi Privasi Anda di PDFQuick',
    badge: 'Transparansi teknis · Tanpa klaim berlebihan',
    heroSubtitle:
      'Sebagai ganti slogan kosong, halaman ini merinci apa yang diproses di perangkat Anda, status iklan bila aktif, dan mengapa kami tidak pernah menyimpan dokumen Anda.',
    heroDisclaimer:
      'Catatan penting: meski PDFQuick tidak mengirim dokumen ke luar perangkat, keamanan lingkungan lokal tetap dipengaruhi ekstensi browser dan kebiasaan menjaga folder unduhan Anda.',
    pillarsHeading: 'Tiga pilar yang dapat diuji langsung',
    pillars: [
      {
        badge: 'Pilar 1 · Eksekusi di RAM',
        title: 'Mesin PDF & WebAssembly lokal di perangkat',
        body: 'Pustaka pdf-lib, PDF.js, qpdf-wasm, dan Tesseract.js berjalan di RAM serta Web Worker lokal. Tidak ada tombol yang mengirim dokumen ke server.',
        note: 'File keluaran diunduh melalui tautan blob: lokal dari memori.',
      },
      {
        badge: 'Pilar 2 · Isolasi ketat',
        title: 'Ruang kerja alat bebas skrip iklan',
        body: 'Semua halaman alat PDF dan /verify secara tegas menahan pemuatan skrip iklan atau CMP pihak ketiga.',
        note: 'Jika iklan diaktifkan, penayangan hanya berlaku di halaman konten informasi setelah persetujuan.',
      },
      {
        badge: 'Pilar 3 · Tanpa akun',
        title: 'Tanpa database maupun pelacakan berkas',
        body: 'Tidak ada login pengguna, panel admin penyimpan berkas, maupun riwayat dokumen di server.',
      },
    ],
    adsEnabledStatement:
      'Iklan saat ini aktif hanya pada halaman konten informasi setelah persetujuan; seluruh alat PDF dan /verify tetap terisolasi penuh.',
    adsDisabledStatement:
      'Iklan saat ini nonaktif; apabila diaktifkan nanti, iklan hanya akan tampil di halaman konten informasi dan tidak pernah di halaman alat PDF atau /verify.',
    notCollectedTitle: 'Yang tidak pernah kami kumpulkan atau kirim',
    notCollectedItems: [
      'Isi teks, gambar, tanda tangan, atau metadata XMP dari file PDF Anda',
      'Nama berkas, kata sandi PDF, maupun data pribadi di dalam formulir',
      'Akun pengguna, alamat email, atau basis data riwayat pemakaian',
      'Salinan tersembunyi setelah Anda menutup tab browser',
    ],
    verifyCtaTitle: 'Uji sendiri secara langsung',
    verifyCtaBody:
      'Buka halaman verifikasi jaringan kami, jatuhkan file contoh, atau putus Wi-Fi Anda untuk memastikan 0 permintaan eksternal saat memproses PDF.',
    verifyCtaBtn: 'Buka halaman verifikasi (/verify)',
    githubBtn: 'Lihat repositori di GitHub',
    faqsHeading: 'Pertanyaan umum seputar arsitektur privasi',
    faqs: [
      {
        question: 'Bagaimana saya memastikan situs tidak mengunggah PDF secara diam-diam?',
        answer:
          'Buka DevTools browser (F12 → tab Network) atau pakai halaman /verify sambil memproses dokumen: Anda akan melihat angka 0 pada permintaan jaringan eksternal.',
      },
      {
        question: 'Apakah skrip iklan ikut dimuat saat saya mengedit atau menyensor PDF?',
        answer:
          'Tidak. Seluruh halaman alat PDF menonaktifkan suntikan skrip iklan maupun pelacakan iklan secara total.',
      },
      {
        question: 'Mengapa PDFQuick tidak menuliskan klaim absolut seperti "aman 100% di semua kondisi"?',
        answer:
          'Karena situs web tidak dapat mengontrol ekstensi browser pihak ketiga yang terpasang di komputer Anda atau file yang tertinggal di folder Unduhan komputer umum.',
      },
      {
        question: 'Data apa saja yang disimpan di localStorage browser?',
        answer:
          'Hanya pengaturan ringan seperti mode terang/gelap, toggle unduh otomatis, dan preferensi persetujuan jika diperlukan — tidak pernah menyimpan nama atau isi file.',
      },
      {
        question: 'Apakah pengeditan tetap berjalan jika koneksi internet diputus?',
        answer:
          'Ya. Setelah aset situs tersimpan di cache Service Worker pada kunjungan awal, semua alat utama tetap bekerja penuh secara offline.',
      },
    ],
  },
  verifyPrivacy: {
    seoTitle: 'Verifikasi Bebas Unggah Langsung – Monitor Jaringan Lokal | PDFQuick',
    seoDescription:
      'Buktikan secara langsung bahwa tab browser dan Web Worker PDFQuick memproses PDF secara lokal tanpa koneksi unggahan eksternal.',
    seoH1: 'Verifikasi langsung: nol unggahan ke server',
    badge: 'Penguji aktivitas jaringan waktu nyata',
    heroSubtitle:
      'Pantau semua panggilan jaringan dari tab utama dan Web Worker saat file PDF diproses di memori perangkat.',
    runAuditBtn: 'Jalankan uji lokal',
    resetBtn: 'Reset penghitung',
    monitorTitle: 'Pemantau jaringan Tab & Web Worker',
    monitorSubtitle: 'Memantau fetch, XMLHttpRequest, sendBeacon, dan PerformanceObserver.',
    counterLabel: 'Permintaan eksternal saat memproses',
    engineLabel: 'Mesin pemrosesan',
    engineLocal: 'Web Worker lokal (hanya RAM)',
    blockedLabel: 'Pengiriman berkas',
    readyLabel: 'Pemantau siap',
    dropTitle: 'Jatuhkan PDF asli Anda atau jalankan file uji dari RAM',
    dropSubtitle: 'Anda juga dapat mengaktifkan mode pesawat untuk membuktikan eksekusi offline.',
    dropSampleBtn: 'Uji dengan PDF dibuat di RAM',
    dropOrChoose: 'atau pilih file PDF dari perangkat',
    runningLabel: 'Menjalankan audit di Web Worker...',
    resultSuccessTitle: 'Audit selesai: 0 permintaan eksternal selama pemrosesan',
    resultSuccessBody: 'Seluruh proses terjadi eksklusif di dalam memori browser Anda.',
    resultWarningTitle: 'Terdeteksi aktivitas jaringan selama proses',
    resultWarningBody: 'Periksa daftar permintaan di bawah (ekstensi browser kadang memicu trafik sendiri).',
    telemetryHeading: 'Log aktivitas jaringan pada tab ini',
    telemetryEmpty: 'Belum ada permintaan jaringan yang tercatat selama pengujian.',
    tableHeaders: {
      type: 'Sumber',
      endpoint: 'URL / Tujuan',
      size: 'Ukuran',
      status: 'Status',
    },
    devtoolsHeading: 'Cara memeriksa langsung lewat DevTools browser',
    devtoolsSteps: [
      {
        title: '1. Buka tab Network di DevTools',
        desc: 'Tekan F12 (atau Ctrl+Shift+I) dan pilih panel Network yang juga merekam aktivitas Web Worker.',
      },
      {
        title: '2. Bersihkan log & aktifkan Offline bila perlu',
        desc: 'Kosongkan daftar lalu centang opsi Offline setelah halaman termuat untuk simulasi tanpa jaringan.',
      },
      {
        title: '3. Jalankan alat PDF apa saja',
        desc: 'Lakukan penggabungan, pemisahan, atau tanda tangan dan pastikan tidak ada unggahan POST keluar.',
      },
    ],
    archLinkLabel: 'Baca cara kami melindungi privasi Anda',
    policyLinkLabel: 'Lihat Kebijakan Privasi',
    faqsHeading: 'Tanya jawab verifikasi langsung',
    faqs: [
      {
        question: 'Apakah monitor ini juga mengawasi proses di dalam Web Worker?',
        answer:
          'Ya. Setiap Web Worker membungkus panggilan jaringan internalnya dan melaporkannya secara langsung ke penghitung halaman ini.',
      },
      {
        question: 'Mengapa alamat blob: dan data: tidak dihitung sebagai unggahan?',
        answer:
          'Alamat blob: dan data: adalah objek memori lokal browser yang dipakai hanya untuk pratinjau dan menyimpan file hasil ke disk Anda.',
      },
      {
        question: 'Bagaimana jika terlihat panggilan dari ekstensi Chrome/Edge saya?',
        answer:
          'Beberapa ekstensi mengirim permintaan sendiri. Coba jalankan pengujian di jendela penyamaran tanpa ekstensi agar hasilnya murni dari situs.',
      },
      {
        question: 'Apakah pengujian berjalan jika Wi-Fi dimatikan total?',
        answer:
          'Ya, selama halaman aplikasi telah terbuka sekali sebelumnya agar aset PWA dan WebAssembly tersimpan di cache.',
      },
      {
        question: 'Apakah PDF yang saya jatuhkan untuk diuji disimpan di suatu tempat?',
        answer:
          'Tidak. Dokumen hanya diproses di RAM sementara untuk menambah stempel verifikasi lokal dan hilang saat tab ditutup.',
      },
    ],
  },
  landingConverters: {
    'jpg-to-pdf': {
      helperText:
        'Jatuhkan foto JPG atau JPEG dari kamera maupun pemindai. Atur urutan gambar, pilih A4, US Letter, atau ukuran asli, lalu buat PDF offline.',
      sampleLabel: 'Muat 2 foto JPG contoh',
    },
    'png-to-pdf': {
      helperText:
        'Tambahkan tangkapan layar PNG tajam atau grafik transparan. Area transparan dipadukan bersih ke kertas putih sebelum diekspor menjadi PDF.',
      sampleLabel: 'Muat 2 tangkapan layar PNG contoh',
    },
    'image-to-pdf': {
      helperText:
        'Ubah satu gambar JPG, PNG, atau WebP (KTP, struk, catatan) atau banyak foto menjadi file PDF rapi ukuran A4, Letter, atau ukuran asli.',
      sampleLabel: 'Muat gambar contoh JPG + PNG',
    },
    'pdf-to-jpg': {
      helperText:
        'Format JPG dipilih otomatis agar ringan. Pilih satu atau lebih PDF, atur skala (1.5×–3.0×), lalu unduh gambar satuan atau ZIP.',
      sampleLabel: 'Muat 2 PDF contoh untuk JPG',
    },
    'pdf-to-png': {
      helperText:
        'PNG tanpa rugi dan kualitas tinggi (2.0×) sudah aktif agar teks kecil, denah, serta tabel keuangan tetap sangat jelas.',
      sampleLabel: 'Muat 2 PDF contoh untuk PNG',
    },
  },
  toolPages: {
    'merge-pdf': buildToolId({
      seoH1: 'Gabung PDF gratis online — Satukan file langsung di browser',
      directAnswerHeading: 'Bagaimana cara menggabungkan beberapa file PDF tanpa mengunggah ke server?',
      directAnswer:
        'Tambahkan dua atau lebih PDF ke alat Gabung PDF PDFQuick, atur urutan kartu dengan tombol panah atau seret, lalu klik «Gabungkan PDF Sekarang». Browser menyalin halaman secara lokal lewat pdf-lib sambil mempertahankan teks dan ukuran A4 atau Letter.',
      steps: [
        'Pilih atau jatuhkan beberapa PDF',
        'Masukkan 2 atau lebih file PDF bebas kata sandi langsung ke memori browser perangkat Anda.',
        'Susun urutan & cek total halaman',
        'Periksa pratinjau halaman pertama, urutkan A–Z atau balik urutan sambil melihat rentang halaman akhir.',
        'Gabungkan & unduh seketika',
        'Proses berjalan di Web Worker lokal dan menghasilkan satu PDF bersih siap simpan.',
      ],
      useCases: [
        ['Global', 'Paket kontrak dan faktur bulanan', 'Gabungkan kontrak, lampiran, dan kuitansi menjadi satu berkas PDF yang rapi.'],
        ['US', 'Berkas pengajuan ukuran US Letter', 'Kumpulkan rekening koran dan bukti pajak tanpa mengirim data ke cloud.'],
        ['UK', 'Arsip dokumen ukuran ISO A4', 'Susun bukti alamat, identitas, dan surat pengantar menjadi satu berkas cetak A4.'],
        ['Canada', 'Dokumen visa & pendaftaran studi', 'Gabungkan paspor, terjemahan resmi, dan formulir sesuai urutan syarat portal.'],
      ],
      inputs: '2 atau lebih file PDF tanpa enkripsi (PDF 1.3 hingga 2.0).',
      ramLimit: RAM_NOTE_ID,
      privacy: PRIVACY_NOTE_ID,
      canDo: [
        'Menggabungkan banyak PDF dengan teks yang tetap bisa disalin, tautan utuh, dan fon terjaga',
        'Mengubah urutan lewat seret-lepas, tombol panah, urutkan A–Z, dan balik urutan',
        'Menggabungkan ukuran halaman campuran (potret, lanskap, A4, Letter) dalam satu dokumen',
      ],
      limitations: [
        'PDF terkunci sandi harus dibuka dulu lewat alat Buka Kunci PDF lokal',
        'Kapasitas maksimal bergantung pada sisa RAM perangkat yang dipakai',
        'Menggabungkan file utuh; untuk menyaring halaman tertentu pakai Ekstrak atau Hapus Halaman',
      ],
      techIntro: 'PDFQuick menyalin struktur halaman asli ke dokumen baru langsung di RAM:',
      techDetails: [
        ['Salinan tanpa kompresi ulang', 'pdf-lib memindahkan objek vektor dan fon tanpa menurunkan ketajaman gambar.'],
        ['Dijalankan di Web Worker', 'Antarmuka browser tetap lancar saat menyatukan puluhan dokumen sekaligus.'],
        ['Fon Unicode terjaga', 'Teks multibahasa termasuk karakter khusus tetap dapat diseleksi dan dicari.'],
      ],
      troubleshooting: [
        ['File ditolak karena meminta kata sandi', 'Buka sandi berkasnya dulu melalui alat Buka Kunci PDF lalu masukkan salinannya di sini.'],
        ['Lebar halaman berbeda antar berkas', 'Ukuran asli tiap PDF dipertahankan; pilih "Fit to page" saat mencetak jika ingin seragam.'],
        ['Ponsel terasa lambat untuk file di atas 100 MB', 'Gabungkan bertahap dalam kelompok 40–60 MB agar aman di memori ponsel.'],
      ],
      faqs: [
        ['Apakah kualitas teks atau gambar menurun saat PDF digabungkan?', 'Tidak. Halaman disalin langsung secara struktural sehingga ketajaman teks vektor dan gambar tetap sama persis dengan aslinya.'],
        ['Bisakah saya mengubah urutan setelah file dipilih?', 'Bisa. Gunakan tombol panah naik/turun, seret kartu, atau klik Urutkan A-Z dan Balik Urutan kapan saja sebelum menekan tombol gabung.'],
        ['Apakah PDF ukuran A4 bisa digabung dengan US Letter?', 'Bisa. Kedua ukuran dapat digabung dalam satu file tanpa memotong halaman mana pun.'],
        ['Apakah ada batas jumlah file atau watermark?', 'Tidak ada batasan harian maupun watermark; hanya menyesuaikan kapasitas pengaman memori perangkat Anda.'],
        ['Apakah kontrak atau dokumen saya dikirim ke server?', 'Tidak pernah. Pembacaan dan penyusunan PDF berlangsung sepenuhnya di memori sementara tab browser.'],
      ],
    }),
    'split-pdf': buildToolId({
      seoH1: 'Pisah PDF gratis online — Ekstrak rentang halaman atau ZIP di browser',
      directAnswerHeading: 'Bagaimana cara memisahkan halaman tertentu dari file PDF secara lokal?',
      directAnswer:
        'Buka alat Pisah PDF, pilih file Anda, lalu tentukan mode: ekstrak rentang halaman (seperti «1-3, 5» atau klik thumbnail), bagi per blok halaman tetap, atau simpan setiap halaman menjadi PDF terpisah di dalam ZIP secara lokal.',
      steps: [
        'Muat satu atau beberapa PDF',
        'Pilih satu berkas untuk seleksi visual halaman atau banyak berkas untuk dipecah dalam batch ZIP.',
        'Pilih mode pemisahan',
        'Klik thumbnail halaman, ketik rentang angka, atau atur jumlah halaman per pecahan.',
        'Unduh PDF atau ZIP hasil',
        'Web Worker memisahkan halaman dengan cepat tanpa mengurangi ketajaman teks.',
      ],
      useCases: [
        ['Global', 'Mengambil halaman bertanda tangan', 'Pisahkan hanya lembar persetujuan dari perjanjian tebal sebelum dikirim kembali.'],
        ['US', 'Memecah bundel scan per 2 halaman', 'Pisahkan dokumen pindaian gabungan menjadi berkas per dokumen secara otomatis.'],
        ['UK', 'Menyimpan tiap lembar A4 ke ZIP', 'Ubah seluruh halaman laporan menjadi file PDF mandiri yang terkemas dalam satu ZIP.'],
        ['Australia', 'Memperkecil ukuran untuk portal unggah', 'Pecah file raksasa agar tiap bagian memenuhi batas maksimal ukuran lampiran.'],
      ],
      inputs: 'Satu atau lebih PDF bebas sandi pembuka.',
      ramLimit: RAM_NOTE_ID,
      privacy: PRIVACY_NOTE_ID,
      canDo: [
        'Memilih halaman langsung dengan mengklik pratinjau thumbnail',
        'Mendukung mode rentang khusus, bagi rata tiap N halaman, atau 1 halaman per file',
        'Mengemas banyak file pecahan ke dalam satu arsip ZIP rapi secara otomatis',
      ],
      limitations: [
        'Mode rentang manual berjalan per 1 berkas (gunakan mode Blok atau Semua ke ZIP untuk antrean batch)',
        'File terenkripsi harus dibuka dulu kata sandinya',
        'Untuk menukar urutan halaman, gunakan alat Urutkan Halaman PDF',
      ],
      techIntro: 'Proses pemisahan membangun berkas PDF baru berisi referensi halaman pilihan saja:',
      techDetails: [
        ['Penyalinan sumber daya selektif', 'Hanya menyertakan fon dan gambar milik halaman yang dipilih agar ukuran tetap ringan.'],
        ['Pratinjau PDF.js interaktif', 'Memudahkan verifikasi nomor halaman lewat gambar kecil sebelum diekspor.'],
        ['Pengemasan ZIP di RAM', 'Mencegah puluhan pop-up unduhan dengan menyatukannya ke satu berkas ZIP.'],
      ],
      troubleshooting: [
        ['Muncul pesan rentang halaman di luar batas', 'Cek total jumlah halaman di ringkasan file dan masukkan angka antara 1 sampai jumlah total tersebut.'],
        ['Browser memblokir beberapa unduhan beruntun', 'Pada mode Blok dan Semua Halaman, PDFQuick otomatis membuat 1 arsip ZIP.'],
        ['Halaman terlihat miring di pratinjau', 'Luruskan dulu atau sesudah dipisah lewat alat Putar PDF.'],
      ],
      faqs: [
        ['Bisakah saya memilih halaman secara visual tanpa menghafal nomornya?', 'Ya. Saat 1 PDF dibuka, thumbnail bernomor muncul dan bisa diklik langsung atau memakai tombol cepat Paruh Awal / Halaman Ganjil.'],
        ['Apa bedanya mode Bagi Blok dengan Semua ke ZIP?', 'Mode Bagi Blok mengelompokkan tiap sekian halaman (misal 2 halaman per PDF), sedangkan Semua ke ZIP menjadikan setiap 1 halaman file tersendiri.'],
        ['Apakah teks pada PDF hasil pisah masih bisa di-copy?', 'Ya. Pemisahan menyalin objek halaman asli tanpa merender ulang menjadi gambar.'],
        ['Dapatkah saya memisahkan banyak file PDF sekaligus?', 'Ya. Masukkan beberapa PDF ke antrean lalu pilih mode Bagi Blok atau Semua ke ZIP.'],
        ['Apakah aman memisahkan dokumen pribadi atau rekening di sini?', 'Sangat aman karena seluruh file tetap berada di memori lokal perangkat Anda tanpa pengiriman server.'],
      ],
    }),
    'compress-pdf': buildToolId({
      seoH1: 'Kompres PDF gratis online — Kecilkan ukuran file di browser',
      directAnswerHeading: 'Bagaimana cara mengecilkan ukuran PDF secara lokal tanpa cloud?',
      directAnswer:
        'Masukkan satu atau beberapa berkas ke Kompres PDF, pilih tingkat Tanpa Rugi, Seimbang, atau Kompresi Maksimal, lalu jalankan proses. PDFQuick mengoptimalkan struktur dan gambar langsung di memori perangkat serta menampilkan persentase penghematan.',
      steps: [
        'Unggah satu atau banyak PDF',
        'Pilih dokumen berat atau daftar batch sesuai kapasitas memori browser Anda.',
        'Tentukan tingkat kompresi',
        'Pilih Tanpa Rugi untuk menjaga teks vektor atau Seimbang/Maksimal untuk scan penuh gambar.',
        'Tinjau penghematan & unduh',
        'Lihat perbandingan ukuran awal dan akhir lalu unduh PDF atau arsip ZIP.',
      ],
      useCases: [
        ['Global', 'Lampiran email lebih ringan', 'Perkecil katalog dan proposal agar cepat terkirim lewat email maupun pesan instan.'],
        ['US', 'Memenuhi batas portal lamaran & pajak', 'Turunkan berat scan dari puluhan MB ke batas ketat portal 2 MB atau 5 MB.'],
        ['UK', 'Hemat ruang arsip digital', 'Kecilkan arsip faktur tahunan sambil mempertahankan angka dan tanda tangan tetap jelas.'],
        ['Canada', 'Kompresi batch tanpa kebocoran data', 'Kecilkan puluhan dokumen sekaligus secara berurutan di tab Anda sendiri.'],
      ],
      inputs: '1 atau lebih dokumen PDF tanpa enkripsi.',
      ramLimit: RAM_NOTE_ID,
      privacy: PRIVACY_NOTE_ID,
      canDo: [
        'Tiga pilihan jelas: Tanpa Rugi (struktur), Seimbang, dan Kompresi Maksimal',
        'Perlindungan ukuran: bila hasil tidak lebih kecil, sistem memberi tahu dan mengembalikan berkas asli',
        'Mendukung antrean banyak file lengkap dengan pembatalan dan ekspor ZIP',
      ],
      limitations: [
        'PDF teks murni yang sudah ramping umumnya tidak banyak berkurang lagi',
        'Mode Seimbang dan Maksimal merender halaman bergambar berat agar ukurannya turun signifikan',
        'PDF bersandi perlu dibuka kuncinya terlebih dahulu',
      ],
      techIntro: 'Kompresi menggabungkan penataan ulang objek PDF dengan penyusutan piksel terkontrol:',
      techDetails: [
        ['Optimasi struktur tanpa rugi', 'Menghapus objek tak terpakai sambil membiarkan teks vektor tetap tajam.'],
        ['Penyesuaian skala pada mode kuat', 'Mengecilkan resolusi gambar berlebihan sambil menjaga kontras agar nyaman dibaca.'],
        ['Pengecekan ukuran otomatis', 'Membandingkan hasil akhir dengan ukuran asli agar file tidak justru membengkak.'],
      ],
      troubleshooting: [
        ['Ukuran file hampir tidak berkurang', 'Biasanya dokumen berisi teks saja yang sudah sangat padat; coba mode Seimbang bila di dalamnya ada foto besar.'],
        ['Saya butuh teks tetap bisa diseleksi setelah dikompres', 'Gunakan mode «Optimasi tanpa penurunan kualitas» agar lapisan teks tidak berubah menjadi gambar.'],
        ['HP melambat saat memproses banyak file besar', 'Jalankan 3 hingga 5 PDF besar per giliran agar RAM ponsel tidak terbebani.'],
      ],
      faqs: [
        ['Apa perbedaan mode Tanpa Rugi dan Seimbang?', 'Tanpa Rugi merapikan struktur data tanpa menyentuh teks atau ketajaman gambar; Seimbang mengecilkan gambar besar supaya ukuran file jauh lebih hemat.'],
        ['Bagaimana jika PDF saya ternyata sudah optimal dan tidak mengecil?', 'PDFQuick akan memberi pemberitahuan jujur dan mempertahankan file asli Anda agar kualitas tidak terbuang percuma.'],
        ['Bisakah saya mengompres banyak PDF sekaligus?', 'Bisa. Tambahkan beberapa file ke daftar antrean dan unduh seluruh hasilnya sekaligus dalam satu ZIP.'],
        ['Apakah PDF hasil kompresi kuat bisa dibuat bisa dicari kembali?', 'Ya. Anda dapat menjalankan PDF hasil kompresi melalui alat OCR PDF lokal kami untuk menambahkan lapisan teks.'],
        ['Apakah dokumen sensitif dikirim ke server saat dikompres?', 'Tidak. Semua proses berlangsung di dalam memori browser Anda tanpa koneksi unggah.'],
      ],
    }),
    'images-to-pdf': buildToolId({
      seoH1: 'Gambar ke PDF gratis — Ubah JPG, PNG & WebP di dalam browser',
      directAnswerHeading: 'Bagaimana cara menyatukan foto JPG, PNG, atau WebP ke satu PDF?',
      directAnswer:
        'Masukkan gambar JPG, PNG, atau WebP ke alat Gambar ke PDF, atur urutan halaman, pilih ukuran kertas A4, US Letter, atau Sesuai Gambar, lalu klik «Ubah Gambar ke PDF». Semua penyusunan berjalan di RAM lokal tanpa mengirim gambar keluar perangkat.',
      steps: [
        'Tambahkan gambar JPG, PNG, atau WebP',
        'Pilih satu atau banyak foto; tipe berkas diverifikasi langsung dari tanda tangan binernya.',
        'Atur kertas, orientasi, dan margin',
        'Pilih ISO A4, US Letter, atau dimensi asli foto beserta pilihan orientasi dan margin.',
        'Simpan PDF Anda',
        'Ubah nama file sesuai keinginan dan unduh hasilnya secara instan tanpa watermark.',
      ],
      useCases: [
        ['Global', 'Laporan kuitansi & bukti bayar', 'Satukan foto struk belanja atau perjalanan ke dalam satu dokumen PDF yang rapi.'],
        ['US', 'Lampiran format US Letter', 'Paskan foto kartu identitas atau berkas administrasi ke kertas 8.5 × 11 inci.'],
        ['UK', 'Catatan papan tulis di kertas A4', 'Bingkai foto materi belajar ke lembar A4 dengan margin nyaman untuk dicetak.'],
        ['Australia', 'Dokumentasi foto tanpa potong tepi', 'Pakai mode Sesuai Gambar tanpa margin agar setiap piksel foto tampil utuh.'],
      ],
      inputs: 'Gambar JPG, JPEG, PNG, dan WebP (satuan maupun banyak).',
      ramLimit: RAM_NOTE_ID,
      privacy: PRIVACY_NOTE_ID,
      canDo: [
        'Menyematkan stream JPEG standar langsung tanpa proses kompresi ulang berlebih',
        'Meratakan latar transparan PNG dan mengonversi gambar WebP modern ke atas kertas putih bersih',
        'Mengatur nama output, ukuran kertas, orientasi otomatis, serta ukuran margin',
      ],
      limitations: [
        'Tidak langsung mengenali teks tulisan pada foto (jalankan OCR PDF sesudahnya jika perlu)',
        'Foto HEIC dari kamera iPhone perlu diekspor ke JPG terlebih dahulu',
        'Jumlah gambar simultan mengikuti batas aman RAM browser pada perangkat Anda',
      ],
      techIntro: 'Menjembatani gambar web modern dengan ukuran halaman PDF standar:',
      techDetails: [
        ['Pass-through DCT untuk JPG', 'Foto JPEG RGB standar disematkan langsung menjaga kejernihan asli kamera.'],
        ['Dekode WebP & transparansi PNG', 'Menerjemahkan WebP dan saluran alfa agar tampil bersih di semua pembaca PDF.'],
        ['Pembacaan rotasi EXIF otomatis', 'Menghormati posisi tegak/mendatar bawaan kamera saat mengatur skala di halaman.'],
      ],
      troubleshooting: [
        ['File HEIC dari iPhone tidak diterima', 'Ekspor atau bagikan foto sebagai JPEG di galeri iOS sebelum memasukkannya di sini.'],
        ['Muncul ruang kosong di atas/bawah foto lebar', 'Ubah Ukuran Halaman ke «Sesuai gambar» dan Margin ke «Tanpa margin».'],
        ['Ukuran PDF hasil foto kamera terasa terlalu besar', 'Setelah diunduh, perkecil ukurannya memakai alat Kompres PDF mode Seimbang.'],
      ],
      faqs: [
        ['Apakah ketajaman foto menurun ketika dijadikan PDF?', 'Untuk foto JPEG RGB standar, tidak: data gambar asli langsung dibungkus ke dalam PDF tanpa kompresi ulang ganda.'],
        ['Apakah mendukung gambar .webp dari situs web?', 'Ya. Karena kebanyakan pembaca PDF belum mendukung WebP langsung, alat ini mendekodenya di browser menjadi PDF yang kompatibel di semua perangkat.'],
        ['Mengapa gambar PNG transparan aman dari latar hitam?', 'Semua area transparan otomatis digabungkan di atas latar kertas putih bersih sebelum dibuat menjadi halaman PDF.'],
        ['Margin apa yang pas jika file akan dicetak?', 'Pilih «Kecil (0.25 inci)» atau «Besar (0.50 inci)» dengan kertas A4/Letter agar tepi foto tidak terpotong printer.'],
        ['Apakah foto kartu identitas atau berkas pribadi saya diunggah?', 'Tidak. Pembacaan gambar hingga pembuatan PDF terjadi sepenuhnya di memori browser perangkat Anda.'],
      ],
    }),
    'pdf-to-images': buildToolId({
      seoH1: 'PDF ke Gambar gratis — Ekspor halaman ke PNG atau JPG di browser',
      directAnswerHeading: 'Bagaimana cara mengubah halaman PDF menjadi gambar PNG atau JPG lokal?',
      directAnswer:
        'Buka PDF ke Gambar, masukkan satu atau beberapa PDF, tentukan format PNG bebas kompresi atau JPG ringan berikut skalanya (1.5×, 2.0×, atau 3.0×), lalu unduh gambar per halaman atau seluruhnya dalam ZIP langsung dari perangkat Anda.',
      steps: [
        'Muat satu atau beberapa PDF',
        'Pilih dokumen tanpa kata sandi untuk diproses tunggal atau berurutan dalam antrean.',
        'Atur format & resolusi gambar',
        'Pilih PNG untuk ketajaman teks tinggi atau JPG untuk ukuran ringan, serta semua/rentang halaman.',
        'Unduh gambar satuan atau ZIP',
        'Ambil halaman pilihan dari galeri hasil atau unduh seluruhnya dalam satu arsip ZIP.',
      ],
      useCases: [
        ['Global', 'Materi slide & cuplikan presentasi', 'Ambil halaman sampul atau grafik laporan sebagai gambar siap pasang di presentasi maupun web.'],
        ['US', 'Formulir web yang hanya menerima JPG/PNG', 'Konversi dokumen izin atau bukti PDF menjadi file gambar dalam hitungan detik.'],
        ['UK', 'Pemeriksaan detail beresolusi tinggi (3.0×)', 'Ekspor halaman PNG tajam untuk memeriksa angka kecil dan garis rancangan teknis.'],
        ['Canada', 'Ekspor massal folder gambar ke ZIP', 'Proses beberapa buku panduan PDF beruntun dengan folder bernomor rapi di satu ZIP.'],
      ],
      inputs: 'Satu atau banyak berkas PDF bebas enkripsi.',
      ramLimit: RAM_NOTE_ID,
      privacy: PRIVACY_NOTE_ID,
      canDo: [
        'Memilih antara PNG tanpa rugi (tajam untuk huruf) atau JPG kualitas 90% yang ringkas',
        'Tiga pilihan skala: 1.5× (~110 DPI), 2.0× (~150 DPI), dan 3.0× (~220 DPI)',
        'Mengekspor rentang tertentu (misal «1, 4-6») atau seluruh batch menjadi arsip ZIP',
      ],
      limitations: [
        'Merender seluruh tampilan halaman menjadi gambar, bukan mengekstrak foto mentah di dalamnya',
        'Gambar PNG resolusi tinggi berukuran lebih besar daripada PDF teks asli',
        'Pada ponsel, bagi PDF di atas 100 halaman menjadi rentang kecil jika memilih skala 3.0×',
      ],
      techIntro: 'PDF.js merender tiap halaman pada kanvas terpisah sebelum langsung membersihkan memori:',
      techDetails: [
        ['Eksekusi di Web Worker', 'Menjaga halaman tetap ringan dan responsif saat merender dokumen panjang.'],
        ['Pembersihan kanvas seketika', 'Buffer piksel dilepas setelah tiap halaman selesai diekspor demi menjaga RAM tetap aman.'],
        ['Penamaan urut bernomor', 'Ekspor bernama page-01, page-02 supaya urutan tetap rapi di galeri foto Anda.'],
      ],
      troubleshooting: [
        ['Angka kecil di JPG tampak agak buram', 'Naikkan skala ke 2.0×/3.0× atau pilih format PNG untuk ketajaman huruf tanpa rugi.'],
        ['HP melambat saat merender 100 halaman di 3.0×', 'Ubah ke mode «Rentang tertentu» dan ekspor bertahap tiap 15 halaman.'],
        ['Browser meminta konfirmasi tiap gambar', 'Klik tombol «Unduh semua (ZIP)» di bagian atas hasil agar terunduh sekaligus dalam satu berkas.'],
      ],
      faqs: [
        ['Kapan lebih baik memilih PNG dan kapan memilih JPG?', 'Pilih PNG untuk halaman berisi banyak teks kecil, tabel, dan grafik teknis karena tidak mengurangi detail; pilih JPG jika butuh ukuran file kecil untuk cepat dibagikan.'],
        ['Seberapa tajam hasil skala 3.0×?', 'Skala 3.0× setara sekitar 220 DPI pada ukuran kertas standar, sangat jelas bahkan untuk catatan kaki berukuran kecil.'],
        ['Bisakah saya hanya mengubah halaman pertama menjadi gambar?', 'Bisa. Pilih «Rentang tertentu» lalu ketik «1» untuk mengekspor halaman sampulnya saja.'],
        ['Mengapa gambar PNG bisa lebih besar dibanding PDF aslinya?', 'PDF menyimpan teks secara matematis dalam ukuran kecil, sedangkan PNG menyimpan seluruh piksel halaman tanpa pengurangan detail.'],
        ['Apakah isi PDF saya dikirim ke server saat diubah ke gambar?', 'Tidak. Semua proses perenderan terjadi di dalam Web Worker lokal browser Anda sendiri.'],
      ],
    }),
    'jpg-to-pdf': buildToolId({
      seoH1: 'JPG ke PDF gratis online — Gabungkan foto JPEG di browser',
      directAnswerHeading: 'Bagaimana cara menggabungkan foto JPG menjadi satu PDF secara lokal?',
      directAnswer:
        'Tambahkan satu atau beberapa berkas .jpg atau .jpeg di alat JPG ke PDF, atur urutan dengan panah, pilih kertas US Letter, A4, atau Sesuai Gambar, lalu klik «Ubah Gambar ke PDF». Data JPEG disematkan langsung di memori browser tanpa unggahan server.',
      steps: [
        'Masukkan file JPG atau JPEG',
        'Pilih foto kamera ponsel atau hasil scan; tipe file dicek dari header biner JPEG secara lokal.',
        'Urutkan halaman & pilih ukuran kertas',
        'Susun urutan foto lalu tentukan ISO A4, US Letter, atau dimensi asli dengan pilihan margin.',
        'Unduh file PDF siap pakai',
        'Simpan dokumen PDF hasil penggabungan secara instan langsung ke perangkat Anda.',
      ],
      useCases: [
        ['US', 'Kumpulan kuitansi ukuran US Letter', 'Kumpulkan foto struk perjalanan menjadi dokumen standar 8.5 × 11 inci untuk laporan biaya.'],
        ['UK', 'Bukti alamat & dokumen A4', 'Satukan foto tagihan serta dokumen identitas pada kertas A4 rapi sebelum dikirim via email.'],
        ['Canada', 'Album foto inspeksi berurutan', 'Susun foto pemeriksaan halaman demi halaman secara kronologis dalam satu berkas PDF.'],
        ['Australia', 'Arsip nota kertas termal', 'Amankan foto nota belanja sebelum tintanya memudar ke dalam satu berkas PDF tahunan.'],
      ],
      inputs: '1 atau lebih file .jpg / .jpeg yang lolos pemeriksaan header JPEG (0xFF 0xD8 0xFF).',
      ramLimit: RAM_NOTE_ID,
      privacy: PRIVACY_NOTE_ID,
      canDo: [
        'Menggabungkan foto JPG hingga kapasitas aman RAM 4× menjadi satu PDF berurutan',
        'Menjaga data JPEG RGB standar langsung tanpa kompresi ulang yang menurunkan detail',
        'Menyesuaikan halaman potret dan lanskap secara otomatis di kertas A4 maupun Letter',
      ],
      limitations: [
        'Halaman ini khusus menerima JPG/JPEG (pakai PNG ke PDF atau Gambar ke PDF untuk PNG/WebP)',
        'Hasilnya berupa halaman gambar (gunakan OCR PDF setelahnya bila butuh teks dapat dicari)',
        'Foto HEIC dari iPhone harus disimpan sebagai JPG dulu sebelum dipilih di sini',
      ],
      techIntro: 'Menyematkan stream DCT kamera digital langsung ke dalam struktur PDF:',
      techDetails: [
        ['Injeksi DCT langsung', 'JPEG standar dimasukkan ke pdf-lib apa adanya guna menjaga kualitas foto asli.'],
        ['Koreksi orientasi EXIF', 'Mematuhi rotasi foto bawaan kamera sebelum menggambar batas halaman akhir.'],
        ['Pemusatan proporsional', 'Mengatur foto tetap utuh di dalam margin tanpa memotong tepian penting.'],
      ],
      troubleshooting: [
        ['Foto HEIC iPhone ditolak saat diunggah', 'Ubah atau ekspor gambar sebagai JPG terlebih dahulu lewat menu berbagi iOS.'],
        ['Ada celah putih besar pada foto melebar di kertas A4', 'Ganti ukuran halaman ke «Sesuai gambar» dan margin ke «Tanpa margin».'],
        ['Ukuran file melebihi batas unggahan portal', 'Setelah selesai, kecilkan file hasilnya menggunakan alat Kompres PDF.'],
      ],
      faqs: [
        ['Apakah alat ini mengompres ulang foto JPG saya dua kali?', 'Tidak untuk JPEG RGB standar: kami menanamkan aliran JPEG asli langsung ke wadah PDF agar ketajamannya tidak turun.'],
        ['Mengapa halaman /jpg-to-pdf ini menolak file .png atau .heic?', 'Halaman ini memeriksa format JPG secara ketat agar tidak terjadi salah pilih format. Untuk PNG atau campuran format, gunakan PNG ke PDF atau Gambar ke PDF.'],
        ['Bagaimana cara menghilangkan bingkai putih di sekitar foto?', 'Atur Ukuran Halaman ke «Sesuai gambar (Dimensi asli)» dan Margin ke «Tanpa margin» supaya ukuran halaman persis mengikuti foto.'],
        ['Bisakah teks di dalam foto struk JPG dibuat bisa dicari nanti?', 'Bisa. Setelah mengunduh PDF hasilnya, buka berkas tersebut di alat OCR PDF lokal kami untuk menambahkan lapisan teks.'],
        ['Apakah foto pribadi saya dikirim ke mana pun saat proses berlangsung?', 'Tidak sama sekali. Validasi foto, pratinjau, hingga penyusunan PDF berjalan sepenuhnya di memori tab browser Anda.'],
      ],
    }),
    'png-to-pdf': buildToolId({
      seoH1: 'PNG ke PDF gratis online — Tangkapan layar tajam tanpa buram',
      directAnswerHeading: 'Bagaimana cara mengubah gambar PNG transparan menjadi PDF yang tajam?',
      directAnswer:
        'Masukkan satu atau lebih file .png ke PNG ke PDF, pilih Sesuai Gambar untuk tangkapan layar lebar atau A4/Letter untuk cetak, lalu klik «Ubah Gambar ke PDF». Piksel tanpa rugi dan transparansi disatukan rapi di atas kertas putih secara lokal.',
      steps: [
        'Jatuhkan file PNG Anda',
        'Tambahkan tangkapan layar, diagram teknis, atau tanda tangan transparan yang diverifikasi lokal.',
        'Pilih ukuran kertas & orientasi',
        'Biarkan orientasi Otomatis atau atur A4 / US Letter sesuai kebutuhan layar maupun cetak.',
        'Ekspor PDF bebas buram',
        'Huruf kecil, kode QR, dan garis tabel tetap tajam tanpa bintik kompresi JPEG.',
      ],
      useCases: [
        ['Global', 'Tangkapan antarmuka & laporan bug', 'Satukan screenshot aplikasi dalam satu PDF rapi tanpa huruf terlihat pecah atau buram.'],
        ['US', 'Bukti layar transaksi (Letter)', 'Simpan tangkapan konfirmasi pembayaran dan tabel akuntansi di kertas US Letter bersih.'],
        ['UK', 'Gambar denah & skema CAD (A4)', 'Pertahankan ketebalan garis halus dan angka ukur pada halaman A4 siap cetak.'],
        ['Canada', 'Materi presentasi berlatar transparan', 'Tempelkan diagram transparan di atas kertas putih solid agar terbaca jelas di semua pembaca PDF.'],
      ],
      inputs: '1 atau lebih file .png tervalidasi header standar PNG.',
      ramLimit: RAM_NOTE_ID,
      privacy: PRIVACY_NOTE_ID,
      canDo: [
        'Mempertahankan tepian huruf kecil, QR code, dan diagram garis tetap tajam sempurna',
        'Mengolah latar belakang PNG transparan secara bersih tanpa muncul kotak hitam',
        'Mencampur screenshot HP yang tinggi dan layar desktop yang lebar dalam satu file',
      ],
      limitations: [
        'Halaman ini khusus memproses format PNG (pakai JPG ke PDF atau Gambar ke PDF untuk format lain)',
        'Karena tanpa rugi, foto penuh berformat PNG menghasilkan PDF lebih besar dibanding JPG',
        'Untuk file APNG animasi, hanya bingkai gambar statis pertama yang disertakan',
      ],
      techIntro: 'Menangani kompresi deflate dan saluran transparansi alfa khas tangkapan layar PNG:',
      techDetails: [
        ['Tanpa artefak blok JPEG', 'Menghindari efek kabur di sekitar teks berukuran kecil 10–12px.'],
        ['Perataan saluran alfa', 'Menggabungkan pinggiran semi-transparan di atas warna kertas putih solid secara konsisten.'],
        ['Skala HiDPI / Retina akurat', 'Menerjemahkan piksel berdensitas tinggi ke satuan poin PDF agar tetap tajam saat diperbesar.'],
      ],
      troubleshooting: [
        ['Logo transparan berubah hitam di aplikasi lain', 'Alat ini merender transparansi di atas latar putih bersih sehingga aman di setiap PDF viewer.'],
        ['Screenshot lebar tampak kekecilan di kertas A4 tegak', 'Biarkan Orientasi di Otomatis atau pilih Sesuai Gambar untuk memanfaatkan lebar penuh.'],
        ['Puluhan tangkapan layar menghasilkan PDF besar', 'Jalankan hasilnya di alat Kompres PDF (mode Seimbang) jika portal membatasi ukuran lampiran.'],
      ],
      faqs: [
        ['Mengapa lebih baik memakai PNG ke PDF untuk screenshot dibanding JPG?', 'PNG tidak memakai kompresi yang membuang detail, sehingga teks UI, angka tabel, dan garis grafik tetap tajam tanpa bayangan buram di sekitar huruf.'],
        ['Bagaimana PNG transparan ditangani saat menjadi PDF?', 'Area transparan dan semi-transparan diratakan rapi ke kanvas halaman putih sehingga tanda tangan atau logo tidak tampil berlatar hitam.'],
        ['Bisakah screenshot ponsel yang memanjang digabung dengan screenshot laptop?', 'Ya. Selama Orientasi dibiarkan Otomatis, setiap halaman menyesuaikan bentuk tegak atau mendatar dari masing-masing gambar.'],
        ['Mengapa ukuran PDF dari PNG lebih besar ketimbang dari JPG?', 'Karena PNG menyimpan seluruh nilai piksel secara utuh tanpa pemangkasan warna; jika ingin ukuran lebih ringkas, kompres PDF hasilnya sesudahnya.'],
        ['Apakah screenshot pekerjaan rahasia saya diunggah ke server?', 'Tidak. Pemrosesan warna, perataan transparansi, dan pembuatan PDF berjalan seluruhnya di RAM tab browser Anda.'],
      ],
    }),
    'image-to-pdf': buildToolId({
      seoH1: 'Gambar ke PDF gratis — Ubah foto JPG, PNG, atau WebP apa saja',
      directAnswerHeading: 'Bagaimana cara cepat mengubah satu foto atau gambar WebP ke PDF?',
      directAnswer:
        'Buka Gambar ke PDF dari PDFQuick, pilih file JPG, PNG, atau WebP Anda (bisa satu maupun beberapa), tentukan bingkai A4, US Letter, atau Sesuai Gambar, lalu klik «Ubah Gambar ke PDF». Semua proses berjalan di RAM lokal tanpa unggahan.',
      steps: [
        'Pilih foto atau gambar WebP Anda',
        'Cocok untuk foto KTP, paspor, catatan kertas, maupun gambar .webp unduhan browser.',
        'Pilih bingkai kertas atau pas penuh',
        'Pakai US Letter / A4 bila ingin dicetak atau Sesuai Gambar untuk tampilan digital tanpa tepi putih.',
        'Atur nama file & unduh',
        'Simpan berkas .pdf universal yang langsung diterima situs resmi dan aplikasi pembaca.',
      ],
      useCases: [
        ['Global', 'Unggah KTP, paspor & lembar tanda tangan', 'Banyak situs menolak WebP maupun foto mentah dan meminta PDF; ubah foto Anda dalam hitungan detik.'],
        ['US', 'Konversi faktur WebP ke US Letter', 'Ubah gambar .webp modern menjadi lampiran PDF yang terbaca sempurna di semua sistem.'],
        ['UK', 'Foto papan tulis & catatan tulis tangan (A4)', 'Bingkai foto pelajaran di atas kertas A4 teratur dengan margin cetak yang bersih.'],
        ['Australia', 'Pemindaian sertifikat dan lisensi', 'Bungkus foto sertifikat memakai mode Sesuai Gambar tanpa memotong stempel di pinggir.'],
      ],
      inputs: 'Foto JPG, JPEG, PNG, dan WebP (1 atau beberapa gambar berurutan).',
      ramLimit: RAM_NOTE_ID,
      privacy: PRIVACY_NOTE_ID,
      canDo: [
        'Menerima gambar WebP modern di samping JPG dan PNG biasa hanya dengan satu klik',
        'Membingkai foto satuan ke ukuran A4 atau Letter lengkap dengan pilihan margin',
        'Mengubah nama file PDF keluaran sebelum mengunduh ke folder perangkat',
      ],
      limitations: [
        'Tidak meluruskan sudut foto yang miring secara otomatis (potong dulu bila diperlukan)',
        'Menghasilkan PDF berbasis gambar, bukan teks yang langsung bisa disunting tanpa OCR PDF',
        'File RAW kamera atau HEIC perlu diekspor lebih dulu menjadi JPG, PNG, atau WebP',
      ],
      techIntro: 'Menghubungkan codec gambar web masa kini seperti WebP ke standar PDF 1.7:',
      techDetails: [
        ['Jembatan dekode WebP', 'Merender piksel WebP lewat Canvas lokal sehingga tampil mulus di pembaca PDF lama sekalipun.'],
        ['Presisi ukuran poin PDF', 'Menghitung posisi tengah tepat pada kertas A4 (595×842 pt) maupun Letter (612×792 pt).'],
        ['Pembacaan hanya-baca', 'Berkas foto asli Anda di perangkat tidak pernah diubah atau ditimpa.'],
      ],
      troubleshooting: [
        ['Situs web menolak upload file .webp', 'Konversikan di sini ke PDF standar agar diterima oleh semua portal pemerintahan maupun perbankan.'],
        ['Stempel atau tanda tangan terlalu mepet ke tepi cetak', 'Biarkan margin pada posisi Kecil (0.25 inci) supaya printer tidak memotong bagian luar.'],
        ['Foto tampak miring menyamping setelah jadi PDF', 'Buka hasil unduhannya di alat Putar PDF untuk langsung memutarnya 90°.'],
      ],
      faqs: [
        ['Apa bedanya halaman Gambar ke PDF dan Konversi Gambar?', 'Keduanya memakai mesin lokal yang sama untuk JPG, PNG, dan WebP. Halaman ini difokuskan untuk cepat membungkus satu foto ID atau file WebP (tetap mendukung banyak gambar).'],
        ['Apakah saya bisa mengubah gambar .webp menjadi PDF standar di sini?', 'Ya. Karena pembaca PDF standar tidak membaca stream WebP mentah, browser Anda mendekodenya dulu lalu menuliskan PDF yang kompatibel di mana saja.'],
        ['Mana yang sebaiknya dipilih: A4, US Letter, atau Sesuai Gambar?', 'Pilih A4 atau US Letter jika berkas akan dicetak di kertas kantor; pilih Sesuai Gambar jika ingin halaman digital tanpa bingkai putih.'],
        ['Bisakah saya mengganti nama file PDF sebelum menyimpannya?', 'Ya. Isi kolom «Nama file hasil» tepat di atas tombol konversi untuk memberi nama berkas sesuai kebutuhan.'],
        ['Apakah aman mengubah foto kartu identitas atau paspor di sini?', 'Aman. Gambar tidak pernah keluar dari ponsel atau komputer Anda karena pemrosesan terjadi sepenuhnya di RAM browser sementara.'],
      ],
    }),
    'pdf-to-jpg': buildToolId({
      seoH1: 'PDF ke JPG gratis online — Simpan halaman PDF menjadi JPEG ringan',
      directAnswerHeading: 'Bagaimana cara mengonversi halaman PDF menjadi foto JPG tanpa mengunggah file?',
      directAnswer:
        'Buka PDF ke JPG (sudah disetel ke format JPEG ringkas), masukkan PDF tanpa sandi, pilih skala 1.5×, 2.0×, atau 3.0× beserta seluruh atau sebagian halaman, lalu unduh gambar JPG per halaman atau dalam satu arsip ZIP secara lokal.',
      steps: [
        'Muat satu atau beberapa PDF',
        'Pilih dokumen tanpa kata sandi dari komputer atau ponsel untuk konversi tunggal maupun batch.',
        'Pastikan skala & rentang JPG',
        'Format JPEG sudah aktif; gunakan 1.5× untuk berbagi cepat atau 2.0×–3.0× untuk huruf kecil.',
        'Unduh JPG satuan atau ZIP',
        'Simpan halaman pilihan dari kisi pratinjau atau unduh seluruhnya dalam satu arsip ZIP.',
      ],
      useCases: [
        ['Global', 'Slide presentasi & thumbnail web', 'Ubah sampul brosur atau halaman laporan menjadi .jpg ringan yang cepat dibuka di situs dan presentasi.'],
        ['US', 'Portal yang membatasi lampiran hanya JPG', 'Konversi tanda terima atau dokumen PDF ke gambar JPEG dalam beberapa detik saja.'],
        ['UK', 'Lampiran email ringan dari ponsel', 'Buat snapshot JPEG 1.5× dengan ukuran sekitar sepertiga file PNG agar cepat terkirim di jaringan seluler.'],
        ['Canada', 'Konversi banyak PDF menjadi folder ZIP', 'Antrekan beberapa dokumen PDF beruntun dan dapatkan folder JPG bernomor di satu ZIP.'],
      ],
      inputs: 'Satu atau beberapa dokumen .pdf bebas enkripsi.',
      ramLimit: RAM_NOTE_ID,
      privacy: PRIVACY_NOTE_ID,
      canDo: [
        'Kualitas JPEG 90% terpasang bawaan untuk menyeimbangkan ukuran kecil dan kejelasan teks',
        'Ekspor file .jpg terpisah atau seluruh halaman dalam arsip ZIP Deflate',
        'Merender hanya halaman pilihan (misalnya «1, 4-6») tanpa membuang waktu di halaman lain',
      ],
      limitations: [
        'Merender tampilan utuh halaman sebagai gambar, bukan mengekstrak aset foto terpisah di dalamnya',
        'JPEG bersifat lossy (pilih PDF ke PNG jika membutuhkan ketajaman garis tipis atau huruf sangat kecil)',
        'PDF ber-password harus dibuka lebih dulu lewat alat Buka Kunci PDF',
      ],
      techIntro: 'Setiap halaman dilukis di atas latar putih solid sebelum disandikan menjadi JPEG:',
      techDetails: [
        ['Latar kertas putih solid', 'Mengisi putih (#FFFFFF) sebelum menggambar karena JPEG tidak mendukung latar transparan.'],
        ['Pilihan skala resolusi', '1.5× (~110 DPI) ideal untuk berbagi ringan, sementara 2.0× dan 3.0× memperjelas huruf kecil.'],
        ['Pengosongan kanvas per halaman', 'Mengatur ulang ukuran kanvas segera setelah tiap gambar jadi agar penggunaan RAM tetap rendah.'],
      ],
      troubleshooting: [
        ['Angka tabel kecil terlihat sedikit buram di JPG', 'Naikkan skala ke 2.0× atau 3.0×, atau pindah ke PDF ke PNG untuk ketajaman tanpa rugi.'],
        ['Ponsel kewalahan merender 150 halaman di 3.0×', 'Ubah ke Rentang Tertentu lalu konversi per 15–20 halaman agar memori tetap lega.'],
        ['Browser memunculkan banyak dialog simpan', 'Klik «Unduh semua (ZIP)» di atas hasil untuk langsung menyimpan semua JPG sekaligus.'],
      ],
      faqs: [
        ['Kualitas JPEG dan skala mana yang paling pas dipakai?', 'PDFQuick mengekspor JPG pada kualitas 90%. Pilih 1.5× (~110 DPI) agar ukuran file ringan untuk chat atau web, dan gunakan 2.0×–3.0× jika ada teks berukuran kecil.'],
        ['Bisakah saya mengubah halaman sampulnya saja menjadi gambar JPG?', 'Bisa. Pilih mode «Rentang tertentu», ketik «1», maka hanya halaman pertama yang diekspor ke JPG.'],
        ['Mengapa latar belakang JPG selalu berwarna putih, bukan transparan?', 'Format JPG tidak memiliki saluran transparansi; memberi alas kertas putih bersih memastikan tulisan hitam tetap jelas di semua aplikasi.'],
        ['Apa bedanya dengan alat PDF ke PNG?', 'JPG ukurannya jauh lebih ramping untuk foto, slide, dan email; sedangkan PNG tidak mengurangi detail dan lebih unggul untuk tabel angka rapat maupun gambar teknik.'],
        ['Apakah PDF rahasia saya diunggah ke server gambar selama proses?', 'Tidak. Semua proses perenderan terjadi di dalam Web Worker terisolasi dan kanvas HTML5 pada perangkat Anda saja.'],
      ],
    }),
    'pdf-to-png': buildToolId({
      seoH1: 'PDF ke PNG gratis online — Gambar jernih tanpa kompresi merusak',
      directAnswerHeading: 'Bagaimana cara mengekspor gambar PNG beresolusi tinggi dari file PDF?',
      directAnswer:
        'Buka PDF ke PNG (sudah diatur ke PNG tanpa rugi dan skala 2.0× ~150 DPI), jatuhkan file PDF tanpa sandi, naikkan ke 3.0× jika perlu atau pilih rentang halaman, lalu unduh berkas .png bersih atau dalam ZIP langsung di browser.',
      steps: [
        'Masukkan file PDF bebas sandi',
        'Tambahkan kontrak, gambar kerja, spreadsheet, atau modul ke jendela browser Anda.',
        'Atur skala DPI (1.5×–3.0×)',
        'PNG tanpa rugi dengan Kualitas Tinggi 2.0× aktif otomatis; pilih 3.0× untuk detail teknis halus.',
        'Simpan PNG satuan atau ZIP',
        'Unduh halaman jernih langsung dari galeri hasil atau sekaligus dalam satu arsip ZIP.',
      ],
      useCases: [
        ['Global', 'Gambar teknik CAD & wireframe', 'Menjaga garis vektor tipis dan angka dimensi tetap tajam tanpa bayangan kompresi.'],
        ['US', 'Tabel keuangan & lampiran pajak rapat', 'Mengekspor kolom angka dengan detail tajam agar digit kecil tetap terbaca jelas.'],
        ['UK', 'Pemeriksaan tata letak cetak', 'Membuat gambar bukti 3.0× untuk meninjau tipografi maupun akurasi detail desain.'],
        ['Australia', 'Slide dokumentasi kontras tinggi', 'Menghasilkan gambar halaman jernih untuk tampilan layar beresolusi tinggi atau wiki tim.'],
      ],
      inputs: 'Satu atau banyak dokumen .pdf bebas kata sandi.',
      ramLimit: RAM_NOTE_ID,
      privacy: PRIVACY_NOTE_ID,
      canDo: [
        'Format PNG tanpa rugi dan skala 2.0× (~150 DPI) aktif otomatis demi ketajaman huruf',
        'Dapat dinaikkan ke 3.0× Ultra Tajam (~220 DPI) dengan penajaman glif sub-piksel',
        'Ekspor rentang halaman pilihan serta pengemasan ZIP Deflate otomatis',
      ],
      limitations: [
        'File PNG jauh lebih besar dalam KB/MB dibanding JPG, terutama pada dokumen hasil scan',
        'Merender halaman di atas kertas putih solid, bukan ekspor transparan',
        'Dokumen puluhan halaman pada 3.0× di ponsel sebaiknya diproses per rentang halaman',
      ],
      techIntro: 'Ekstraksi tanpa rugi menjaga batas warna tajam dari jalur vektor dan huruf PDF:',
      techDetails: [
        ['Nol artefak kompresi warna', 'Kompresi PNG Deflate mereproduksi setiap piksel persis tanpa mengaburkan tinta berwarna.'],
        ['Hinting font sub-piksel', 'PDF.js merapikan tepian huruf TrueType dan CFF sebelum menulis gambar PNG.'],
        ['Pemrosesan berurutan aman RAM', 'Merender dan membuang buffer halaman satu per satu sehingga batch besar berjalan stabil.'],
      ],
      troubleshooting: [
        ['Arsip PNG terasa jauh lebih besar daripada PDF asli', 'Teks vektor dalam PDF berukuran sangat kecil, sedangkan PNG menyimpan seluruh piksel; pakai PDF ke JPG atau skala 1.5× jika butuh ukuran ringan.'],
        ['Proses 3.0× melambat pada file 60 halaman di ponsel', 'Gunakan opsi Rentang Tertentu (misalnya «1-10») atau turun ke 2.0× agar RAM ponsel tetap nyaman.'],
        ['Ingin hasil PNG dengan latar belakang transparan', 'Halaman PDF digambar di atas alas putih standar agar teks terang atau hitam tetap terbaca konsisten.'],
      ],
      faqs: [
        ['Mengapa huruf dan garis pada PNG lebih tajam daripada JPG?', 'PNG menggunakan kompresi tanpa rugi sehingga batas warna di sekitar huruf dan garis tipis tetap tegas, sedangkan JPG mengompresi gambar per blok 8×8 piksel yang sedikit memburamkan tepian.'],
        ['Berapa skala DPI tertinggi di alat PDF ke PNG?', 'Tersedia tiga pilihan: 1.5× (~110 DPI), 2.0× bawaan (~150 DPI), dan 3.0× Ultra Tajam (~220 DPI untuk ukuran kertas standar).'],
        ['Kenapa file gambar PNG bisa lebih besar daripada file PDF-nya?', 'PDF menyimpan teks dalam bentuk instruksi matematis yang ringkas, sementara gambar PNG merekam seluruh kisi piksel halaman secara utuh.'],
        ['Bagaimana cara menyimpan dua grafik saja dari laporan 40 halaman ke PNG?', 'Ubah pilihan halaman menjadi «Rentang tertentu», masukkan nomor halaman yang dimau (misal «8, 22»), maka hanya dua halaman itu yang dikonversi.'],
        ['Apakah berkas PDF saya dikirim ke cloud saat diekspor ke PNG?', 'Tidak. Semua proses perenderan berlangsung di dalam Web Worker dan memori perangkat Anda sendiri.'],
      ],
    }),
  },
};

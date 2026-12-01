import { Language, PRDInput, PRDTemplate } from '../types/prd';

export function getHarrisdevSelfPreset(language: Language): PRDInput {
  if (language === 'en') {
    return {
      productName: 'HARRISDEV PRD GENERATOR',
      productCategory: 'AI Web Application / SaaS Productivity',
      productDescription:
        'An AI-powered SaaS web application that transforms simple product ideas into comprehensive, structured, developer-ready 25-section Product Requirements Documents (PRDs) with interactive editing, version history, push notifications, dark/light mode, and PDF/DOCX/Markdown export.',
      targetAudience:
        'Product managers, software architects, startup founders, full-stack engineers, and UI/UX designers building web, mobile, or enterprise software.',
      businessProblem:
        'Writing complete, consistent, developer-ready PRDs manually takes days and often misses critical engineering specifications such as database schemas, REST API specs, non-functional metrics, security requirements, and edge cases.',
      productObjectives:
        'Reduce PRD drafting time from days to minutes while maintaining 25 structured engineering sections, automated gap/assumption detection, autosaved drafts, and client-ready PDF/DOCX/Markdown exports.',
      coreFeatures:
        'Dashboard with quick-create & generation history, 13-field dynamic PRD input form with AI Auto-Fill, 3-stage 25-section Gemini AI generator, interactive Markdown/Split/Preview PRD editor with section regeneration & version history, 12 AI engineering tools & AI Architect chat, 12 industry PRD templates, Dark Navy & Light Mode toggle, browser Push Notification system + toast alerts, and Markdown/PDF/DOCX export with cover page & table of contents.',
      platforms: ['Web', 'SaaS', 'API'],
      preferredTechStack: 'React 19, TypeScript, Tailwind CSS v4, Express, Node.js, Google GenAI SDK (gemini-4-hydrogen), jsPDF, docx',
      businessModel: 'Freemium SaaS with Pro & Team workspace tiers',
      projectComplexity: 'Enterprise / Complex',
      developmentBudget: '$15,000 - $35,000',
      additionalRequirements:
        'Server-side only Gemini API key protection, localStorage draft persistence without storing secrets, bilingual Bahasa Indonesia & English interface, mobile-first responsive layout, WCAG AA contrast.',
    };
  }

  return {
    productName: 'HARRISDEV PRD GENERATOR',
    productCategory: 'AI Web Application / SaaS Produktivitas',
    productDescription:
      'Aplikasi web SaaS bertenaga Google Gemini AI yang mengubah ide produk sederhana menjadi Product Requirements Document (PRD) terstruktur 25 bagian siap-develop, lengkap dengan editor interaktif, riwayat versi, dark mode, sistem notifikasi push pengguna, serta ekspor PDF, Word (.docx), dan Markdown (.md).',
    targetAudience:
      'Product Manager, Software Architect, Founder Startup, Full-Stack Developer, dan UI/UX Designer yang membangun produk Web, Mobile, SaaS, maupun Enterprise.',
    businessProblem:
      'Menyusun PRD yang lengkap dan siap digunakan tim developer secara manual memakan waktu berhari-hari dan sering melewatkan detail teknis penting seperti skema database, spesifikasi API, kebutuhan non-fungsional terukur, keamanan, serta skenario edge-case.',
    productObjectives:
      'Memangkas waktu penyusunan PRD dari hitungan hari menjadi hitungan menit dengan standar 25 bagian teknis lengkap, deteksi otomatis celah informasi & asumsi, autosave di browser, dan ekspor dokumen profesional siap presentasi.',
    coreFeatures:
      'Dasbor analitik & Quick Create PRD, formulir PRD dinamis 13 kolom dengan Isi Formulir Otomatis AI, mesin generasi Gemini AI 3 tahap (25 bagian), Editor PRD interaktif (Edit/Split/Pratinjau, regenerasi per bagian, pencarian dokumen, riwayat versi), 12 alat AI & Asisten Arsitek AI, 12 templat industri, Dark Navy Mode & Light Mode, sistem Notifikasi Push browser & toast, serta ekspor Markdown (.md), PDF (.pdf), dan Word (.docx) dengan cover & daftar isi.',
    platforms: ['Web', 'SaaS', 'API'],
    preferredTechStack: 'React 19, TypeScript, Tailwind CSS v4, Express, Node.js, Google GenAI SDK (gemini-4-hydrogen), jsPDF, docx',
    businessModel: 'Freemium SaaS dengan paket langganan Pro dan Team Workspace',
    projectComplexity: 'Enterprise / Complex',
    developmentBudget: 'Rp 150.000.000 - Rp 350.000.000',
    additionalRequirements:
      'Kunci Gemini API wajib disimpan dan dipanggil murni di sisi server (tanpa disimpan di localStorage), penyimpanan draf lokal browser, antarmuka dwibahasa Bahasa Indonesia & English, responsif mobile-first, dan kontras aksesibilitas WCAG AA.',
  };
}

export const PRD_TEMPLATES: PRDTemplate[] = [
  {
    id: 'saas-application',
    name: 'SaaS Application',
    category: 'B2B / Productivity',
    summaryId: 'Platform multi-tenant dengan manajemen workspace, langganan berjenjang, kontrol akses berbasis peran (RBAC), dan analitik penggunaan.',
    summaryEn: 'Multi-tenant platform with workspace management, tiered billing, RBAC access control, and usage analytics.',
    highlightsId: ['Multi-tenant Workspace', 'RBAC & Audit Log', 'Billing & Kuota API'],
    highlightsEn: ['Multi-tenant Workspace', 'RBAC & Audit Logs', 'Billing & API Quotas'],
    input: {
      productName: 'PulseFlow SaaS Suite',
      productCategory: 'SaaS Application',
      productDescription:
        'Platform SaaS B2B multi-tenant untuk mengotomatiskan alur persetujuan dokumen, kolaborasi tim lintas divisi, serta pelacakan KPI operasional secara real-time.',
      targetAudience: 'Tim operasional, manajer proyek, dan eksekutif di perusahaan skala menengah hingga enterprise (50-500 karyawan).',
      businessProblem:
        'Proses persetujuan dan pelacakan tugas lintas departemen masih tersebar di email dan spreadsheet, menyebabkan keterlambatan hingga 40% dan minim visibilitas audit.',
      productObjectives:
        'Mempercepat siklus persetujuan internal hingga 60%, menyediakan jejak audit lengkap, dan mencapai retensi pelanggan 92% pada kuartal kedua.',
      coreFeatures:
        'Manajemen organisasi multi-tenant, RBAC (Admin, Manager, Member, Viewer), pembuat workflow visual, notifikasi push & email, analitik SLA, dan integrasi webhook.',
      platforms: ['SaaS', 'Web', 'API'],
      preferredTechStack: 'React, TypeScript, Node.js, PostgreSQL, Redis, Tailwind CSS',
      businessModel: 'Langganan bulanan per kursi (Starter, Growth, Enterprise) + add-on API volume.',
      projectComplexity: 'Enterprise / Complex',
      developmentBudget: '$35,000 - $60,000',
      additionalRequirements: 'Kepatuhan SOC2-ready audit logging, SSO SAML/OAuth2, dan dukungan ekspor laporan PDF/CSV.',
    },
  },
  {
    id: 'ecommerce',
    name: 'E-commerce',
    category: 'Retail & Commerce',
    summaryId: 'Toko online modern dengan katalog varian produk, keranjang cerdas, checkout multi-metode pembayaran, manajemen promo, dan pelacakan pengiriman.',
    summaryEn: 'Modern online storefront with variant catalog, smart cart, multi-gateway checkout, promo engine, and shipment tracking.',
    highlightsId: ['Katalog & Varian SKU', 'Checkout & Payment Gateway', 'Pelacakan Kurir'],
    highlightsEn: ['SKU Variant Catalog', 'Multi-Gateway Checkout', 'Courier Tracking'],
    input: {
      productName: 'Nusantara Craft Storefront',
      productCategory: 'E-commerce',
      productDescription:
        'Platform e-commerce direct-to-consumer (D2C) untuk brand ritel modern dengan pencarian katalog instan, manajemen stok real-time, voucher dinamis, dan pelacakan ongkos kirim otomatis.',
      targetAudience: 'Konsumen ritel usia 20-45 tahun di area urban yang berbelanja melalui perangkat mobile maupun desktop.',
      businessProblem:
        'Tingkat checkout abandonment mencapai 68% karena proses checkout lambat, metode pembayaran terbatas, dan informasi stok yang sering tidak sinkron.',
      productObjectives:
        'Menurunkan cart abandonment menjadi di bawah 35%, mempercepat waktu checkout di bawah 45 detik, dan meningkatkan repeat order sebesar 30%.',
      coreFeatures:
        'Katalog produk dengan filter atribut & varian, keranjang persisten, checkout 1-halaman, integrasi payment gateway (VA, QRIS, Kartu Kredit, E-Wallet), pelacakan resi, dan ulasan terverifikasi.',
      platforms: ['Web', 'Mobile', 'API'],
      preferredTechStack: 'Next.js / React, TypeScript, Express/Go, PostgreSQL, Redis',
      businessModel: 'Penjualan ritel langsung + program membership loyalitas tahunan.',
      projectComplexity: 'Medium',
      developmentBudget: '$20,000 - $40,000',
      additionalRequirements: 'Mobile-first UX, optimasi SEO produk, dan sinkronisasi stok otomatis dengan gudang.',
    },
  },
  {
    id: 'ai-web-application',
    name: 'AI Web Application',
    category: 'Artificial Intelligence',
    summaryId: 'Aplikasi web berbasis LLM dengan streaming respons, prompt studio, manajemen kuota token, RAG knowledge base, dan evaluasi kualitas output.',
    summaryEn: 'LLM-powered web app with streaming inference, prompt studio, token quota management, RAG knowledge base, and output evaluation.',
    highlightsId: ['Streaming AI Engine', 'Knowledge Base (RAG)', 'Kuota & Guardrails'],
    highlightsEn: ['Streaming AI Engine', 'RAG Knowledge Base', 'Quotas & Guardrails'],
    input: {
      productName: 'CortexStudio AI Workspace',
      productCategory: 'AI Web Application',
      productDescription:
        'Aplikasi web AI generatif untuk membantu tim riset dan konten menganalisis dokumen panjang, menghasilkan ringkasan terstruktur, serta berinteraksi dengan basis pengetahuan internal perusahaan.',
      targetAudience: 'Analis bisnis, product manager, peneliti, dan tim legal/operasional.',
      businessProblem:
        'Karyawan menghabiskan rata-rata 6 jam per minggu membaca dokumen PDF internal secara manual dan sering menggunakan AI publik tanpa kontrol privasi.',
      productObjectives:
        'Memangkas waktu riset dokumen hingga 75% dengan kutipan sumber yang akurat dan sistem kuota penggunaan per tim.',
      coreFeatures:
        'Unggah dokumen (PDF/DOCX/Markdown), chunking & vector search, chat AI dengan sitasi halaman, templat prompt kustom, riwayat sesi, dan kontrol kuota token.',
      platforms: ['Web', 'SaaS', 'API'],
      preferredTechStack: 'React, TypeScript, Node.js, Gemini API, PostgreSQL + pgvector',
      businessModel: 'Freemium dengan kredit bulanan + paket Pro & Team berbasis penggunaan.',
      projectComplexity: 'Enterprise / Complex',
      developmentBudget: '$25,000 - $50,000',
      additionalRequirements: 'Proteksi API key di sisi server, sanitasi prompt injection, dan ekspor hasil ke Markdown/PDF.',
    },
  },
  {
    id: 'mobile-application',
    name: 'Mobile Application',
    category: 'Mobile & Consumer',
    summaryId: 'Aplikasi mobile lintas platform dengan dukungan offline-first, notifikasi push real-time, biometrik, dan sinkronisasi cloud otomatis.',
    summaryEn: 'Cross-platform mobile app featuring offline-first storage, real-time push notifications, biometrics, and cloud sync.',
    highlightsId: ['Offline-First Sync', 'Push Notification', 'Keamanan Biometrik'],
    highlightsEn: ['Offline-First Sync', 'Push Notifications', 'Biometric Auth'],
    input: {
      productName: 'FieldPulse Mobile Companion',
      productCategory: 'Mobile Application',
      productDescription:
        'Aplikasi mobile Android & iOS bagi tim lapangan untuk mencatat inspeksi harian, mengambil foto berstempel GPS, dan menyinkronkan laporan otomatis saat koneksi tersedia.',
      targetAudience: 'Teknisi lapangan, supervisor proyek, dan tim logistik mobile.',
      businessProblem:
        'Tim lapangan sering bekerja di area dengan sinyal lemah sehingga formulir kertas hilang atau input laporan tertunda hingga akhir pekan.',
      productObjectives:
        'Memastikan 100% laporan lapangan tercatat real-time atau offline-queued dan memangkas waktu pelaporan harian dari 45 menit menjadi 10 menit.',
      coreFeatures:
        'Autentikasi biometrik, antrean sinkronisasi offline (SQLite lokal), kamera dengan geotag & timestamp, tanda tangan digital, dan push notification tugas baru.',
      platforms: ['Mobile', 'API'],
      preferredTechStack: 'React Native / Flutter, TypeScript, Node.js, PostgreSQL, Firebase Cloud Messaging',
      businessModel: 'Lisensi B2B per perangkat aktif bulanan.',
      projectComplexity: 'Medium',
      developmentBudget: '$18,000 - $35,000',
      additionalRequirements: 'Desain ramah satu tangan, mode hemat baterai, dan kompresi foto otomatis sebelum upload.',
    },
  },
  {
    id: 'education-platform',
    name: 'Education Platform',
    category: 'EdTech & LMS',
    summaryId: 'Learning Management System interaktif dengan kurikulum terstruktur, kuis adaptif, pelacakan progres siswa, dan sertifikat digital.',
    summaryEn: 'Interactive LMS with structured curriculum, adaptive quizzes, student progress tracking, and digital certificates.',
    highlightsId: ['Kurikulum & Video LMS', 'Kuis & Penilaian', 'Sertifikat Digital'],
    highlightsEn: ['Curriculum & Video LMS', 'Quizzes & Grading', 'Digital Certificates'],
    input: {
      productName: 'EduSphere Learning Hub',
      productCategory: 'Education Platform',
      productDescription:
        'Platform pembelajaran online (LMS) interaktif untuk kursus keahlian teknologi dan sertifikasi profesional dengan kelas video, tugas praktik, forum diskusi, dan evaluasi otomatis.',
      targetAudience: 'Pelajar, mahasiswa, profesional yang melakukan upskilling, serta instruktur/lembaga pelatihan.',
      businessProblem:
        'Tingkat penyelesaian kursus video pasif hanya 12% karena kurangnya latihan interaktif, umpan balik cepat, dan jalur belajar yang terstruktur.',
      productObjectives:
        'Meningkatkan course completion rate hingga minimal 55% melalui gamifikasi terukur, kuis adaptif, dan proyek portofolio terverifikasi.',
      coreFeatures:
        'Pemutar video adaptif dengan catatan waktu, modul kuis & bank soal, submission tugas & rubrik instruktur, papan diskusi, sertifikat ber-QR verifikasi, dan dasbor analitik mentor.',
      platforms: ['Web', 'Mobile', 'SaaS'],
      preferredTechStack: 'React, TypeScript, Express, PostgreSQL, Object Storage + HLS Streaming',
      businessModel: 'Pembelian per kursus, paket langganan tahunan, dan lisensi kampus/korporasi.',
      projectComplexity: 'Medium',
      developmentBudget: '$22,000 - $45,000',
      additionalRequirements: 'Aksesibilitas WCAG AA, subtitle multibahasa, dan dukungan akses materi di bandwidth rendah.',
    },
  },
  {
    id: 'healthcare-system',
    name: 'Healthcare System',
    category: 'HealthTech & Clinic',
    summaryId: 'Sistem manajemen klinik & rekam medis elektronik (EMR) dengan penjadwalan dokter, telekonsultasi, e-resep, dan kepatuhan privasi data pasien.',
    summaryEn: 'Clinic management and Electronic Medical Records (EMR) system with doctor scheduling, teleconsultation, e-prescriptions, and patient privacy compliance.',
    highlightsId: ['Rekam Medis (EMR)', 'Janji Temu & Telemedis', 'Privasi & Enkripsi Data'],
    highlightsEn: ['Electronic Medical Records', 'Appointments & Telehealth', 'Patient Data Encryption'],
    input: {
      productName: 'MedCore Clinic & EMR',
      productCategory: 'Healthcare System',
      productDescription:
        'Sistem manajemen klinik terintegrasi dan rekam medis elektronik (EMR) yang menghubungkan pendaftaran pasien, antrean poli, catatan klinis dokter, farmasi, dan penagihan asuransi.',
      targetAudience: 'Klinik pratama/utama, dokter, perawat, apoteker, staf administrasi, dan pasien.',
      businessProblem:
        'Antrean pasien memakan waktu rata-rata 50 menit akibat pencatatan rekam medis kertas dan ketidaksinkronan antara ruang dokter dan bagian farmasi.',
      productObjectives:
        'Mempercepat waktu tunggu registrasi dan farmasi hingga 50% serta menjamin integritas dan kerahasiaan data medis pasien.',
      coreFeatures:
        'Portal booking pasien, manajemen antrean poli real-time, form SOAP & ICD-10 EMR, e-resep langsung ke farmasi, modul telekonsultasi video, dan audit log akses data sensitif.',
      platforms: ['Web', 'Mobile', 'API'],
      preferredTechStack: 'React, TypeScript, Node.js / Go, PostgreSQL (encrypted at rest)',
      businessModel: 'SaaS bulanan per cabang klinik + biaya transaksi telekonsultasi.',
      projectComplexity: 'Enterprise / Complex',
      developmentBudget: '$45,000 - $80,000',
      additionalRequirements: 'Enkripsi end-to-end data medis, kontrol akses berbasis peran ketat, dan kesiapan integrasi standar FHIR/HL7.',
    },
  },
  {
    id: 'inventory-management',
    name: 'Inventory Management',
    category: 'Supply Chain & Warehouse',
    summaryId: 'Sistem kontrol inventaris multi-gudang dengan pemindaian barcode/QR, peringatan stok minimum, purchase order, dan valuasi stok akurat.',
    summaryEn: 'Multi-warehouse inventory control with barcode/QR scanning, low-stock alerts, purchase orders, and accurate stock valuation.',
    highlightsId: ['Multi-Gudang & Batch', 'Scan Barcode/QR', 'Alert Reorder Otomatis'],
    highlightsEn: ['Multi-Warehouse & Batch', 'Barcode/QR Scan', 'Automated Reorder Alerts'],
    input: {
      productName: 'StockVault Inventory Pro',
      productCategory: 'Inventory Management',
      productDescription:
        'Sistem manajemen inventaris dan gudang multi-lokasi untuk melacak pergerakan barang masuk/keluar, batch kedaluwarsa, transfer antar cabang, dan pemesanan ulang ke pemasok.',
      targetAudience: 'Manajer gudang, staf purchasing, distributor ritel, dan pemilik bisnis manufaktur ringan.',
      businessProblem:
        'Selisih stok fisik dan catatan mencapai 15% setiap bulan yang memicu kehabisan stok mendadak (stockout) maupun kelebihan modal tertahan.',
      productObjectives:
        'Mencapai akurasi inventaris >= 99% melalui pemindaian barcode dan memangkas waktu stock opname bulanan hingga 70%.',
      coreFeatures:
        'Manajemen SKU & multi-gudang, scan barcode via kamera/scanner, tracking batch/serial number, Purchase Order (PO) & Goods Receipt, stok opname mobile, dan notifikasi stok menipis.',
      platforms: ['Web', 'Mobile', 'Desktop'],
      preferredTechStack: 'React, TypeScript, Node.js, PostgreSQL, Redis',
      businessModel: 'Langganan bertingkat berdasarkan jumlah gudang dan SKU aktif.',
      projectComplexity: 'Medium',
      developmentBudget: '$18,000 - $32,000',
      additionalRequirements: 'Cetak label barcode termal dan ekspor laporan mutasi stok FIFO/Average.',
    },
  },
  {
    id: 'crm-system',
    name: 'CRM System',
    category: 'Sales & Customer Success',
    summaryId: 'Customer Relationship Management dengan pipeline penjualan visual, pelacakan prospek, histori komunikasi omnichannel, dan proyeksi pendapatan.',
    summaryEn: 'CRM platform featuring visual sales pipelines, lead scoring, omnichannel communication logs, and revenue forecasting.',
    highlightsId: ['Pipeline Kanban Deals', 'Histori Aktivitas Leads', 'Forecasting Penjualan'],
    highlightsEn: ['Visual Deal Pipeline', 'Lead Activity Timeline', 'Sales Forecasting'],
    input: {
      productName: 'NexusReach CRM',
      productCategory: 'CRM System',
      productDescription:
        'Aplikasi CRM modern untuk tim penjualan B2B dan customer success guna mengelola prospek, memantau tahapan deal secara visual, mengotomatiskan follow-up, dan menganalisis konversi.',
      targetAudience: 'Tim sales representative, sales manager, account executive, dan tim customer support.',
      businessProblem:
        'Data prospek tersebar di catatan pribadi dan WhatsApp staf sales sehingga peluang follow-up terlewat dan manajemen sulit memprediksi target kuartalan.',
      productObjectives:
        'Meningkatkan rasio konversi lead-to-close sebesar 25% dan memberikan visibilitas pipeline 100% real-time bagi pimpinan penjualan.',
      coreFeatures:
        'Manajemen kontak & perusahaan, papan pipeline deal drag-and-drop, log email/panggilan/meeting, pengingat tugas follow-up otomatis, dan dasbor konversi & forecasting.',
      platforms: ['Web', 'SaaS', 'Mobile'],
      preferredTechStack: 'React, TypeScript, Node.js, PostgreSQL, Elasticsearch',
      businessModel: 'SaaS berlangganan per pengguna aktif bulanan.',
      projectComplexity: 'Medium',
      developmentBudget: '$20,000 - $38,000',
      additionalRequirements: 'Impor/ekspor CSV massal tanpa duplikasi dan webhook integrasi formulir website.',
    },
  },
  {
    id: 'erp-system',
    name: 'ERP System',
    category: 'Enterprise Operations',
    summaryId: 'Enterprise Resource Planning modular mencakup keuangan, pengadaan, inventaris, SDM, dan konsolidasi laporan lintas unit bisnis.',
    summaryEn: 'Modular ERP covering finance, procurement, inventory, HR, and consolidated reporting across business units.',
    highlightsId: ['Keuangan & Buku Besar', 'Procurement & HR', 'Kontrol Approval Berlapis'],
    highlightsEn: ['Finance & General Ledger', 'Procurement & HR', 'Multi-Tier Approvals'],
    input: {
      productName: 'CoreAxis Enterprise ERP',
      productCategory: 'ERP System',
      productDescription:
        'Platform ERP modular terpadu untuk mengintegrasikan operasional keuangan/akuntansi, pengadaan barang, manajemen gudang, penggajian SDM, dan laporan manajerial perusahaan.',
      targetAudience: 'Direktur keuangan (CFO), tim akuntansi, HRD, manajer pengadaan, dan kepala operasional perusahaan.',
      businessProblem:
        'Penggunaan software terpisah untuk akuntansi, stok, dan HR memaksa rekonsiliasi manual setiap tutup buku yang memakan waktu 10 hari kerja.',
      productObjectives:
        'Menyatukan seluruh transaksi operasional ke dalam satu sumber kebenaran (single source of truth) dan mempercepat proses tutup buku bulanan menjadi 2 hari.',
      coreFeatures:
        'Chart of Accounts & jurnal otomatis, manajemen vendor & pengadaan, kontrol persediaan, absensi & payroll dasar, matriks otorisasi berlapis, dan laporan laba rugi/neraca real-time.',
      platforms: ['Web', 'Desktop', 'API'],
      preferredTechStack: 'React, TypeScript, NestJS / Go, PostgreSQL, RabbitMQ',
      businessModel: 'Lisensi enterprise tahunan + paket implementasi & modul tambahan.',
      projectComplexity: 'Enterprise / Complex',
      developmentBudget: '$60,000 - $120,000',
      additionalRequirements: 'Jejak audit akuntansi immutable (tidak dapat dihapus), dukungan multi-mata uang, dan backup otomatis.',
    },
  },
  {
    id: 'booking-system',
    name: 'Booking System',
    category: 'Scheduling & Hospitality',
    summaryId: 'Sistem reservasi jadwal dan slot layanan real-time dengan pencegahan double-booking, pembayaran DP otomatis, dan pengingat pelanggan.',
    summaryEn: 'Real-time appointment & slot reservation system with double-booking prevention, automated deposits, and customer reminders.',
    highlightsId: ['Kalender Slot Real-Time', 'Anti Double-Booking', 'Reminder Otomatis'],
    highlightsEn: ['Real-Time Slot Calendar', 'Double-Booking Lock', 'Automated Reminders'],
    input: {
      productName: 'SlotSync Booking Engine',
      productCategory: 'Booking System',
      productDescription:
        'Platform reservasi layanan dan manajemen jadwal untuk bisnis jasa, klinik kecantikan, studio olahraga, atau ruang rapat dengan konfirmasi instan dan pembayaran uang muka.',
      targetAudience: 'Pemilik bisnis jasa berbasis janji temu, staf resepsionis, dan pelanggan akhir.',
      businessProblem:
        'Pemesanan manual melalui chat admin sering menimbulkan bentrok jadwal (double-booking) dan tingkat ketidakhadiran (no-show) mencapai 28%.',
      productObjectives:
        'Menghilangkan 100% insiden double-booking dan menekan angka no-show hingga di bawah 8% melalui sistem deposit dan pengingat otomatis.',
      coreFeatures:
        'Kalender ketersediaan slot real-time, lock slot sementara saat checkout, penjadwalan ulang mandiri, pembayaran DP/lunas, pengingat WhatsApp/Email/Push, dan manajemen staf/ruangan.',
      platforms: ['Web', 'Mobile', 'API'],
      preferredTechStack: 'React, TypeScript, Node.js, PostgreSQL (transactional locking), Redis',
      businessModel: 'Langganan bulanan + komisi kecil per transaksi booking sukses.',
      projectComplexity: 'Medium',
      developmentBudget: '$15,000 - $28,000',
      additionalRequirements: 'Dukungan zona waktu otomatis (IANA timezone) dan sinkronisasi iCal/Google Calendar.',
    },
  },
  {
    id: 'marketplace',
    name: 'Marketplace',
    category: 'Multi-Vendor Platform',
    summaryId: 'Marketplace multi-vendor dengan onboarding penjual, sistem escrow pembayaran, split settlement, resolusi sengketa, dan rating dua arah.',
    summaryEn: 'Multi-vendor marketplace with seller onboarding, escrow payments, split settlements, dispute resolution, and two-way ratings.',
    highlightsId: ['Onboarding Multi-Vendor', 'Escrow & Split Payment', 'Resolusi Sengketa'],
    highlightsEn: ['Multi-Vendor Onboarding', 'Escrow & Split Payouts', 'Dispute Resolution'],
    input: {
      productName: 'BazaarLink Multi-Vendor Marketplace',
      productCategory: 'Marketplace',
      productDescription:
        'Platform marketplace dua sisi yang mempertemukan penjual terverifikasi dengan pembeli melalui katalog terpadu, sistem rekening bersama (escrow), dan manajemen komisi otomatis.',
      targetAudience: 'Pembeli ritel/B2B, penjual UMKM/brand mitra, dan tim operator moderator marketplace.',
      businessProblem:
        'Penjual kesulitan menjangkau pembeli terpercaya secara aman sementara pembeli khawatir terhadap penipuan transaksi langsung.',
      productObjectives:
        'Meningkatkan GMV bulanan melalui proses onboarding penjual di bawah 15 menit dan menjamin keamanan transaksi 100% dengan escrow.',
      coreFeatures:
        'Registrasi & verifikasi KYC penjual, etalase toko vendor, keranjang multi-toko, pembayaran escrow & pencairan dana otomatis (payout), pusat resolusi komplain, serta sistem ulasan.',
      platforms: ['Web', 'Mobile', 'API'],
      preferredTechStack: 'React, TypeScript, Node.js / Go, PostgreSQL, Redis, Kafka/Queue',
      businessModel: 'Komisi transaksi (take rate 5-10%), biaya listing unggulan, dan paket toko terverifikasi.',
      projectComplexity: 'Enterprise / Complex',
      developmentBudget: '$45,000 - $90,000',
      additionalRequirements: 'Perlindungan anti-fraud transaksi, moderasi konten otomatis, dan dashboard pajak/settlement vendor.',
    },
  },
  {
    id: 'business-management-system',
    name: 'Business Management System',
    category: 'Operations & Executive',
    summaryId: 'Pusat kendali operasional bisnis all-in-one untuk UKM & agensi: manajemen proyek, faktur, arus kas, tim, dan portal klien.',
    summaryEn: 'All-in-one business operations hub for SMBs & agencies: project tracking, invoicing, cashflow, team capacity, and client portal.',
    highlightsId: ['Proyek & Time Tracking', 'Invoice & Arus Kas', 'Portal Klien'],
    highlightsEn: ['Projects & Time Tracking', 'Invoicing & Cashflow', 'Client Portal'],
    input: {
      productName: 'Vanguard Ops BMS',
      productCategory: 'Business Management System',
      productDescription:
        'Sistem manajemen bisnis terintegrasi untuk agensi, konsultan, dan UKM guna mengelola proyek klien, pencatatan jam kerja, penagihan invoice otomatis, serta pemantauan arus kas.',
      targetAudience: 'Pemilik bisnis UKM, direktur agensi, manajer proyek, dan staf keuangan.',
      businessProblem:
        'Pemilik bisnis harus berpindah antara 5 aplikasi berbeda untuk memantau progres proyek, jam kerja tim, dan status pembayaran invoice klien.',
      productObjectives:
        'Mengonsolidasikan operasional inti ke dalam satu dasbor dan mempercepat penagihan invoice klien hingga 4 hari lebih cepat.',
      coreFeatures:
        'Manajemen proyek & milestone, time-tracker & utilisasi tim, generator penawaran & invoice PDF otomatis, pelacakan pengeluaran & profitabilitas proyek, serta portal khusus klien.',
      platforms: ['Web', 'SaaS', 'Desktop'],
      preferredTechStack: 'React, TypeScript, Express, PostgreSQL, Tailwind CSS',
      businessModel: 'Paket berlangganan bulanan per tim (hingga 10, 50, atau unlimited anggota).',
      projectComplexity: 'Medium',
      developmentBudget: '$20,000 - $38,000',
      additionalRequirements: 'Ekspor laporan keuangan ke PDF/Excel dan pengingat invoice jatuh tempo otomatis.',
    },
  },
];

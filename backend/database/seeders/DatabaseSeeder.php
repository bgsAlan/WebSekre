<?php

namespace Database\Seeders;

use App\Models\ActivityPermit;
use App\Models\BorrowingItem;
use App\Models\BorrowingRequest;
use App\Models\Division;
use App\Models\Inventory;
use App\Models\InventoryCategory;
use App\Models\LetterCategory;
use App\Models\LetterRequest;
use App\Models\Proposal;
use App\Models\ProposalReview;
use App\Models\ProposalVersion;
use App\Models\RequestHistory;
use App\Models\SignatureRequest;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // =============================================
        // 1. DIVISIONS — Hierarki Kementerian → Dirjen
        // =============================================

        // -- BPH & Sekretariat Jenderal (bukan kementerian, unit pendukung)
        $bph = Division::create([
            'type' => 'bph',
            'name' => 'Badan Pengurus Harian (BPH)',
            'slug' => 'bph',
            'code' => 'BPH',
            'description' => 'Pimpinan inti BEM SV: Presiden, Wakil Presiden, Sekjen, Bendum',
        ]);

        $sekjen = Division::create([
            'type' => 'bph',
            'name' => 'Sekretariat Jenderal',
            'slug' => 'sekjen',
            'code' => 'SEKJEN',
            'description' => 'Pengelola administrasi, surat-menyurat, dan kesekretariatan BEM SV',
        ]);

        // -- 1. Kementerian POSDM
        $kemPosdm = Division::create([
            'type' => 'kementerian',
            'name' => 'Kementerian POSDM',
            'slug' => 'kem-posdm',
            'code' => 'KEM-POSDM',
            'description' => 'Kementerian Pengembangan Organisasi & Sumber Daya Mahasiswa',
        ]);
        $dirjenPsdm = Division::create([
            'parent_id' => $kemPosdm->id,
            'type' => 'dirjen',
            'name' => 'Dirjen PSDM',
            'slug' => 'dirjen-psdm',
            'code' => 'PSDM',
            'description' => 'Direktorat Jenderal Pengembangan Sumber Daya Mahasiswa & Kaderisasi',
        ]);
        $dirjenPo = Division::create([
            'parent_id' => $kemPosdm->id,
            'type' => 'dirjen',
            'name' => 'Dirjen PO',
            'slug' => 'dirjen-po',
            'code' => 'PO',
            'description' => 'Direktorat Jenderal Pengembangan Organisasi',
        ]);

        // -- 2. Kementerian Menkab
        $kemMenkab = Division::create([
            'type' => 'kementerian',
            'name' => 'Kementerian Menkab',
            'slug' => 'kem-menkab',
            'code' => 'KEM-MENKAB',
            'description' => 'Kementerian Ekonomi Kreatif & Kewirausahaan Kabinet',
        ]);
        $dirjenEkraf = Division::create([
            'parent_id' => $kemMenkab->id,
            'type' => 'dirjen',
            'name' => 'Dirjen Ekraf',
            'slug' => 'dirjen-ekraf',
            'code' => 'EKRAF',
            'description' => 'Direktorat Jenderal Ekonomi Kreatif',
        ]);
        $dirjenKeukab = Division::create([
            'parent_id' => $kemMenkab->id,
            'type' => 'dirjen',
            'name' => 'Dirjen Keukab',
            'slug' => 'dirjen-keukab',
            'code' => 'KEUKAB',
            'description' => 'Direktorat Jenderal Keuangan Kabinet',
        ]);
        $dirjenSekab = Division::create([
            'parent_id' => $kemMenkab->id,
            'type' => 'dirjen',
            'name' => 'Dirjen Sekab',
            'slug' => 'dirjen-sekab',
            'code' => 'SEKAB',
            'description' => 'Direktorat Jenderal Sekretariat Kabinet',
        ]);

        // -- 3. Kementerian Kemahasiswaan
        $kemMahasiswa = Division::create([
            'type' => 'kementerian',
            'name' => 'Kementerian Kemahasiswaan',
            'slug' => 'kem-kemahasiswaan',
            'code' => 'KEM-MHSW',
            'description' => 'Kementerian Kemahasiswaan',
        ]);
        $dirjenAdkesma = Division::create([
            'parent_id' => $kemMahasiswa->id,
            'type' => 'dirjen',
            'name' => 'Dirjen Adkesma',
            'slug' => 'dirjen-adkesma',
            'code' => 'ADKESMA',
            'description' => 'Direktorat Jenderal Advokasi & Kesejahteraan Mahasiswa',
        ]);
        $dirjenKriya = Division::create([
            'parent_id' => $kemMahasiswa->id,
            'type' => 'dirjen',
            'name' => 'Dirjen Kriya',
            'slug' => 'dirjen-kriya',
            'code' => 'KRIYA',
            'description' => 'Direktorat Jenderal Kriya & Pengembangan Karya Mahasiswa',
        ]);

        // -- 4. Kementerian Relasi dan Jejaring
        $kemRelasi = Division::create([
            'type' => 'kementerian',
            'name' => 'Kementerian Relasi dan Jejaring',
            'slug' => 'kem-relasi-jejaring',
            'code' => 'KEM-RELJAR',
            'description' => 'Kementerian Relasi dan Jejaring',
        ]);
        $dirjenHubjar = Division::create([
            'parent_id' => $kemRelasi->id,
            'type' => 'dirjen',
            'name' => 'Dirjen Hubjar',
            'slug' => 'dirjen-hubjar',
            'code' => 'HUBJAR',
            'description' => 'Direktorat Jenderal Hubungan dan Jejaring',
        ]);
        $dirjenKormas = Division::create([
            'parent_id' => $kemRelasi->id,
            'type' => 'dirjen',
            'name' => 'Dirjen Kormas',
            'slug' => 'dirjen-kormas',
            'code' => 'KORMAS',
            'description' => 'Direktorat Jenderal Koordinasi Masyarakat',
        ]);

        // -- 5. Kementerian Sosial Politik
        $kemSospol = Division::create([
            'type' => 'kementerian',
            'name' => 'Kementerian Sosial Politik',
            'slug' => 'kem-sospol',
            'code' => 'KEM-SOSPOL',
            'description' => 'Kementerian Sosial Politik',
        ]);
        $dirjenKesgen = Division::create([
            'parent_id' => $kemSospol->id,
            'type' => 'dirjen',
            'name' => 'Dirjen Kesgen',
            'slug' => 'dirjen-kesgen',
            'code' => 'KESGEN',
            'description' => 'Direktorat Jenderal Kesadaran Gender',
        ]);
        $dirjenKaspro = Division::create([
            'parent_id' => $kemSospol->id,
            'type' => 'dirjen',
            'name' => 'Dirjen Kaspro',
            'slug' => 'dirjen-kaspro',
            'code' => 'KASPRO',
            'description' => 'Direktorat Jenderal Kajian Strategi dan Propaganda',
        ]);

        // -- 6. Kementerian Sosma
        $kemSosma = Division::create([
            'type' => 'kementerian',
            'name' => 'Kementerian Sosma',
            'slug' => 'kem-sosma',
            'code' => 'KEM-SOSMA',
            'description' => 'Kementerian Sosial Masyarakat',
        ]);
        $dirjenPpm = Division::create([
            'parent_id' => $kemSosma->id,
            'type' => 'dirjen',
            'name' => 'Dirjen PPM',
            'slug' => 'dirjen-ppm',
            'code' => 'PPM',
            'description' => 'Direktorat Jenderal Pengabdian dan Pemberdayaan Masyarakat',
        ]);
        $dirjenSosling = Division::create([
            'parent_id' => $kemSosma->id,
            'type' => 'dirjen',
            'name' => 'Dirjen Sosling',
            'slug' => 'dirjen-sosling',
            'code' => 'SOSLING',
            'description' => 'Direktorat Jenderal Sosial Lingkungan',
        ]);

        // -- 7. Kementerian Medkominfo
        $kemMedkominfo = Division::create([
            'type' => 'kementerian',
            'name' => 'Kementerian Medkominfo',
            'slug' => 'kem-medkominfo',
            'code' => 'KEM-MEDKOM',
            'description' => 'Kementerian Media, Komunikasi, dan Informasi',
        ]);
        $dirjenBrandsi = Division::create([
            'parent_id' => $kemMedkominfo->id,
            'type' => 'dirjen',
            'name' => 'Dirjen Brandsi',
            'slug' => 'dirjen-brandsi',
            'code' => 'BRANDSI',
            'description' => 'Direktorat Jenderal Branding dan Desain',
        ]);
        $dirjenMedkraf = Division::create([
            'parent_id' => $kemMedkominfo->id,
            'type' => 'dirjen',
            'name' => 'Dirjen Medkraf',
            'slug' => 'dirjen-medkraf',
            'code' => 'MEDKRAF',
            'description' => 'Direktorat Jenderal Media Kreatif',
        ]);

        // =============================================
        // 2. USERS — Akun Demo
        // =============================================

        // BPH
        $superadmin = User::create([
            'name' => 'Super Administrator BEM SV',
            'email' => 'superadmin@bemsv.ac.id',
            'password' => Hash::make('password'),
            'role' => 'superadmin',
            'division_id' => $bph->id,
            'nim' => 'V3422000',
            'phone_number' => '081234567899',
            'is_active' => true,
        ]);

        $ketuaBem = User::create([
            'name' => 'Presiden BEM SV 2026',
            'email' => 'presiden@bemsv.ac.id',
            'password' => Hash::make('password'),
            'role' => 'pimpinan',
            'division_id' => $bph->id,
            'nim' => 'V3422001',
            'phone_number' => '081234567891',
            'is_active' => true,
        ]);

        // Sekretariat Jenderal (admin sekre pusat)
        $adminSekre = User::create([
            'name' => 'Sekretaris Jenderal BEM SV',
            'email' => 'sekjen@bemsv.ac.id',
            'password' => Hash::make('password'),
            'role' => 'admin_sekre',
            'division_id' => $sekjen->id,
            'nim' => 'V3422002',
            'phone_number' => '081234567890',
            'is_active' => true,
        ]);

        // Sekre per Dirjen (masing-masing dirjen punya 1 sekre)
        $sekreDirjenPsdm = User::create([
            'name' => 'Sekre Dirjen PSDM',
            'email' => 'sekre.psdm@bemsv.ac.id',
            'password' => Hash::make('password'),
            'role' => 'admin_sekre',
            'division_id' => $dirjenPsdm->id,
            'nim' => 'V3422010',
            'phone_number' => '081234567810',
            'is_active' => true,
        ]);

        $sekreDirjenBrandsi = User::create([
            'name' => 'Sekre Dirjen Brandsi',
            'email' => 'sekre.brandsi@bemsv.ac.id',
            'password' => Hash::make('password'),
            'role' => 'admin_sekre',
            'division_id' => $dirjenBrandsi->id,
            'nim' => 'V3422011',
            'phone_number' => '081234567811',
            'is_active' => true,
        ]);

        // Anggota Divisi biasa
        $userPsdm = User::create([
            'name' => 'Anggota Dirjen PSDM',
            'email' => 'psdm@bemsv.ac.id',
            'password' => Hash::make('password'),
            'role' => 'divisi',
            'division_id' => $dirjenPsdm->id,
            'nim' => 'V3422020',
            'phone_number' => '081234567820',
            'is_active' => true,
        ]);

        $userBrandsi = User::create([
            'name' => 'Anggota Dirjen Brandsi',
            'email' => 'brandsi@bemsv.ac.id',
            'password' => Hash::make('password'),
            'role' => 'divisi',
            'division_id' => $dirjenBrandsi->id,
            'nim' => 'V3422021',
            'phone_number' => '081234567821',
            'is_active' => true,
        ]);

        $userEkraf = User::create([
            'name' => 'Anggota Dirjen Ekraf',
            'email' => 'ekraf@bemsv.ac.id',
            'password' => Hash::make('password'),
            'role' => 'divisi',
            'division_id' => $dirjenEkraf->id,
            'nim' => 'V3422022',
            'phone_number' => '081234567822',
            'is_active' => true,
        ]);

        // 3. LETTER CATEGORIES
        $letterCategories = [
            ['name' => 'Surat Tugas', 'code' => 'ST', 'description' => 'Surat penugasan delegasi atau panitia kegiatan'],
            ['name' => 'Surat Pengantar', 'code' => 'SP', 'description' => 'Surat pengantar izin atau berkas ke pihak dekanat/eksternal'],
            ['name' => 'Surat Undangan', 'code' => 'UND', 'description' => 'Surat undangan menghadiri kegiatan / rapat ormawa'],
            ['name' => 'Surat Keterangan Aktif Organisasi', 'code' => 'SKAO', 'description' => 'Surat keterangan keaktifan anggota BEM SV untuk beasiswa/lomba'],
            ['name' => 'Surat Dispensasi Kuliah', 'code' => 'DISP', 'description' => 'Surat permohonan dispensasi perkuliahan untuk panitia/peserta acara'],
            ['name' => 'Surat Permohonan Kerjasama & Sponsor', 'code' => 'SPS', 'description' => 'Surat permohonan sponsorship atau media partner'],
        ];

        $categories = [];
        foreach ($letterCategories as $cat) {
            $categories[$cat['code']] = LetterCategory::create($cat);
        }

        // Letter Counter Initialization
        \App\Models\LetterCounter::create([
            'year' => (int) date('Y'),
            'last_sequence' => 0,
            'faculty_code' => 'SV',
            'organization_code' => 'BEM-SV',
            'padding_digits' => 3,
        ]);

        // 4. INVENTORY CATEGORIES & ITEMS
        $catRuang = InventoryCategory::create([
            'name' => 'Ruangan & Fasilitas',
            'slug' => 'ruangan-fasilitas',
            'type' => 'room',
            'description' => 'Ruangan rapat dan sekretariat yang dapat dipinjam',
        ]);

        $catElektronik = InventoryCategory::create([
            'name' => 'Elektronik & Sound System',
            'slug' => 'elektronik-sound',
            'type' => 'item',
            'description' => 'Peralatan elektronik, proyektor, kabel, dan audio',
        ]);

        $catPerlengkapan = InventoryCategory::create([
            'name' => 'Perlengkapan & Atribut Acara',
            'slug' => 'perlengkapan-acara',
            'type' => 'item',
            'description' => 'Bendera, banner stand, HT, vandel, dll.',
        ]);

        $roomSekre = Inventory::create([
            'category_id' => $catRuang->id,
            'name' => 'Ruang Sekretariat BEM SV',
            'code' => 'RNG-SEKRE-01',
            'type' => 'room',
            'description' => 'Kapasitas 15-20 orang, ber-AC, whiteboard',
            'quantity_total' => 1,
            'quantity_available' => 1,
            'location' => 'Gedung Student Center Lt. 2',
            'condition' => 'good',
            'is_active' => true,
        ]);

        $itemProyektor = Inventory::create([
            'category_id' => $catElektronik->id,
            'name' => 'Proyektor Epson EB-X400 + Kabel HDMI',
            'code' => 'ELK-PRJ-01',
            'type' => 'item',
            'description' => 'Proyektor 3300 lumens dengan kabel HDMI 5m & tas',
            'quantity_total' => 2,
            'quantity_available' => 2,
            'location' => 'Lemari Sarpras Sekre',
            'condition' => 'good',
            'is_active' => true,
        ]);

        $itemMic = Inventory::create([
            'category_id' => $catElektronik->id,
            'name' => 'Wireless Microphone Set (2 Mic + Receiver)',
            'code' => 'ELK-MIC-01',
            'type' => 'item',
            'description' => 'Microphone wireless UHF rechargeable',
            'quantity_total' => 3,
            'quantity_available' => 3,
            'location' => 'Lemari Sarpras Sekre',
            'condition' => 'good',
            'is_active' => true,
        ]);

        $itemKabel = Inventory::create([
            'category_id' => $catElektronik->id,
            'name' => 'Kabel Roll 25 Meter',
            'code' => 'ELK-KBL-01',
            'type' => 'item',
            'description' => 'Kabel gulung stopkontak 4 lubang 25 meter',
            'quantity_total' => 4,
            'quantity_available' => 4,
            'location' => 'Gudang Sekre',
            'condition' => 'good',
            'is_active' => true,
        ]);

        $itemHt = Inventory::create([
            'category_id' => $catPerlengkapan->id,
            'name' => 'Handy Talky (HT) Baofeng UV-5R Set',
            'code' => 'PRL-HT-01',
            'type' => 'item',
            'description' => 'HT 4 unit lengkap dengan charger & headset',
            'quantity_total' => 4,
            'quantity_available' => 4,
            'location' => 'Lemari Sarpras Sekre',
            'condition' => 'good',
            'is_active' => true,
        ]);

        // 5. SAMPLE REQUEST: Surat Menyurat
        $letterReq = LetterRequest::create([
            'tracking_code' => 'REQ-SRT-' . date('Ymd') . '-0001',
            'user_id' => $userBrandsi->id,
            'division_id' => $dirjenBrandsi->id,
            'letter_category_id' => $categories['ST']->id,
            'letter_title' => 'Permohonan Surat Tugas Peliputan Dies Natalis',
            'recipient' => 'Dekan Sekolah Vokasi',
            'event_name' => 'Dies Natalis Vokasi 2026',
            'event_date_start' => now()->addDays(5)->format('Y-m-d'),
            'event_date_end' => now()->addDays(6)->format('Y-m-d'),
            'description' => 'Penugasan 3 anggota Dirjen Brandsi untuk liputan fotografi dan videografi acara Dies Natalis.',
            'delegation_data' => [
                ['name' => 'Fulan bin Fulan', 'nim' => 'V3422015', 'role' => 'Photographer'],
                ['name' => 'Ahmad Fauzi', 'nim' => 'V3422016', 'role' => 'Videographer'],
            ],
            'status' => 'pending',
        ]);

        RequestHistory::create([
            'trackable_type' => LetterRequest::class,
            'trackable_id' => $letterReq->id,
            'tracking_code' => $letterReq->tracking_code,
            'user_id' => $userBrandsi->id,
            'action' => 'created',
            'previous_status' => null,
            'new_status' => 'pending',
            'notes' => 'Pengajuan surat tugas berhasil dibuat oleh Dirjen Brandsi.',
        ]);

        // 6. SAMPLE REQUEST: Peminjaman Barang & Ruang
        $borrowReq = BorrowingRequest::create([
            'tracking_code' => 'REQ-PINJAM-' . date('Ymd') . '-0001',
            'user_id' => $userPsdm->id,
            'division_id' => $dirjenPsdm->id,
            'event_name' => 'Upgrading Pengurus BEM SV 2026',
            'purpose' => 'Rapat koordinasi dan pemaparan materi upgrading divisi',
            'borrow_date' => now()->addDays(2)->setHour(9)->setMinute(0),
            'return_date' => now()->addDays(2)->setHour(17)->setMinute(0),
            'pic_name' => 'Muhammad Rizky (PSDM)',
            'pic_phone' => '081234567820',
            'status' => 'pending',
        ]);

        BorrowingItem::create([
            'borrowing_request_id' => $borrowReq->id,
            'inventory_id' => $roomSekre->id,
            'quantity' => 1,
        ]);

        BorrowingItem::create([
            'borrowing_request_id' => $borrowReq->id,
            'inventory_id' => $itemProyektor->id,
            'quantity' => 1,
        ]);

        RequestHistory::create([
            'trackable_type' => BorrowingRequest::class,
            'trackable_id' => $borrowReq->id,
            'tracking_code' => $borrowReq->tracking_code,
            'user_id' => $userPsdm->id,
            'action' => 'created',
            'previous_status' => null,
            'new_status' => 'pending',
            'notes' => 'Permohonan peminjaman ruang sekre & proyektor diajukan.',
        ]);

        // 7. SAMPLE REQUEST: SIK (Surat Izin Kegiatan)
        $sikReq = ActivityPermit::create([
            'tracking_code' => 'REQ-SIK-' . date('Ymd') . '-0001',
            'user_id' => $userPsdm->id,
            'division_id' => $dirjenPsdm->id,
            'activity_name' => 'Latihan Keterampilan Manajemen Mahasiswa (LKMM-TD)',
            'description' => 'Pelatihan kepemimpinan dan manajerial tingkat dasar bagi mahasiswa baru vokasi.',
            'location' => 'Aula Gedung Vokasi Lt. 3',
            'start_time' => now()->addDays(10)->setHour(8)->setMinute(0),
            'end_time' => now()->addDays(11)->setHour(16)->setMinute(0),
            'participants_count' => 120,
            'target_audience' => 'internal',
            'pic_name' => 'Muhammad Rizky',
            'pic_nim' => 'V3422020',
            'pic_phone' => '081234567820',
            'status' => 'pending',
        ]);

        RequestHistory::create([
            'trackable_type' => ActivityPermit::class,
            'trackable_id' => $sikReq->id,
            'tracking_code' => $sikReq->tracking_code,
            'user_id' => $userPsdm->id,
            'action' => 'created',
            'previous_status' => null,
            'new_status' => 'pending',
            'notes' => 'Pengajuan SIK untuk kegiatan LKMM-TD berhasil didaftarkan.',
        ]);

        // 8. SAMPLE REQUEST: TTD & Pengesahan Dokumen
        $ttdReq = SignatureRequest::create([
            'tracking_code' => 'REQ-TTD-' . date('Ymd') . '-0001',
            'user_id' => $userBrandsi->id,
            'division_id' => $dirjenBrandsi->id,
            'document_title' => 'Lembar Pengesahan Sayembara Logo Dies Natalis',
            'document_type' => 'lembar_pengesahan',
            'target_signer' => 'Presiden BEM SV',
            'notes' => 'Mohon tanda tangan pada kolom Presiden BEM SV (halaman 3).',
            'draft_file' => 'drafts/lembar_pengesahan_sayembara.pdf',
            'status' => 'pending',
        ]);

        RequestHistory::create([
            'trackable_type' => SignatureRequest::class,
            'trackable_id' => $ttdReq->id,
            'tracking_code' => $ttdReq->tracking_code,
            'user_id' => $userBrandsi->id,
            'action' => 'created',
            'previous_status' => null,
            'new_status' => 'pending',
            'notes' => 'Pengajuan tanda tangan lembar pengesahan diajukan.',
        ]);

        // 9. SAMPLE REQUEST: Proposal Proker
        $propReq = Proposal::create([
            'tracking_code' => 'REQ-PROP-' . date('Ymd') . '-0001',
            'user_id' => $userPsdm->id,
            'division_id' => $dirjenPsdm->id,
            'title' => 'Proposal Program Kerja LKMM-TD 2026',
            'type' => 'proposal',
            'description' => 'Proposal rincian kegiatan, anggaran dana, dan susunan kepanitiaan LKMM-TD 2026.',
            'target_funds' => 15000000.00,
            'current_version' => 1,
            'latest_file' => 'proposals/proposal_lkmm_td_v1.pdf',
            'status' => 'under_review',
        ]);

        ProposalVersion::create([
            'proposal_id' => $propReq->id,
            'uploaded_by' => $userPsdm->id,
            'version' => 1,
            'file_path' => 'proposals/proposal_lkmm_td_v1.pdf',
            'changelog_notes' => 'Draft awal proposal LKMM-TD 2026',
        ]);

        ProposalReview::create([
            'proposal_id' => $propReq->id,
            'reviewer_id' => $sekreDirjenPsdm->id,
            'version' => 1,
            'review_type' => 'budget',
            'notes' => 'RAB pada konsumsi peserta harap disesuaikan dengan standar pagu dekanat (maks Rp 25.000/box). Format lembar pengesahan sesuaikan dengan pedoman terbaru.',
            'verdict' => 'needs_revision',
        ]);

        RequestHistory::create([
            'trackable_type' => Proposal::class,
            'trackable_id' => $propReq->id,
            'tracking_code' => $propReq->tracking_code,
            'user_id' => $sekreDirjenPsdm->id,
            'action' => 'revision_requested',
            'previous_status' => 'pending',
            'new_status' => 'under_review',
            'notes' => 'Sekre Dirjen PSDM memberikan catatan revisi RAB & lembar pengesahan.',
        ]);
    }
}

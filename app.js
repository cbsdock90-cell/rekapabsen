// Web App URL Google Apps Script (API JSON)
const API_URL = 'https://script.google.com/macros/s/AKfycbw2fIJDuBbtarEZGMjoxH_YIWVHTGJZ29sDJZ2ywgoLCle1MvEBh3cB3mKMxnKkDfXp/exec';

let currentData = null;
let bulananData = null;
let karyawanData = null;
let karyawanDataLoading = false;
let penggunaData = null;
let gajiHarianMasterData = null;
let gajiHarianMasterLoading = false;
let gajiHarianMasterError = '';
let gajiBulananMasterData = null;
let gajiBulananMasterLoading = false;
let gajiBulananMasterError = '';
let gajiDireksiMasterData = null;
let gajiDireksiMasterLoading = false;
let gajiDireksiMasterError = '';
let lastRenderedLaporanBulananRows = [];
let lgbTanggalPembayaranManual = false;
let koreksiGajiHarianMap = {};
let koreksiGajiHarianLoaded = false;
let koreksiGajiHarianLoading = false;
let koreksiGajiBulananMap = {};
let koreksiGajiBulananLoaded = false;
let koreksiGajiBulananLoading = false;
let activeKoreksiBulananEmpIdx = null;
let pendingKoreksiBulananEmpIdx = null;
let activeKoreksiBulananCtx = null;
let driveGajiHarianConfig = { defaultFolderInput: '', byPeriod: {} };
let driveGajiConfigLoaded = false;
let perusahaanData = null;
let perusahaanLoaded = false;
let perusahaanLoading = false;
let activeSettingSubPage = 'perusahaan';
const APP_THEME_STORAGE_KEY = 'hris_app_theme_v1';
const APP_THEME_ACCENTS = {
  navy: { label: 'Navy Classic', side: '#102a5c', accent: '#2563eb' },
  ocean: { label: 'Ocean Blue', side: '#0c4a6e', accent: '#0284c7' },
  emerald: { label: 'Emerald Green', side: '#064e3b', accent: '#059669' },
  indigo: { label: 'Royal Indigo', side: '#312e81', accent: '#4f46e5' },
  rose: { label: 'Crimson Rose', side: '#881337', accent: '#e11d48' },
  amber: { label: 'Warm Amber', side: '#78350f', accent: '#d97706' }
};
let currentAppTheme = { mode: 'light', accent: 'navy' };
let driveGajiConfigLoading = false;
let laporanDriveReportCache = {};
let laporanDriveReportLoadingKey = '';
let currentUser = null;
let activeModalEmpIdx = null;
let activeModalSource = 'harian';
let activeModalEmpNik = '';
let activeModalEmpFoto = '';
let pendingGajiHarianEmpIdx = null;
let activeGajiSlipEmpIdx = null;
let pendingGajiSlipEmpIdx = null;
let activeKoreksiEmpIdx = null;
let pendingKoreksiEmpIdx = null;
let activeKoreksiCtx = null;
let activePageId = 'dashboard';

const ALL_MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'data-karyawan', label: 'Data Karyawan' },
  { id: 'gaji-bulanan', label: 'Gaji Karyawan Bulanan' },
  { id: 'gaji-bulanan-edit', label: 'Tombol Edit Gaji Bulanan' },
  { id: 'gaji-harian', label: 'Gaji Karyawan Harian' },
  { id: 'gaji-harian-edit', label: 'Tombol Edit Gaji Harian' },
  { id: 'gaji-direksi', label: 'Gaji Direktur Dan Direksi' },
  { id: 'absen-bulanan', label: 'Absen Bulanan' },
  { id: 'absen-harian', label: 'Absen Harian' },
  { id: 'edit-absen', label: 'Edit Data Absen' },
  { id: 'koreksi-bulanan', label: 'Koreksi Gaji Bulanan' },
  { id: 'koreksi-harian', label: 'Koreksi Gaji Harian' },
  { id: 'laporan-bulanan', label: 'Laporan Gaji Bulanan' },
  { id: 'laporan-harian', label: 'Laporan Gaji Harian' },
  { id: 'waktu-aktif-wa', label: 'Waktu Aktif Laporan WA' },
  { id: 'pengguna', label: 'Pengguna' },
  { id: 'setting', label: 'Setting' }
];

const PAGE_META = {
  'dashboard': {
    title: 'DASHBOARD HRIS & PAYROLL',
    desc: 'Ringkasan absensi, lembur, dan akses modul penggajian karyawan.',
    ready: true
  },
  'data-karyawan': {
    title: 'DATA KARYAWAN',
    desc: 'Master data karyawan bulanan & harian (NIK, Status, Bagian, KTP, Telp, Email & Foto).',
    ready: true
  },
  'gaji-bulanan': {
    title: 'GAJI KARYAWAN BULANAN',
    desc: 'Pengaturan gaji pokok, tunjangan, potongan, dan master gaji karyawan bulanan (GJKaryBulanan).',
    ready: true
  },
  'gaji-harian': {
    title: 'GAJI KARYAWAN HARIAN',
    desc: 'Pengaturan upah harian, tarif lembur, dan komponen gaji untuk karyawan harian.',
    ready: true
  },
  'gaji-direksi': {
    title: 'GAJI DIREKTUR DAN DIREKSI',
    desc: 'Pengaturan gaji pokok, tunjangan, dan komponen gaji Direktur dan Direksi.',
    ready: false
  },
  'absen-bulanan': {
    title: 'REKAPITULASI ABSENSI KARYAWAN BULANAN',
    desc: 'Matriks absensi karyawan bulanan (sheet Rekap Karyawan Bulanan) lengkap dengan rincian lembur otomatis.',
    ready: true
  },
  'absen-harian': {
    title: 'REKAPITULASI ABSENSI KARYAWAN HARIAN',
    desc: 'Matriks absensi harian, filter periode & bagian, serta rincian perhitungan lembur otomatis.',
    ready: true
  },
  'edit-absen': {
    title: 'EDIT DATA ABSEN',
    desc: 'Pilih karyawan (dari sheet DataKaryawan) untuk melihat atau mengedit data absensi.',
    ready: true
  },
  'koreksi-bulanan': {
    title: 'KOREKSI GAJI BULANAN',
    desc: 'Input penyesuaian Jam Lembur, Hari Meal, komponen gaji, dan potongan karyawan bulanan.',
    ready: true
  },
  'koreksi-harian': {
    title: 'KOREKSI GAJI HARIAN',
    desc: 'Input penyesuaian, potongan, bonus, atau koreksi gaji karyawan harian.',
    ready: true
  },
  'laporan-bulanan': {
    title: 'LAPORAN GAJI BULANAN',
    desc: 'Daftar gaji Direksi & karyawan bulanan (GJDireksi + GJKaryBulanan + DtAbsen) format cetak Landscape & simpan Spreadsheet.',
    ready: true
  },
  'laporan-harian': {
    title: 'LAPORAN GAJI HARIAN',
    desc: 'Rekap laporan dan cetak slip gaji harian / mingguan karyawan.',
    ready: true
  },
  'waktu-aktif-wa': {
    title: 'WAKTU AKTIF LAPORAN WA',
    desc: 'Pengaturan rentang tanggal aktif bagi karyawan untuk mengecek laporan gaji bulanan via WhatsApp.',
    ready: true
  },
  'pengguna': {
    title: 'MANAJEMEN PENGGUNA',
    desc: 'Pengaturan akun login (admin/HRD/user) dan hak akses menu untuk masing-masing pengguna.',
    ready: true
  },
  'setting': {
    title: 'SETTING APLIKASI',
    desc: 'Pengaturan Data Perusahaan (DTPerusahaan), folder penyimpanan Google Drive, dan spreadsheet gaji harian.',
    ready: true
  }
};

function toggleSidebar(forceOpen) {
  const root = document.getElementById('layoutRoot');
  if (!root) return;
  const isCollapsed = root.classList.contains('sidebar-collapsed');
  const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : isCollapsed;
  root.classList.toggle('sidebar-collapsed', !shouldOpen);
  try {
    if (window.innerWidth > 860) {
      localStorage.setItem('hris_sidebar_collapsed', shouldOpen ? '0' : '1');
    }
  } catch (e) { /* abaikan jika storage diblokir */ }
}

function initSidebarState() {
  const root = document.getElementById('layoutRoot');
  if (!root) return;
  if (window.innerWidth <= 860) {
    root.classList.add('sidebar-collapsed');
    return;
  }
  try {
    const saved = localStorage.getItem('hris_sidebar_collapsed');
    if (saved === '1') root.classList.add('sidebar-collapsed');
  } catch (e) { /* abaikan */ }
}

function syncTopbarForPage() {
  const meta = PAGE_META[activePageId] || PAGE_META['dashboard'];
  const titleEl = document.getElementById('pageTitle');
  const subtitleEl = document.getElementById('pageSubtitle');
  const topbarKpi = document.getElementById('topbarKpiGroup');

  const activeDataset = (activePageId === 'absen-bulanan' || activePageId === 'gaji-bulanan' || activePageId === 'koreksi-bulanan' || activePageId === 'laporan-bulanan') ? bulananData : currentData;
  const isAttendancePage = activePageId === 'absen-harian' || activePageId === 'absen-bulanan';

  if (isAttendancePage && activeDataset && activeDataset.title) {
    titleEl.textContent = activeDataset.title;
  } else {
    titleEl.textContent = meta.title;
  }

  if (activeDataset && activeDataset.subtitle) {
    subtitleEl.textContent = activeDataset.subtitle;
  } else if (activePageId === 'absen-bulanan') {
    subtitleEl.textContent = 'Memuat data Rekap Karyawan Bulanan...';
  } else if (currentData && currentData.subtitle) {
    subtitleEl.textContent = currentData.subtitle;
  }

  if (topbarKpi) {
    topbarKpi.style.display = isAttendancePage ? 'flex' : 'none';
  }

  if (isAttendancePage && activeDataset && activeDataset.summary) {
    document.getElementById('kpiKaryawan').textContent = activeDataset.summary.totalKaryawan.value || '-';
    document.getElementById('kpiLembur').textContent = activeDataset.summary.totalLembur.value || '-';
    document.getElementById('kpiHadir').textContent = activeDataset.summary.rataRataHadir.value || '-';
  } else if (isAttendancePage) {
    document.getElementById('kpiKaryawan').textContent = '-';
    document.getElementById('kpiLembur').textContent = '-';
    document.getElementById('kpiHadir').textContent = '-';
  }
}

function hasMenuAccess(pageId) {
  if (!currentUser || !Array.isArray(currentUser.allowedMenus)) return false;
  return currentUser.allowedMenus.indexOf(pageId) !== -1;
}

function applyUserPermissions() {
  if (!currentUser) return;
  const allowed = Array.isArray(currentUser.allowedMenus) ? currentUser.allowedMenus.slice() : ['dashboard'];
  if (String(currentUser.sebagai || '').trim().toLowerCase() === 'admin' && allowed.indexOf('waktu-aktif-wa') === -1) {
    allowed.push('waktu-aktif-wa');
    currentUser.allowedMenus = allowed;
  }

  const avatarEl = document.getElementById('sidebarUserAvatar');
  if (avatarEl) {
    const url = normalizePhotoUrl(currentUser.foto);
    const initials = getInitials(currentUser.nama || currentUser.username);
    avatarEl.style.background = getAvatarColor(currentUser.nama || currentUser.username);
    if (url) {
      avatarEl.innerHTML = '<img src="' + escapeHtml(url) + '" alt="Foto" onerror="this.parentNode.textContent=\'' + escapeHtml(initials) + '\';" />';
    } else {
      avatarEl.textContent = initials;
    }
  }
  const nameEl = document.getElementById('sidebarUserName');
  const roleEl = document.getElementById('sidebarUserRole');
  if (nameEl) nameEl.textContent = currentUser.nama || currentUser.username || '-';
  if (roleEl) roleEl.textContent = currentUser.sebagai || 'user';

  document.querySelectorAll('.sidebar-nav .nav-item').forEach(btn => {
    const pid = btn.getAttribute('data-page');
    btn.style.display = allowed.indexOf(pid) !== -1 ? 'flex' : 'none';
  });

  const nav = document.querySelector('.sidebar-nav');
  if (nav) {
    const children = Array.from(nav.children);
    for (let i = 0; i < children.length; i++) {
      const el = children[i];
      if (el.classList.contains('nav-divider')) {
        let hasVisible = false;
        for (let j = i + 1; j < children.length; j++) {
          if (children[j].classList.contains('nav-divider')) break;
          if (children[j].classList.contains('nav-item') && children[j].style.display !== 'none') {
            hasVisible = true;
            break;
          }
        }
        el.style.display = hasVisible ? 'block' : 'none';
        if (i + 1 < children.length && children[i + 1].classList.contains('nav-section-label')) {
          children[i + 1].style.display = hasVisible ? 'block' : 'none';
        }
      }
    }
  }

  renderDashboardModules();
  renderGajiHarianGrid();

  const firstAllowedPage = allowed.find(id => PAGE_META[id]) || 'dashboard';
  if (!hasMenuAccess(activePageId) && firstAllowedPage) {
    navigateTo(firstAllowedPage);
  }
}

function navigateTo(pageId) {
  let targetPage = PAGE_META[pageId] ? pageId : 'dashboard';
  if (currentUser && !hasMenuAccess(targetPage)) {
    const allowed = currentUser.allowedMenus || [];
    targetPage = allowed.find(id => PAGE_META[id]) || 'dashboard';
  }
  activePageId = targetPage;
  const meta = PAGE_META[activePageId];

  document.querySelectorAll('.sidebar-nav .nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-page') === activePageId);
  });

  const viewDash = document.getElementById('view-dashboard');
  const viewAbsen = document.getElementById('view-absen-harian');
  const viewBulanan = document.getElementById('view-absen-bulanan');
  const viewKaryawan = document.getElementById('view-data-karyawan');
  const viewGajiBulanan = document.getElementById('view-gaji-bulanan');
  const viewGajiHarian = document.getElementById('view-gaji-harian');
  const viewKoreksiBulanan = document.getElementById('view-koreksi-bulanan');
  const viewKoreksiHarian = document.getElementById('view-koreksi-harian');
  const viewLaporanBulanan = document.getElementById('view-laporan-bulanan');
  const viewLaporanHarian = document.getElementById('view-laporan-harian');
  const viewWaktuAktifWa = document.getElementById('view-waktu-aktif-wa');
  const viewEditAbsen = document.getElementById('view-edit-absen');
  const viewPengguna = document.getElementById('view-pengguna');
  const viewSetting = document.getElementById('view-setting');
  const viewPlaceholder = document.getElementById('view-placeholder');
  viewDash.classList.toggle('active', activePageId === 'dashboard');
  viewAbsen.classList.toggle('active', activePageId === 'absen-harian');
  viewBulanan.classList.toggle('active', activePageId === 'absen-bulanan');
  viewKaryawan.classList.toggle('active', activePageId === 'data-karyawan');
  if (viewGajiBulanan) viewGajiBulanan.classList.toggle('active', activePageId === 'gaji-bulanan');
  viewGajiHarian.classList.toggle('active', activePageId === 'gaji-harian');
  if (viewKoreksiBulanan) viewKoreksiBulanan.classList.toggle('active', activePageId === 'koreksi-bulanan');
  viewKoreksiHarian.classList.toggle('active', activePageId === 'koreksi-harian');
  if (viewLaporanBulanan) viewLaporanBulanan.classList.toggle('active', activePageId === 'laporan-bulanan');
  viewLaporanHarian.classList.toggle('active', activePageId === 'laporan-harian');
  if (viewWaktuAktifWa) viewWaktuAktifWa.classList.toggle('active', activePageId === 'waktu-aktif-wa');
  viewEditAbsen.classList.toggle('active', activePageId === 'edit-absen');
  viewPengguna.classList.toggle('active', activePageId === 'pengguna');
  viewSetting.classList.toggle('active', activePageId === 'setting');
  viewPlaceholder.classList.toggle(
    'active',
    activePageId !== 'dashboard'
    && activePageId !== 'absen-harian'
    && activePageId !== 'absen-bulanan'
    && activePageId !== 'data-karyawan'
    && activePageId !== 'gaji-bulanan'
    && activePageId !== 'gaji-harian'
    && activePageId !== 'koreksi-bulanan'
    && activePageId !== 'koreksi-harian'
    && activePageId !== 'laporan-bulanan'
    && activePageId !== 'laporan-harian'
    && activePageId !== 'waktu-aktif-wa'
    && activePageId !== 'edit-absen'
    && activePageId !== 'pengguna'
    && activePageId !== 'setting'
  );

  syncTopbarForPage();

  if (activePageId === 'data-karyawan') {
    if (!karyawanData) {
      loadKaryawanData(false);
    } else {
      renderKaryawanGrid();
    }
  } else if (activePageId === 'gaji-bulanan') {
    if (!karyawanData) {
      renderGajiBulananGrid();
      loadKaryawanData(false);
    } else {
      renderGajiBulananGrid();
    }
    if (!bulananData) {
      loadBulananData();
    } else {
      syncGajiBulananPeriodFilters();
    }
    if (!gajiBulananMasterData && !gajiBulananMasterLoading) {
      loadGajiBulananMaster(false);
    } else if (!gajiDireksiMasterData && !gajiDireksiMasterLoading) {
      loadGajiDireksiMaster(false);
    }
  } else if (activePageId === 'gaji-harian') {
    if (!karyawanData) {
      renderGajiHarianGrid();
      loadKaryawanData(false);
    } else {
      renderGajiHarianGrid();
    }
    if (!currentData) {
      loadData();
    } else if (currentData.filters) {
      populateSelect('filterGajiHarianBulan', currentData.filters.bulan.options, currentData.filters.bulan.value);
      populateSelect('filterGajiHarianTahun', currentData.filters.tahun.options, currentData.filters.tahun.value);
      populateSelect('filterGajiHarianMinggu', currentData.filters.minggu.options, currentData.filters.minggu.value);
    }
    if (!gajiHarianMasterData && !gajiHarianMasterLoading) {
      loadGajiHarianMaster(false);
    }
    if (!koreksiGajiHarianLoaded && !koreksiGajiHarianLoading) {
      loadKoreksiGajiHarian(false);
    }
  } else if (activePageId === 'koreksi-bulanan') {
    if (!karyawanData) {
      renderKoreksiBulananGrid();
      loadKaryawanData(false);
    } else {
      renderKoreksiBulananGrid();
    }
    if (!bulananData) {
      loadBulananData();
    } else {
      syncKoreksiBulananPeriodFilters();
    }
    if (!gajiBulananMasterData && !gajiBulananMasterLoading) {
      loadGajiBulananMaster(false);
    } else if (!gajiDireksiMasterData && !gajiDireksiMasterLoading) {
      loadGajiDireksiMaster(false);
    }
    if (!koreksiGajiBulananLoaded && !koreksiGajiBulananLoading) {
      loadKoreksiGajiBulanan(false);
    }
  } else if (activePageId === 'koreksi-harian') {
    if (!karyawanData) {
      renderKoreksiHarianGrid();
      loadKaryawanData(false);
    } else {
      renderKoreksiHarianGrid();
    }
    if (!currentData) {
      loadData();
    } else if (currentData.filters) {
      populateSelect('filterKoreksiHarianBulan', currentData.filters.bulan.options, currentData.filters.bulan.value);
      populateSelect('filterKoreksiHarianTahun', currentData.filters.tahun.options, currentData.filters.tahun.value);
      populateSelect('filterKoreksiHarianMinggu', currentData.filters.minggu.options, currentData.filters.minggu.value);
    }
    if (!gajiHarianMasterData && !gajiHarianMasterLoading) {
      loadGajiHarianMaster(false);
    }
    if (!koreksiGajiHarianLoaded && !koreksiGajiHarianLoading) {
      loadKoreksiGajiHarian(false);
    }
    if (!driveGajiConfigLoaded && !driveGajiConfigLoading) {
      loadDriveGajiHarianConfig(false);
    } else {
      renderKoreksiDriveStatus();
    }
  } else if (activePageId === 'laporan-bulanan') {
    if (!perusahaanLoaded && !perusahaanLoading) {
      loadPerusahaanData(false);
    }
    if (!karyawanData) loadKaryawanData(false);
    if (!bulananData) {
      loadBulananData();
    } else {
      syncLaporanBulananPeriodFiltersFromBulananData();
    }
    if (!gajiBulananMasterLoading) {
      loadGajiBulananMaster(true);
    }
    if (!koreksiGajiBulananLoaded && !koreksiGajiBulananLoading) {
      loadKoreksiGajiBulanan(false);
    }
    if (!driveGajiConfigLoaded && !driveGajiConfigLoading) {
      loadDriveGajiHarianConfig(false);
    }
    renderLaporanGajiBulananTable();
  } else if (activePageId === 'laporan-harian') {
    if (!perusahaanLoaded && !perusahaanLoading) {
      loadPerusahaanData(false);
    } else {
      renderLaporanGajiKopSurat();
    }
    if (!karyawanData) loadKaryawanData(false);
    if (!currentData) {
      loadData();
    } else if (currentData.filters) {
      populateSelect('filterLaporanHarianBulan', currentData.filters.bulan.options, currentData.filters.bulan.value);
      populateSelect('filterLaporanHarianTahun', currentData.filters.tahun.options, currentData.filters.tahun.value);
      populateSelect('filterLaporanHarianMinggu', currentData.filters.minggu.options, currentData.filters.minggu.value);
    }
    if (!gajiHarianMasterLoading) loadGajiHarianMaster(true);
    if (!koreksiGajiHarianLoaded && !koreksiGajiHarianLoading) loadKoreksiGajiHarian(false);
    if (!driveGajiConfigLoaded && !driveGajiConfigLoading) {
      loadDriveGajiHarianConfig(false);
    } else {
      loadAndRenderLaporanGajiHarian(false);
    }
  } else if (activePageId === 'waktu-aktif-wa') {
    loadWaGajiActiveConfig(false);
  } else if (activePageId === 'edit-absen') {
    if (!karyawanData) {
      loadKaryawanData(false);
    } else {
      renderEditAbsenGrid();
    }
  } else if (activePageId === 'pengguna') {
    if (!penggunaData) {
      loadPenggunaData(true);
    } else {
      renderPenggunaGrid();
    }
  } else if (activePageId === 'setting') {
    switchSettingSubPage(activeSettingSubPage || 'perusahaan');
    if (!perusahaanLoaded && !perusahaanLoading) {
      loadPerusahaanData(false);
    } else if (perusahaanData) {
      populatePerusahaanForm(perusahaanData);
    }
    syncTemaUiControls();
    if (!karyawanData) loadKaryawanData(false);
    if (!currentData) {
      loadData();
    } else if (currentData.filters) {
      populateSelect('filterSettingBulan', currentData.filters.bulan.options, currentData.filters.bulan.value);
      populateSelect('filterSettingTahun', currentData.filters.tahun.options, currentData.filters.tahun.value);
      populateSelect('filterSettingMinggu', currentData.filters.minggu.options, currentData.filters.minggu.value);
    }
    if (!gajiHarianMasterData && !gajiHarianMasterLoading) loadGajiHarianMaster(false);
    if (!driveGajiConfigLoaded && !driveGajiConfigLoading) {
      loadDriveGajiHarianConfig(false);
    } else {
      renderKoreksiDriveStatus();
    }
  } else if (activePageId === 'absen-bulanan') {
    if (!bulananData) {
      loadBulananData();
    } else {
      renderBulananTableBody();
    }
  } else if (activePageId !== 'dashboard' && activePageId !== 'absen-harian') {
    document.getElementById('placeholderTitle').textContent = meta.title;
    document.getElementById('placeholderDesc').textContent = meta.desc;
  }

  if (window.innerWidth <= 860) {
    toggleSidebar(false);
  }
}

function openAbsenByBagian(bagian) {
  navigateTo('absen-harian');
  const sel = document.getElementById('filterBagian');
  if (sel) {
    sel.value = bagian || '';
    renderTableBody();
  }
}

function buildLemburRuleInfoHtml(normLemburRules, lemburRounding) {
  const inRoundChips = (lemburRounding || [])
    .filter(r => r.type === 'IN')
    .map(r => '<span class="lembur-round-chip">' + escapeHtml(r.minMinute + '-' + r.maxMinute + 'm: ' + r.pembulatan + ' (' + formatNumIndo(r.nilai) + ')') + '</span>')
    .join('');
  const outRoundChips = (lemburRounding || [])
    .filter(r => r.type === 'OUT')
    .map(r => '<span class="lembur-round-chip">' + escapeHtml(r.minMinute + '-' + r.maxMinute + 'm: ' + r.pembulatan + ' (' + formatNumIndo(r.nilai) + ')') + '</span>')
    .join('');

  let html = '';
  if (normLemburRules.length > 0) {
    html += '<div class="lembur-rule-bar"><span><strong>Rentang Pengali (DtJamLembur):</strong></span>'
      + normLemburRules.map(r =>
        '<span class="lembur-rule-chip">' + escapeHtml(r.rangeText) + ' (&times;' + escapeHtml(formatNumIndo(r.multiplier)) + ')</span>'
      ).join('')
      + '<span class="lembur-rule-chip" title="LPP dihitung s/d 08:00 memakai pengali baris pertama">LPP s/d 08:00 (&times;' + escapeHtml(formatNumIndo(normLemburRules[0].multiplier)) + ')</span>'
      + '</div>';
  } else {
    html += '<div class="lembur-rule-bar" style="color:#b91c1c;">Data rentang jam pada sheet <strong>DtJamLembur</strong> kosong / belum terbaca</div>';
  }

  if (inRoundChips || outRoundChips) {
    html += '<div class="lembur-rule-bar">'
      + (inRoundChips ? ('<span><strong>Pembulatan IN (LPP):</strong></span>' + inRoundChips) : '')
      + (inRoundChips && outRoundChips ? '<span style="margin:0 3px;color:#cbd5e1;">|</span>' : '')
      + (outRoundChips ? ('<span><strong>Out (LPS):</strong></span>' + outRoundChips) : '')
      + '</div>';
  }
  return html;
}

function renderDashboardModules() {
  const grid = document.getElementById('dashModulesGrid');
  if (!grid) return;
  const order = [
    'data-karyawan', 'gaji-bulanan', 'gaji-harian', 'gaji-direksi',
    'absen-bulanan', 'absen-harian', 'edit-absen',
    'koreksi-bulanan', 'koreksi-harian',
    'laporan-bulanan', 'laporan-harian', 'waktu-aktif-wa',
    'pengguna', 'setting'
  ].filter(id => !currentUser || hasMenuAccess(id));
  grid.innerHTML = order.map(id => {
    const m = PAGE_META[id];
    const tag = m.ready
      ? '<span class="status-tag ready">Aktif</span>'
      : '<span class="status-tag planned">Bertahap</span>';
    return '<button class="module-card" onclick="navigateTo(\'' + id + '\')">'
      + '<div class="module-card-top"><span class="module-card-title">' + escapeHtml(m.title) + '</span>' + tag + '</div>'
      + '<div class="module-card-desc">' + escapeHtml(m.desc) + '</div>'
      + '</button>';
  }).join('');
}

function renderDashboard(data) {
  if (!data) return;
  renderDashboardModules();

  const periodText = data.subtitle || 'Periode aktif';
  document.getElementById('dashPeriodLabel').textContent = 'Periode aktif: ' + periodText;

  const normRules = normalizeLemburRules(data.lemburRules);
  const rounding = Array.isArray(data.lemburRounding) ? data.lemburRounding : [];
  document.getElementById('dashLemburRuleInfo').innerHTML = buildLemburRuleInfoHtml(normRules, rounding);

  const rows = Array.isArray(data.rows) ? data.rows : [];
  const dayGroups = Array.isArray(data.dayGroups) ? data.dayGroups : [];
  const bagianCounts = {};
  const otRanking = [];

  let grandOtPoints = 0;
  let grandOtEmpCount = 0;
  let grandIzin = 0;
  let grandSakit = 0;
  let grandAlpha = 0;
  let grandTelatMenit = 0;

  rows.forEach((row, origIdx) => {
    const bag = row.bagian || 'Lainnya';
    bagianCounts[bag] = (bagianCounts[bag] || 0) + 1;

    let empOtPoints = 0;
    let empOtDays = 0;
    let cellCursor = 0;

    dayGroups.forEach(group => {
      const hasDailySubCols = group.subCols.some(sc => {
        const lbl = String(sc.label || '').trim().toUpperCase();
        return lbl === 'CIN' || lbl === 'C-IN' || lbl === 'COT' || lbl === 'C-OUT' || lbl === 'LPS' || lbl === 'LPP' || lbl === 'JLP' || lbl === 'JLS' || lbl === 'LP' || lbl === 'LS' || lbl === 'HM' || lbl === 'KET' || lbl === 'SH';
      });
      const isSummaryGroup = !hasDailySubCols && /total|rekap/i.test(String(group.title || ''));
      const extracted = extractDayVals(group, row, cellCursor);
      const dayVals = extracted.dayVals;
      cellCursor = extracted.nextCursor;

      if (isSummaryGroup) return;

      const ketRaw = (dayVals.KET && dayVals.KET !== '-') ? dayVals.KET : (dayVals.SH === '-' ? '' : dayVals.SH);
      const ketUpper = ketRaw.toUpperCase();
      if (ketUpper === 'I' || ketUpper === 'IZIN') grandIzin++;
      else if (ketUpper === 'S' || ketUpper === 'SAKIT') grandSakit++;
      else if (ketUpper === 'A' || ketUpper === 'ALPHA' || ketUpper === 'ALPA') grandAlpha++;

      const tlNum = parseNumIndo(dayVals.TL);
      if (tlNum !== null && tlNum > 0) grandTelatMenit += tlNum;

      const baseOtInfo = calculateDailyOvertime(dayVals, normRules, rounding);
      const isHolidayConv = isDayHolidayConvertedToLbr(group, row, dayVals, data && data.holidayMap);
      const otInfo = applyHolidayOvertimeConversion(baseOtInfo, isHolidayConv);
      if (otInfo.entries && otInfo.entries.length > 0) {
        empOtDays++;
        empOtPoints += otInfo.totalPoints;
      }
    });

    if (empOtPoints > 0 || empOtDays > 0) {
      grandOtPoints += empOtPoints;
      grandOtEmpCount++;
      otRanking.push({
        origIdx: origIdx,
        nama: row.nama,
        bagian: bag,
        days: empOtDays,
        points: empOtPoints
      });
    }
  });

  const bagianEntries = Object.keys(bagianCounts)
    .map(k => ({ name: k, count: bagianCounts[k] }))
    .sort((a, b) => b.count - a.count);

  // Isi 4 kartu KPI Dashboard
  document.getElementById('dashKpiKaryawan').textContent = (data.summary && data.summary.totalKaryawan && data.summary.totalKaryawan.value) || rows.length;
  document.getElementById('dashKpiBagianSub').textContent = bagianEntries.length + ' bagian aktif';
  document.getElementById('dashKpiLemburJam').textContent = formatNumIndo(grandOtPoints) + ' Jam';
  document.getElementById('dashKpiLemburSub').textContent = grandOtEmpCount + ' karyawan lembur periode ini';
  document.getElementById('dashKpiHadir').textContent = (data.summary && data.summary.rataRataHadir && data.summary.rataRataHadir.value) || '-';
  document.getElementById('dashKpiHadirSub').textContent = 'Rata-rata hari hadir / karyawan';
  document.getElementById('dashKpiAbsen').textContent = grandIzin + ' / ' + grandSakit + ' / ' + grandAlpha;
  document.getElementById('dashKpiTelatSub').textContent = 'Total terlambat: ' + formatNumIndo(grandTelatMenit) + ' menit';

  // Render Distribusi per Bagian
  const maxBag = bagianEntries.length > 0 ? bagianEntries[0].count : 1;
  const bagianWrap = document.getElementById('dashBagianBars');
  if (bagianEntries.length === 0) {
    bagianWrap.innerHTML = '<div style="font-size:12.5px; color:#64748b;">Belum ada data bagian.</div>';
  } else {
    bagianWrap.innerHTML = bagianEntries.map(b => {
      const pct = Math.max(8, Math.round((b.count / maxBag) * 100));
      return '<div class="bagian-bar-item" onclick="openAbsenByBagian(\'' + escapeHtml(b.name).replace(/'/g, '&#39;') + '\')" title="Klik untuk lihat Absen Harian bagian ' + escapeHtml(b.name) + '">'
        + '<div class="bagian-bar-meta"><span>' + escapeHtml(b.name) + '</span><span>' + b.count + ' orang</span></div>'
        + '<div class="bagian-bar-track"><div class="bagian-bar-fill" style="width:' + pct + '%;"></div></div>'
        + '</div>';
    }).join('');
  }

  // Render Top Lembur
  otRanking.sort((a, b) => b.points - a.points || b.days - a.days);
  const topList = otRanking.slice(0, 6);
  const topBody = document.getElementById('dashTopOtBody');
  if (topList.length === 0) {
    topBody.innerHTML = '<tr><td colspan="4" style="color:#64748b; text-align:center; padding:16px;">Tidak ada lembur pada periode ini.</td></tr>';
  } else {
    topBody.innerHTML = topList.map(item =>
      '<tr>'
      + '<td><span class="emp-name-link" onclick="openEmployeeModal(' + item.origIdx + ')">' + escapeHtml(item.nama) + '</span></td>'
      + '<td>' + escapeHtml(item.bagian) + '</td>'
      + '<td class="num">' + item.days + ' hari</td>'
      + '<td class="num"><span class="ot-total-badge">' + escapeHtml(formatNumIndo(item.points)) + ' Jam</span></td>'
      + '</tr>'
    ).join('');
  }
}

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function setLoading(show, message) {
  const overlay = document.getElementById('loadingOverlay');
  const text = document.getElementById('loadingText');
  if (message) text.textContent = message;
  overlay.classList.toggle('hidden', !show);
}

function showError(msg) {
  const el = document.getElementById('errorBanner');
  if (!msg) {
    el.style.display = 'none';
    el.textContent = '';
  } else {
    el.style.display = 'block';
    el.textContent = msg;
  }
}

function populateSelect(selectId, options, selectedValue) {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  const list = Array.isArray(options) ? options.slice() : [];
  if (selectedValue && list.indexOf(selectedValue) === -1) {
    list.unshift(selectedValue);
  }
  if (list.length === 0) {
    sel.innerHTML = '<option value="">-</option>';
    sel.disabled = true;
    return;
  }
  sel.disabled = false;
  sel.innerHTML = list
    .map(opt => {
      const isSelected = String(opt) === String(selectedValue) ? ' selected' : '';
      return '<option value="' + escapeHtml(opt) + '"' + isSelected + '>' + escapeHtml(opt) + '</option>';
    })
    .join('');
}

function populateBagianFilter(bagianList) {
  const sel = document.getElementById('filterBagian');
  const prevVal = sel.value;
  let html = '<option value="">Semua Bagian</option>';
  (bagianList || []).forEach(b => {
    const selected = b === prevVal ? ' selected' : '';
    html += '<option value="' + escapeHtml(b) + '"' + selected + '>' + escapeHtml(b) + '</option>';
  });
  sel.innerHTML = html;
}

function parseAttendanceKetCode(rawText) {
  const clean = String(rawText != null ? rawText : '').replace(/\s+/g, ' ').trim();
  if (!clean || clean === '-') return '-';
  const up = clean.toUpperCase();

  if (up === '1/2' || /^(?:IZIN|ISIN)\s*(?:1\/2|0[,.]5|SETENGAH)(?:\s*HARI)?$/i.test(clean) || (/1\/2/.test(clean) && /(?:IZIN|ISIN|HARI)/i.test(clean))) {
    return '1/2';
  }
  if (up === 'IT' || /^(?:IZIN|ISIN)\s*(?:TERLAMBAT|TELAT)$/i.test(clean)) {
    return 'It';
  }
  if (up === 'I' || up === 'IZIN' || up === 'ISIN') {
    return 'I';
  }
  if (up === 'A' || up === 'ALPA' || up === 'ALPHA') {
    return 'A';
  }
  if (up === 'S' || up === 'SAKIT') {
    return 'S';
  }
  if (up === 'T' || up === 'TUGAS' || /^TUGAS\s+LUAR$/i.test(clean) || /^DINAS(?:\s+LUAR)?$/i.test(clean)) {
    return 'T';
  }
  if (up === 'C' || up === 'CUTI') {
    return 'C';
  }
  return '-';
}

function buildKetCellObject(ketCode) {
  const v = ketCode && ketCode !== '-' ? ketCode : '-';
  if (v === 'I') return { v: 'I', bg: '#ebd94e', fg: '#1e293b', bold: true };
  if (v === 'A') return { v: 'A', bg: '#fca5a5', fg: '#7f1d1d', bold: true };
  if (v === 'S') return { v: 'S', bg: '#ffb59f', fg: '#1e293b', bold: true };
  if (v === 'T') return { v: 'T', bg: '#bae6fd', fg: '#0c4a6e', bold: true };
  if (v === '1/2') return { v: '1/2', bg: '#fed7aa', fg: '#7c2d12', bold: true };
  if (v === 'It') return { v: 'It', bg: '#e9d5ff', fg: '#581c87', bold: true };
  if (v === 'C') return { v: 'C', bg: '#a7f3d0', fg: '#065f46', bold: true };
  return { v: v, bg: '', fg: '' };
}

function mapCanonicalAttendanceSubCol(rawLabel, hasExplicitHm) {
  const up = String(rawLabel || '').trim().toUpperCase();
  if (up === 'LP' || up === 'JLP' || up === 'LPP') return 'LP';
  if (up === 'C-IN' || up === 'CIN' || up === 'CHECK IN') return 'C-IN';
  if (up === 'C-OUT' || up === 'COT' || up === 'CHECK OUT') return 'C-OUT';
  if (up === 'LS' || up === 'JLS' || up === 'LPS') return 'LS';
  if (up === 'LBR' || up === 'LEMBUR' || up === 'JAM LEMBUR') return 'LBR';
  if (up === 'HM' || up === 'SH') return 'HM';
  if (up === 'KET' || up === 'KETERANGAN') return hasExplicitHm ? 'KET' : 'HM';
  if (up === 'TL') return 'TL';
  return up;
}

function extractYmdFromAttendanceGroup(group) {
  if (!group) return '';
  if (group.ymd && /^\d{4}-\d{2}-\d{2}$/.test(String(group.ymd).trim())) {
    return String(group.ymd).trim();
  }
  const m = String(group.title || '').match(/(\d{2})-(\d{2})-(\d{4})/);
  return m ? (m[3] + '-' + m[2] + '-' + m[1]) : '';
}

function isYmdSunday(ymd) {
  const m = String(ymd || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return false;
  const dt = new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
  return dt.getDay() === 0;
}

function getKnownHolidayMap() {
  const merged = {};
  if (currentData && currentData.holidayMap && typeof currentData.holidayMap === 'object') {
    Object.assign(merged, currentData.holidayMap);
  }
  if (bulananData && bulananData.holidayMap && typeof bulananData.holidayMap === 'object') {
    Object.assign(merged, bulananData.holidayMap);
  }
  return merged;
}

function isDateSundayOrHoliday(ymd, holidayMap) {
  if (!ymd) return false;
  if (isYmdSunday(ymd)) return true;
  const map = holidayMap || getKnownHolidayMap();
  return Boolean(map && map[ymd]);
}

function normalizeAttendanceDatasetFormat(data, options) {
  if (!data || !Array.isArray(data.dayGroups)) return data;
  const isBulanan = Boolean(options && options.isBulanan);

  const TARGET_ORDER = ['LP', 'C-IN', 'C-OUT', 'LS', 'LBR', 'HM', 'KET', 'TL'];
  const LEGACY7_SLOTS = ['LP', 'C-IN', 'C-OUT', 'LS', 'HM', 'KET', 'TL'];
  const LEGACY6_SLOTS = ['LP', 'C-IN', 'C-OUT', 'LS', 'HM', 'TL'];

  const normLemburRules = normalizeLemburRules(data.lemburRules);
  const lemburRounding = Array.isArray(data.lemburRounding) ? data.lemburRounding : [];
  const holidayMap = (data && data.holidayMap && typeof data.holidayMap === 'object') ? data.holidayMap : {};

  const groupPlans = data.dayGroups.map(group => {
    const subCols = (group && Array.isArray(group.subCols)) ? group.subCols : [];
    const hasExplicitHm = subCols.some(sc => {
      const u = String((sc && sc.label) || '').trim().toUpperCase();
      return u === 'HM' || u === 'SH';
    });
    const mappedSlots = subCols.map(sc => mapCanonicalAttendanceSubCol(sc && sc.label, hasExplicitHm));
    const slotOffsets = {};
    mappedSlots.forEach((slot, idx) => {
      if (slotOffsets[slot] === undefined) slotOffsets[slot] = idx;
    });
    const isEightCol = subCols.length === 8 && TARGET_ORDER.every(k => slotOffsets[k] !== undefined);
    const isLegacySevenCol = !isEightCol && subCols.length === 7 && LEGACY7_SLOTS.every(k => slotOffsets[k] !== undefined);
    const isLegacySixCol = !isEightCol && !isLegacySevenCol && subCols.length === 6 && LEGACY6_SLOTS.every(k => slotOffsets[k] !== undefined);
    const groupYmd = extractYmdFromAttendanceGroup(group);
    const isHolidayOrSunday = Boolean((group && (group.isSunday || group.isHoliday)) || isDateSundayOrHoliday(groupYmd, holidayMap));
    return {
      subCols: subCols,
      mappedSlots: mappedSlots,
      slotOffsets: slotOffsets,
      isEightCol: isEightCol,
      isLegacySevenCol: isLegacySevenCol,
      isLegacySixCol: isLegacySixCol,
      isHolidayOrSunday: isHolidayOrSunday
    };
  });

  if (Array.isArray(data.rows)) {
    data.rows.forEach(row => {
      if (!row || !Array.isArray(row.cells)) return;
      const isSecurityRow = isSecurityBagian(row.bagian);
      const isSecurityBulananRow = isBulanan && isSecurityRow;
      const newCells = [];
      let cursor = 0;

      groupPlans.forEach(plan => {
        const len = plan.subCols.length;
        const origSlice = row.cells.slice(cursor, cursor + len);
        cursor += len;

        if (!plan.isEightCol && !plan.isLegacySevenCol && !plan.isLegacySixCol) {
          origSlice.forEach(c => newCells.push(c || { v: '-', bg: '', fg: '' }));
          return;
        }

        const getRaw = function (slotKey) {
          const idx = plan.slotOffsets[slotKey];
          if (idx === undefined || !origSlice[idx]) return '-';
          const s = String(origSlice[idx].v != null ? origSlice[idx].v : '').trim();
          return s || '-';
        };

        const lpVal = formatTimeCellDisplay(getRaw('LP'));
        const cinVal = formatTimeCellDisplay(getRaw('C-IN'));
        const coutVal = formatTimeCellDisplay(getRaw('C-OUT'));
        const lsVal = formatTimeCellDisplay(getRaw('LS'));
        const hasAnyTime = isFilledValue(lpVal) || isFilledValue(cinVal) || isFilledValue(coutVal) || isFilledValue(lsVal);

        const lbrIdx = plan.slotOffsets['LBR'];
        const origLbrCell = (lbrIdx !== undefined && origSlice[lbrIdx]) ? origSlice[lbrIdx] : null;
        const isManualLbr = Boolean(origLbrCell && origLbrCell.manual);
        const manualLbrNum = isManualLbr ? parseNumIndo(origLbrCell.v) : null;
        const hasValidManualLbr = isManualLbr && manualLbrNum !== null && manualLbrNum >= 0;

        let lbrVal = '-';
        let baseOtPoints = 0;
        let hasBaseOtEntry = false;
        if (hasValidManualLbr) {
          lbrVal = formatNumIndo(manualLbrNum);
        } else if (normLemburRules.length > 0) {
          const otInfo = calculateDailyOvertime({ LPP: lpVal, LPS: lsVal }, normLemburRules, lemburRounding);
          if (otInfo && otInfo.entries && otInfo.entries.length > 0) {
            hasBaseOtEntry = true;
            baseOtPoints = otInfo.totalPoints || 0;
            lbrVal = formatNumIndo(baseOtPoints);
          }
        } else if (plan.isEightCol) {
          const rawLbr = getRaw('LBR');
          if (rawLbr && rawLbr !== '-') lbrVal = rawLbr;
        }

        const rawHm = getRaw('HM');
        const rawKet = (plan.isEightCol || plan.isLegacySevenCol) ? getRaw('KET') : '-';

        let ketVal = rawKet !== '-' ? parseAttendanceKetCode(rawKet) : '-';
        if (ketVal === '-' && rawKet !== '-' && !/^-?\d+(?:[.,]\d+)?$/.test(rawKet)) {
          ketVal = rawKet;
        }

        let hmVal = '-';
        if (rawHm && rawHm !== '-') {
          if (/^-?\d+(?:[.,]\d+)?$/.test(rawHm)) {
            const num = parseFloat(rawHm.replace(',', '.'));
            hmVal = !isNaN(num) ? formatNumIndo(num) : rawHm;
          } else {
            const ketFromHm = parseAttendanceKetCode(rawHm);
            if (ketVal === '-' && ketFromHm !== '-') {
              ketVal = ketFromHm;
            }
            hmVal = ketFromHm === 'A' ? '-' : '1';
          }
        } else if (ketVal !== '-' && ketVal !== 'A') {
          hmVal = '1';
        }

        if (ketVal === 'A') {
          hmVal = '-';
        }

        let hmNum = parseNumIndo(hmVal);
        const isNonWorkingKet = ketVal === 'A' || ketVal === 'I' || ketVal === 'S' || ketVal === 'C' || ketVal === '1/2';
        const isSecurityExcludedKet = ketVal === 'A' || ketVal === 'S' || ketVal === 'I' || ketVal === '1/2';
        const prevLbrNum = plan.isEightCol ? parseNumIndo(getRaw('LBR')) : null;

        if (isSecurityRow) {
          if (isSecurityExcludedKet) {
            hmVal = '-';
            hmNum = null;
          } else if (hasAnyTime || (hmNum !== null && hmNum > 0)) {
            hmVal = '1';
            hmNum = 1;
          }
        } else if (plan.isHolidayOrSunday && !isNonWorkingKet) {
          const hadHolidayPresence = hasAnyTime || (hmNum !== null && hmNum > 0) || (prevLbrNum !== null && prevLbrNum > 0);
          if (hadHolidayPresence) {
            hmVal = '-';
            hmNum = null;
            if (!hasValidManualLbr) {
              const holidayTotal = (hasBaseOtEntry && baseOtPoints > 0) ? ((baseOtPoints * 2) + 12) : 12;
              lbrVal = formatNumIndo(holidayTotal);
            }
          }
        }

        const rawTl = getRaw('TL');
        let tlVal = rawTl;
        if (isSecurityBulananRow) {
          tlVal = '-';
        } else if (hasAnyTime) {
          if (!tlVal || tlVal === '-') tlVal = '0';
        } else if (ketVal !== '-' || hmVal === '-') {
          if (!tlVal || tlVal === '0') tlVal = '-';
        } else if (hmNum !== null && hmNum > 0) {
          if (!tlVal || tlVal === '-') tlVal = '0';
        } else {
          if (!tlVal || tlVal === '0') tlVal = '-';
        }

        newCells.push({ v: lpVal, bg: '', fg: '' });
        newCells.push({ v: cinVal, bg: '', fg: '' });
        newCells.push({ v: coutVal, bg: '', fg: '' });
        newCells.push({ v: lsVal, bg: '', fg: '' });
        newCells.push(hasValidManualLbr ? { v: lbrVal, bg: '', fg: '', manual: true } : { v: lbrVal, bg: '', fg: '' });
        newCells.push({ v: hmVal, bg: '', fg: '' });
        newCells.push(buildKetCellObject(ketVal));
        newCells.push({ v: tlVal, bg: '', fg: '' });
      });

      if (cursor < row.cells.length) {
        for (let rem = cursor; rem < row.cells.length; rem++) {
          newCells.push(row.cells[rem]);
        }
      }
      row.cells = newCells;
    });
  }

  data.dayGroups.forEach((group, idx) => {
    const plan = groupPlans[idx];
    if (!group || !plan) return;
    if (plan.isEightCol || plan.isLegacySevenCol || plan.isLegacySixCol) {
      group.subCols = TARGET_ORDER.map((lbl, i) => ({ index: i, label: lbl }));
    }
  });

  return data;
}

function renderAll(data) {
  if (!data || data.error) {
    showError((data && data.error) || 'Gagal memuat data absensi.');
    return;
  }
  showError('');
  normalizeAttendanceDatasetFormat(data);
  currentData = data;

  syncTopbarForPage();
  document.getElementById('lastUpdated').textContent = 'Terakhir diperbarui: ' + (data.updatedAt || '-');

  populateSelect('filterBulan', data.filters.bulan.options, data.filters.bulan.value);
  populateSelect('filterTahun', data.filters.tahun.options, data.filters.tahun.value);
  populateSelect('filterMinggu', data.filters.minggu.options, data.filters.minggu.value);
  populateSelect('filterGajiHarianBulan', data.filters.bulan.options, data.filters.bulan.value);
  populateSelect('filterGajiHarianTahun', data.filters.tahun.options, data.filters.tahun.value);
  populateSelect('filterGajiHarianMinggu', data.filters.minggu.options, data.filters.minggu.value);
  populateSelect('filterKoreksiHarianBulan', data.filters.bulan.options, data.filters.bulan.value);
  populateSelect('filterKoreksiHarianTahun', data.filters.tahun.options, data.filters.tahun.value);
  populateSelect('filterKoreksiHarianMinggu', data.filters.minggu.options, data.filters.minggu.value);
  populateSelect('filterLaporanHarianBulan', data.filters.bulan.options, data.filters.bulan.value);
  populateSelect('filterLaporanHarianTahun', data.filters.tahun.options, data.filters.tahun.value);
  populateSelect('filterLaporanHarianMinggu', data.filters.minggu.options, data.filters.minggu.value);
  populateSelect('filterSettingBulan', data.filters.bulan.options, data.filters.bulan.value);
  populateSelect('filterSettingTahun', data.filters.tahun.options, data.filters.tahun.value);
  populateSelect('filterSettingMinggu', data.filters.minggu.options, data.filters.minggu.value);
  populateBagianFilter(data.bagianList);

  renderTableHead(data.dayGroups);
  renderTableBody();
  renderDashboard(data);

  if (pendingGajiHarianEmpIdx !== null) {
    const targetIdx = pendingGajiHarianEmpIdx;
    pendingGajiHarianEmpIdx = null;
    openGajiHarianAbsenModal(targetIdx);
  }

  if (pendingGajiSlipEmpIdx !== null) {
    const slipIdx = pendingGajiSlipEmpIdx;
    pendingGajiSlipEmpIdx = null;
    openGajiHarianSlipModal(slipIdx);
  } else if (activeGajiSlipEmpIdx !== null) {
    renderGajiHarianSlipModal();
  }

  if (pendingKoreksiEmpIdx !== null) {
    const khIdx = pendingKoreksiEmpIdx;
    pendingKoreksiEmpIdx = null;
    openKoreksiGajiHarianModal(khIdx);
  } else if (activeKoreksiEmpIdx !== null) {
    renderKoreksiGajiHarianModal();
  }

  if (karyawanData) {
    renderGajiHarianGrid();
    renderKoreksiHarianGrid();
  }
  renderKoreksiDriveStatus();
  if (activePageId === 'laporan-harian') {
    loadAndRenderLaporanGajiHarian(false);
  } else {
    renderLaporanGajiHarianTable();
  }
}

function populateBulananBagianFilter(bagianList) {
  const sel = document.getElementById('filterBulananBagian');
  const prevVal = sel.value;
  let html = '<option value="">Semua Bagian</option>';
  (bagianList || []).forEach(b => {
    const selected = b === prevVal ? ' selected' : '';
    html += '<option value="' + escapeHtml(b) + '"' + selected + '>' + escapeHtml(b) + '</option>';
  });
  sel.innerHTML = html;
}

function renderBulananAll(data) {
  if (!data || data.error) {
    showError((data && data.error) || 'Gagal memuat data absensi bulanan.');
    return;
  }
  showError('');
  normalizeAttendanceDatasetFormat(data, { isBulanan: true });
  bulananData = data;

  syncTopbarForPage();
  document.getElementById('lastBulananUpdated').textContent = 'Terakhir diperbarui: ' + (data.updatedAt || '-');

  populateSelect('filterBulananBulan', data.filters.bulan.options, data.filters.bulan.value);
  populateSelect('filterBulananTahun', data.filters.tahun.options, data.filters.tahun.value);

  const extractYmdFromDayTitle = function (title) {
    const m = String(title || '').match(/(\d{2})-(\d{2})-(\d{4})/);
    return m ? (m[3] + '-' + m[2] + '-' + m[1]) : '';
  };
  const startDateVal = (data.filters && data.filters.startDate)
    || (Array.isArray(data.dayGroups) && data.dayGroups.length > 0 ? extractYmdFromDayTitle(data.dayGroups[0].title) : '');
  const endDateVal = (data.filters && data.filters.endDate)
    || (Array.isArray(data.dayGroups) && data.dayGroups.length > 0 ? extractYmdFromDayTitle(data.dayGroups[data.dayGroups.length - 1].title) : '');
  const startDateEl = document.getElementById('filterBulananStartDate');
  const endDateEl = document.getElementById('filterBulananEndDate');
  if (startDateEl && startDateVal) startDateEl.value = startDateVal;
  if (endDateEl && endDateVal) endDateEl.value = endDateVal;

  const mingguOpts = (data.filters && data.filters.minggu && data.filters.minggu.options) || [];
  const mingguVal = (data.filters && data.filters.minggu && data.filters.minggu.value) || '';
  const mingguWrap = document.getElementById('filterBulananMingguWrap');
  if (mingguWrap) {
    mingguWrap.style.display = (mingguOpts.length > 0 || mingguVal) ? 'flex' : 'none';
  }
  populateSelect('filterBulananMinggu', mingguOpts, mingguVal);
  populateBulananBagianFilter(data.bagianList);

  renderBulananTableHead(data.dayGroups);
  renderBulananTableBody();
  syncGajiBulananPeriodFilters();
  syncKoreksiBulananPeriodFilters();
  renderKoreksiBulananGrid();
  if (pendingKoreksiBulananEmpIdx !== null) {
    const kbIdx = pendingKoreksiBulananEmpIdx;
    pendingKoreksiBulananEmpIdx = null;
    openKoreksiGajiBulananModal(kbIdx);
  } else if (activeKoreksiBulananEmpIdx !== null) {
    renderKoreksiGajiBulananModal();
  }
  syncLaporanBulananPeriodFiltersFromBulananData();
  renderLaporanGajiBulananTable();
}

const BAGIAN_COL_HIDE_STORAGE_PREFIX = 'absen_hide_bagian_col_';

function isBagianColumnHidden(mode) {
  const key = BAGIAN_COL_HIDE_STORAGE_PREFIX + (mode === 'bulanan' ? 'bulanan' : 'harian');
  try {
    return localStorage.getItem(key) === '1';
  } catch (e) {
    return false;
  }
}

function applyBagianColumnVisibility(mode) {
  const isBulanan = mode === 'bulanan';
  const hidden = isBagianColumnHidden(isBulanan ? 'bulanan' : 'harian');
  const tableEl = document.getElementById(isBulanan ? 'attendanceBulananTable' : 'attendanceTable');
  const btnEl = document.getElementById(isBulanan ? 'btnToggleBulananBagian' : 'btnToggleHarianBagian');

  if (tableEl) {
    tableEl.classList.toggle('hide-bagian-col', hidden);
    const groupTh = tableEl.querySelector('thead th.sticky-group-info');
    if (groupTh) {
      groupTh.colSpan = hidden ? 2 : 3;
    }
  }

  if (btnEl) {
    btnEl.classList.toggle('is-hidden-state', hidden);
    btnEl.innerHTML = hidden
      ? '&#x1F441; <span class="toggle-col-label">Tampilkan Bagian</span>'
      : '&#x1F441; <span class="toggle-col-label">Sembunyikan Bagian</span>';
    btnEl.title = hidden
      ? 'Tampilkan kembali kolom Bagian pada tabel'
      : 'Sembunyikan kolom Bagian agar area tanggal lebih luas';
  }
}

function toggleBagianColumn(mode) {
  const normMode = mode === 'bulanan' ? 'bulanan' : 'harian';
  const nextHidden = !isBagianColumnHidden(normMode);
  try {
    localStorage.setItem(BAGIAN_COL_HIDE_STORAGE_PREFIX + normMode, nextHidden ? '1' : '0');
  } catch (e) { /* abaikan jika storage diblokir */ }
  applyBagianColumnVisibility(normMode);
}

function renderBulananTableHead(dayGroups) {
  const hidden = isBagianColumnHidden('bulanan');
  let row1 = '<tr class="row-group">';
  row1 += '<th colspan="' + (hidden ? '2' : '3') + '" class="sticky-group-info">INFORMASI KARYAWAN</th>';
  dayGroups.forEach(group => {
    const tip = group.isHoliday
      ? ('Hari Libur Nasional: ' + (group.holidayName || 'Libur Nasional') + ' (HM diganti LBR 12 Jam; jika lembur: LBR×2+12; Security tetap HM 1)')
      : (group.isSunday ? 'Hari Minggu (HM diganti LBR 12 Jam; jika lembur: LBR×2+12; Security tetap HM 1)' : '');
    const titleAttr = tip ? ' title="' + escapeHtml(tip) + '"' : '';
    row1 += '<th colspan="' + group.subCols.length + '" class="day-divider"' + titleAttr + '>' + escapeHtml(group.title) + '</th>';
  });
  row1 += '</tr>';

  let row2 = '<tr class="row-sub">';
  row2 += '<th class="col-no sticky-corner">No</th>';
  row2 += '<th class="col-nama sticky-corner"><div class="th-col-flex"><span>Nama Karyawan</span><button type="button" class="th-bagian-toggle th-bagian-show-btn" onclick="toggleBagianColumn(\'bulanan\')" title="Tampilkan kolom Bagian">+ Bagian</button></div></th>';
  row2 += '<th class="col-bagian sticky-corner"><div class="th-col-flex"><span>Bagian</span><button type="button" class="th-bagian-toggle" onclick="toggleBagianColumn(\'bulanan\')" title="Sembunyikan kolom Bagian">&laquo;</button></div></th>';

  dayGroups.forEach(group => {
    group.subCols.forEach((sc, idx) => {
      const dividerClass = idx === 0 ? ' day-divider' : '';
      row2 += '<th class="' + dividerClass + '">' + escapeHtml(sc.label) + '</th>';
    });
  });
  row2 += '</tr>';

  document.getElementById('tableBulananHead').innerHTML = row1 + row2;
  applyBagianColumnVisibility('bulanan');
}

function renderBulananTableBody() {
  if (!bulananData) return;

  const bagianFilter = document.getElementById('filterBulananBagian').value.trim().toLowerCase();
  const keyword = document.getElementById('searchBulananNama').value.trim().toLowerCase();

  const dayStartIndices = {};
  const timeColIndices = {};
  const tlColIndices = {};
  let cursor = 0;
  bulananData.dayGroups.forEach(g => {
    dayStartIndices[cursor] = true;
    g.subCols.forEach(sc => {
      const lbl = String(sc.label || '').trim().toUpperCase();
      if (lbl === 'CIN' || lbl === 'C-IN' || lbl === 'COT' || lbl === 'C-OUT' || lbl === 'LPP' || lbl === 'LPS' || lbl === 'JLP' || lbl === 'JLS' || lbl === 'LP' || lbl === 'LS') {
        timeColIndices[cursor] = true;
      } else if (lbl === 'TL' || lbl === 'TELAT' || lbl === 'TERLAMBAT') {
        tlColIndices[cursor] = true;
      }
      cursor++;
    });
  });

  const filteredRows = bulananData.rows
    .map((row, origIdx) => ({ row: row, origIdx: origIdx }))
    .filter(item => {
      const row = item.row;
      if (bagianFilter && row.bagian.toLowerCase() !== bagianFilter) return false;
      if (keyword) {
        const matchNama = row.nama.toLowerCase().indexOf(keyword) !== -1;
        const matchBagian = row.bagian.toLowerCase().indexOf(keyword) !== -1;
        if (!matchNama && !matchBagian) return false;
      }
      return true;
    });

  const sortMode = (document.getElementById('filterBulananSort') && document.getElementById('filterBulananSort').value) || 'default';
  if (sortMode === 'az' || sortMode === 'za') {
    filteredRows.sort(function (a, b) {
      const na = String((a.row && a.row.nama) || '').trim();
      const nb = String((b.row && b.row.nama) || '').trim();
      const cmp = na.localeCompare(nb, 'id', { sensitivity: 'base' });
      return sortMode === 'za' ? -cmp : cmp;
    });
  }

  if (filteredRows.length === 0) {
    const totalCols = 3 + cursor;
    document.getElementById('tableBulananBody').innerHTML =
      '<tr><td colspan="' + totalCols + '" style="padding: 28px; color: #64748b; text-align: center;">Tidak ada data karyawan yang sesuai filter.</td></tr>';
  } else {
    const htmlRows = filteredRows.map((item, displayIdx) => {
      const row = item.row;
      const displayNo = (sortMode === 'az' || sortMode === 'za') ? String(displayIdx + 1) : row.no;
      let tr = '<tr>';
      tr += '<td class="col-no">' + escapeHtml(displayNo) + '</td>';
      tr += '<td class="col-nama" title="Klik untuk lihat ringkasan: ' + escapeHtml(row.nama) + '">'
        + '<span class="emp-name-link" onclick="openEmployeeModal(' + item.origIdx + ', \'bulanan\')">' + escapeHtml(row.nama) + '</span>'
        + '</td>';
      tr += '<td class="col-bagian" title="' + escapeHtml(row.bagian) + '">' + escapeHtml(row.bagian) + '</td>';

      const isSecurityRow = isSecurityBagian(row.bagian);
      row.cells.forEach((cell, idx) => {
        const dividerClass = dayStartIndices[idx] ? ' day-divider' : '';
        const boldClass = cell.bold ? ' status-bold' : '';
        const isDefaultWhite = !cell.bg || cell.bg.toLowerCase() === '#ffffff';
        const styleParts = [];
        if (!isDefaultWhite) styleParts.push('background-color:' + cell.bg);
        if (cell.fg) styleParts.push('color:' + cell.fg);
        const styleAttr = styleParts.length ? ' style="' + styleParts.join(';') + '"' : '';
        const displayVal = (isSecurityRow && tlColIndices[idx])
          ? '-'
          : (timeColIndices[idx] ? formatTimeCellDisplay(cell.v) : (cell.v || '-'));
        tr += '<td class="data-cell' + dividerClass + boldClass + '"' + styleAttr + '>' + escapeHtml(displayVal) + '</td>';
      });

      tr += '</tr>';
      return tr;
    });

    document.getElementById('tableBulananBody').innerHTML = htmlRows.join('');
  }

  document.getElementById('rowBulananCounter').textContent =
    'Menampilkan ' + filteredRows.length + ' dari ' + bulananData.rows.length + ' karyawan';
}

function renderTableHead(dayGroups) {
  const hidden = isBagianColumnHidden('harian');
  let row1 = '<tr class="row-group">';
  row1 += '<th colspan="' + (hidden ? '2' : '3') + '" class="sticky-group-info">INFORMASI KARYAWAN</th>';
  dayGroups.forEach(group => {
    const tip = group.isHoliday
      ? ('Hari Libur Nasional: ' + (group.holidayName || 'Libur Nasional') + ' (HM diganti LBR 12 Jam; jika lembur: LBR×2+12; Security tetap HM 1)')
      : (group.isSunday ? 'Hari Minggu (HM diganti LBR 12 Jam; jika lembur: LBR×2+12; Security tetap HM 1)' : '');
    const titleAttr = tip ? ' title="' + escapeHtml(tip) + '"' : '';
    row1 += '<th colspan="' + group.subCols.length + '" class="day-divider"' + titleAttr + '>' + escapeHtml(group.title) + '</th>';
  });
  row1 += '</tr>';

  let row2 = '<tr class="row-sub">';
  row2 += '<th class="col-no sticky-corner">No</th>';
  row2 += '<th class="col-nama sticky-corner"><div class="th-col-flex"><span>Nama Karyawan</span><button type="button" class="th-bagian-toggle th-bagian-show-btn" onclick="toggleBagianColumn(\'harian\')" title="Tampilkan kolom Bagian">+ Bagian</button></div></th>';
  row2 += '<th class="col-bagian sticky-corner"><div class="th-col-flex"><span>Bagian</span><button type="button" class="th-bagian-toggle" onclick="toggleBagianColumn(\'harian\')" title="Sembunyikan kolom Bagian">&laquo;</button></div></th>';

  dayGroups.forEach(group => {
    group.subCols.forEach((sc, idx) => {
      const dividerClass = idx === 0 ? ' day-divider' : '';
      row2 += '<th class="' + dividerClass + '">' + escapeHtml(sc.label) + '</th>';
    });
  });
  row2 += '</tr>';

  document.getElementById('tableHead').innerHTML = row1 + row2;
  applyBagianColumnVisibility('harian');
}

function renderTableBody() {
  if (!currentData) return;

  const bagianFilter = document.getElementById('filterBagian').value.trim().toLowerCase();
  const keyword = document.getElementById('searchNama').value.trim().toLowerCase();

  const dayStartIndices = {};
  const timeColIndices = {};
  let cursor = 0;
  currentData.dayGroups.forEach(g => {
    dayStartIndices[cursor] = true;
    g.subCols.forEach(sc => {
      const lbl = String(sc.label || '').trim().toUpperCase();
      if (lbl === 'CIN' || lbl === 'C-IN' || lbl === 'COT' || lbl === 'C-OUT' || lbl === 'LPP' || lbl === 'LPS' || lbl === 'JLP' || lbl === 'JLS' || lbl === 'LP' || lbl === 'LS') {
        timeColIndices[cursor] = true;
      }
      cursor++;
    });
  });

  const filteredRows = currentData.rows
    .map((row, origIdx) => ({ row: row, origIdx: origIdx }))
    .filter(item => {
      const row = item.row;
      if (bagianFilter && row.bagian.toLowerCase() !== bagianFilter) return false;
      if (keyword) {
        const matchNama = row.nama.toLowerCase().indexOf(keyword) !== -1;
        const matchBagian = row.bagian.toLowerCase().indexOf(keyword) !== -1;
        if (!matchNama && !matchBagian) return false;
      }
      return true;
    });

  const sortMode = (document.getElementById('filterHarianSort') && document.getElementById('filterHarianSort').value) || 'default';
  if (sortMode === 'az' || sortMode === 'za') {
    filteredRows.sort(function (a, b) {
      const na = String((a.row && a.row.nama) || '').trim();
      const nb = String((b.row && b.row.nama) || '').trim();
      const cmp = na.localeCompare(nb, 'id', { sensitivity: 'base' });
      return sortMode === 'za' ? -cmp : cmp;
    });
  }

  if (filteredRows.length === 0) {
    const totalCols = 3 + cursor;
    document.getElementById('tableBody').innerHTML =
      '<tr><td colspan="' + totalCols + '" style="padding: 28px; color: #64748b; text-align: center;">Tidak ada data karyawan yang sesuai filter.</td></tr>';
  } else {
    const htmlRows = filteredRows.map((item, displayIdx) => {
      const row = item.row;
      const displayNo = (sortMode === 'az' || sortMode === 'za') ? String(displayIdx + 1) : row.no;
      let tr = '<tr>';
      tr += '<td class="col-no">' + escapeHtml(displayNo) + '</td>';
      tr += '<td class="col-nama" title="Klik untuk lihat ringkasan: ' + escapeHtml(row.nama) + '">'
        + '<span class="emp-name-link" onclick="openEmployeeModal(' + item.origIdx + ')">' + escapeHtml(row.nama) + '</span>'
        + '</td>';
      tr += '<td class="col-bagian" title="' + escapeHtml(row.bagian) + '">' + escapeHtml(row.bagian) + '</td>';

      row.cells.forEach((cell, idx) => {
        const dividerClass = dayStartIndices[idx] ? ' day-divider' : '';
        const boldClass = cell.bold ? ' status-bold' : '';
        const isDefaultWhite = !cell.bg || cell.bg.toLowerCase() === '#ffffff';
        const styleParts = [];
        if (!isDefaultWhite) styleParts.push('background-color:' + cell.bg);
        if (cell.fg) styleParts.push('color:' + cell.fg);
        const styleAttr = styleParts.length ? ' style="' + styleParts.join(';') + '"' : '';
        const displayVal = timeColIndices[idx] ? formatTimeCellDisplay(cell.v) : (cell.v || '-');
        tr += '<td class="data-cell' + dividerClass + boldClass + '"' + styleAttr + '>' + escapeHtml(displayVal) + '</td>';
      });

      tr += '</tr>';
      return tr;
    });

    document.getElementById('tableBody').innerHTML = htmlRows.join('');
  }

  document.getElementById('rowCounter').textContent =
    'Menampilkan ' + filteredRows.length + ' dari ' + currentData.rows.length + ' karyawan';
}

function isFilledValue(val) {
  const s = String(val || '').trim();
  return s !== '' && s !== '-' && s !== '0' && s !== '00:00';
}

function parseNumIndo(val) {
  const s = String(val || '').trim().replace(',', '.');
  if (!s || isNaN(s)) return null;
  return parseFloat(s);
}

function formatNumIndo(num) {
  if (Math.abs(num - Math.round(num)) < 0.001) return String(Math.round(num));
  const rounded = Math.round(num * 100) / 100;
  return String(rounded).replace('.', ',');
}

function formatTimeCellDisplay(val) {
  const s = String(val || '').trim();
  if (!s || s === '-') return '-';
  if (/^0[,.]\d+$/.test(s)) {
    const frac = parseFloat(s.replace(',', '.'));
    if (!isNaN(frac) && frac > 0 && frac < 1) {
      const totalMin = Math.round(frac * 1440);
      return formatClockMin(totalMin);
    }
  }
  const m = s.match(/^(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?\s*(AM|PM)?$/i);
  if (m) {
    let hh = parseInt(m[1], 10);
    const mm = parseInt(m[2], 10);
    const ampm = m[4] ? m[4].toUpperCase() : '';
    if (ampm === 'PM' && hh < 12) hh += 12;
    if (ampm === 'AM' && hh === 12) hh = 0;
    if (hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59) {
      return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
    }
  }
  return s;
}

function formatTimeInputHm(val) {
  const formatted = formatTimeCellDisplay(val);
  return /^\d{2}:\d{2}$/.test(formatted) ? formatted : '';
}

function parseTimeMinutes(val) {
  if (!isFilledValue(val)) return null;
  const s = String(val).trim();
  // Tangani angka desimal pecahan hari dari Google Sheets (misal 0,324837963 -> 07:48)
  if (/^0[,.]\d+$/.test(s)) {
    const frac = parseFloat(s.replace(',', '.'));
    if (!isNaN(frac) && frac > 0 && frac < 1) {
      return Math.round(frac * 1440) % 1440;
    }
  }
  const m = s.match(/^(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?\s*(AM|PM)?$/i);
  if (!m) return null;
  let hh = parseInt(m[1], 10);
  const mm = parseInt(m[2], 10);
  const ampm = m[4] ? m[4].toUpperCase() : '';
  if (ampm === 'PM' && hh < 12) hh += 12;
  if (ampm === 'AM' && hh === 12) hh = 0;
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
  return hh * 60 + mm;
}

function formatClockMin(totalMin) {
  const mod = ((totalMin % 1440) + 1440) % 1440;
  const hh = String(Math.floor(mod / 60)).padStart(2, '0');
  const mm = String(mod % 60).padStart(2, '0');
  return hh + ':' + mm;
}

function normalizeLemburRules(rawRules) {
  const rules = Array.isArray(rawRules) ? rawRules : [];

  let baseStartMin = null;
  let prevEndMin = 0;
  const normalized = [];

  rules.forEach(r => {
    const sParts = String(r.start || '').split(/[:.]/);
    const eParts = String(r.end || '').split(/[:.]/);
    if (sParts.length < 2 || eParts.length < 2) return;

    let sMin = parseInt(sParts[0], 10) * 60 + parseInt(sParts[1], 10);
    let eMin = parseInt(eParts[0], 10) * 60 + parseInt(eParts[1], 10);
    const mult = Number(r.multiplier);
    if (isNaN(sMin) || isNaN(eMin) || isNaN(mult) || mult < 0) return;

    if (baseStartMin === null) {
      baseStartMin = sMin;
    } else {
      if (sMin < baseStartMin) sMin += 1440;
      while (sMin < prevEndMin) sMin += 1440;
    }
    while (eMin <= sMin) eMin += 1440;
    prevEndMin = eMin;

    normalized.push({
      startMin: sMin,
      endMin: eMin,
      multiplier: mult,
      rangeText: r.rangeText || (formatClockMin(sMin) + ' - ' + formatClockMin(eMin))
    });
  });

  return normalized;
}

/**
 * Cari aturan pembulatan menit pada tabel ACUAN (IN / OUT) dari DtJamLembur (baris 8 s/d 13).
 * Nilai acuan (0 / 0,5 / 1 / nilai lain di sheet) ditambahkan langsung ke hasil jam lembur
 * tanpa dikalikan pengali rentang jam.
 */
function applyMinuteRounding(totalMinOnTimeline, acuanType, roundingRules) {
  const hourFloor = Math.floor(totalMinOnTimeline / 60);
  const minute = ((totalMinOnTimeline % 60) + 60) % 60;
  const list = Array.isArray(roundingRules)
    ? roundingRules.filter(r => String(r.type || '').toUpperCase() === acuanType)
    : [];

  if (list.length === 0) {
    return { roundedMin: totalMinOnTimeline, bonusNilai: 0, rule: null };
  }

  const matches = list.filter(r => minute >= r.minMinute && minute <= r.maxMinute);
  let matched = null;
  if (matches.length === 1) {
    matched = matches[0];
  } else if (matches.length > 1) {
    // Jika batas menit di sheet beririsan (misal 15 atau 45), utamakan Setengah
    matched = matches.find(r => /setengah/i.test(String(r.pembulatan || ''))) || matches[matches.length - 1];
  }

  if (!matched) {
    return { roundedMin: totalMinOnTimeline, bonusNilai: 0, rule: null };
  }

  const nilai = Number(matched.nilai);
  if (isNaN(nilai)) {
    return { roundedMin: totalMinOnTimeline, bonusNilai: 0, rule: null };
  }

  let roundedMin;
  if (acuanType === 'IN') {
    roundedMin = (hourFloor + 1) * 60 - Math.round(nilai * 60);
  } else {
    roundedMin = hourFloor * 60 + Math.round(nilai * 60);
  }

  return {
    roundedMin: roundedMin,
    bonusNilai: nilai,
    rule: matched
  };
}

/**
 * Hitung Jam Lembur Masuk Pagi (kolom LPP -> acuan IN)
 * Jam penuh setelah jam masuk (s/d 08:00) dikalikan pengali lembur awal,
 * lalu ditambahkan langsung dengan NILAI acuan IN dari DtJamLembur (tanpa dikali pengali).
 */
function calculateMorningOvertimeIn(timeStr, normRules, roundingRules) {
  const rawMin = parseTimeMinutes(timeStr);
  if (rawMin === null || !normRules || normRules.length === 0) return null;

  const MORNING_END_MIN = 8 * 60; // 08:00 pagi
  if (rawMin >= MORNING_END_MIN) return null;

  const roundRes = applyMinuteRounding(rawMin, 'IN', roundingRules);
  const roundedStartMin = roundRes.roundedMin;
  const roundedLabel = formatClockMin(roundedStartMin);
  const isRounded = roundedStartMin !== rawMin;
  const firstMultiplier = normRules[0].multiplier;

  if (!roundRes.rule) {
    const hours = (MORNING_END_MIN - rawMin) / 60;
    const points = firstMultiplier > 0 ? hours * firstMultiplier : 0;
    return {
      source: 'LPP (IN)',
      rawTime: String(timeStr).trim(),
      roundedLabel: roundedLabel,
      isRounded: isRounded,
      roundRule: null,
      bonusNilai: 0,
      rawHours: hours,
      totalPoints: points,
      tiers: points > 0 ? [{
        startLabel: formatClockMin(rawMin),
        endLabel: formatClockMin(MORNING_END_MIN),
        hours: hours,
        multiplier: firstMultiplier,
        points: points
      }] : []
    };
  }

  const nextHourMin = (Math.floor(rawMin / 60) + 1) * 60;
  const fullHours = Math.max(0, (MORNING_END_MIN - nextHourMin) / 60);
  const bonusNilai = Math.max(0, roundRes.bonusNilai || 0);
  const tiers = [];
  let totalPoints = 0;

  if (fullHours > 0 && firstMultiplier > 0) {
    const tierPoints = fullHours * firstMultiplier;
    totalPoints += tierPoints;
    tiers.push({
      startLabel: formatClockMin(nextHourMin),
      endLabel: formatClockMin(MORNING_END_MIN),
      hours: fullHours,
      multiplier: firstMultiplier,
      points: tierPoints
    });
  }

  totalPoints += bonusNilai;
  const rawHours = fullHours + bonusNilai;

  return {
    source: 'LPP (IN)',
    rawTime: String(timeStr).trim(),
    roundedLabel: roundedLabel,
    isRounded: isRounded,
    roundRule: roundRes.rule,
    bonusNilai: bonusNilai,
    rawHours: rawHours,
    totalPoints: totalPoints,
    tiers: tiers
  };
}

/**
 * Hitung Jam Lembur Pulang Sore / Malam (kolom LPS -> acuan OUT)
 * Jam penuh (s/d jam bulat ke bawah, misal 21:41 -> 17:00-21:00) dihitung bertingkat sesuai pengali DtJamLembur,
 * lalu ditambahkan langsung dengan NILAI acuan OUT dari DtJamLembur (tanpa dikali pengali).
 */
function calculateEveningOvertimeOut(timeStr, normRules, roundingRules) {
  const rawMin = parseTimeMinutes(timeStr);
  if (rawMin === null || !normRules || normRules.length === 0) return null;

  const baseStart = normRules[0].startMin;
  const maxEnd = normRules[normRules.length - 1].endMin;
  const isOvernightCheckout = (baseStart >= 720 && rawMin < 720)
    || (maxEnd > 1440 && rawMin < baseStart && rawMin <= (maxEnd - 1440 + 180));
  const timelineMin = isOvernightCheckout ? (rawMin + 1440) : rawMin;
  if (timelineMin < baseStart) return null;

  const roundRes = applyMinuteRounding(timelineMin, 'OUT', roundingRules);
  const roundedMin = roundRes.roundedMin;
  const roundedLabel = formatClockMin(roundedMin);
  const isRounded = roundedMin !== timelineMin;

  // Jika aturan acuan OUT tersedia, pisahkan jam penuh (floorHourMin) dan bonus nilai menitnya
  const fullHourEndMin = roundRes.rule ? (Math.floor(timelineMin / 60) * 60) : timelineMin;
  const bonusNilai = roundRes.rule ? Math.max(0, roundRes.bonusNilai || 0) : 0;

  const tiers = [];
  let rawHours = 0;
  let totalPoints = 0;

  normRules.forEach(rule => {
    if (fullHourEndMin <= rule.startMin || rule.multiplier <= 0) return;
    const effectiveEnd = Math.min(fullHourEndMin, rule.endMin);
    const overlapMin = effectiveEnd - rule.startMin;
    if (overlapMin <= 0) return;

    const hours = overlapMin / 60;
    const points = hours * rule.multiplier;
    rawHours += hours;
    totalPoints += points;

    tiers.push({
      startLabel: formatClockMin(rule.startMin),
      endLabel: formatClockMin(effectiveEnd),
      hours: hours,
      multiplier: rule.multiplier,
      points: points
    });
  });

  if (bonusNilai > 0) {
    rawHours += bonusNilai;
    totalPoints += bonusNilai;
  }

  return {
    source: 'LPS (Out)',
    rawTime: String(timeStr).trim(),
    roundedLabel: roundedLabel,
    isRounded: isRounded,
    roundRule: roundRes.rule,
    bonusNilai: bonusNilai,
    rawHours: rawHours,
    totalPoints: totalPoints,
    tiers: tiers
  };
}

/**
 * Ekstrak nilai harian (LPP, CIN, COT, SH, LPS, TL) dari sub-kolom suatu grup tanggal.
 * Mendukung variasi nama header pada sheet Harian maupun Bulanan (misal LPP/LM/L.IN, LPS/LP/LS/LBR/LEMBUR/OT)
 * serta fallback berdasarkan posisi kolom terhadap CIN jika nama header berbeda.
 */
function extractDayVals(group, row, startCursor) {
  const dayVals = { LPP: '-', CIN: '-', COT: '-', SH: '-', KET: '-', LPS: '-', LBR: '-', LBR_MANUAL: false, TL: '-' };
  const rawEntries = [];
  let cursor = startCursor;

  group.subCols.forEach((sc, subIdx) => {
    const cellObj = row.cells[cursor] || { v: '' };
    const lbl = String(sc.label || '').trim().toUpperCase();
    const val = String(cellObj.v || '').trim() || '-';
    rawEntries.push({ subIdx: subIdx, lbl: lbl, val: val, manual: Boolean(cellObj && cellObj.manual), mapped: false });
    cursor++;
  });

  const hasExplicitHm = rawEntries.some(x => x.lbl === 'HM' || x.lbl === 'SH' || x.lbl === 'STATUS HARIAN' || x.lbl === 'KEHADIRAN');
  let cinPos = -1;
  rawEntries.forEach(e => {
    if (e.lbl === 'C-IN' || e.lbl === 'CIN' || e.lbl === 'CHECK IN' || e.lbl === 'MASUK') {
      dayVals.CIN = formatTimeCellDisplay(e.val);
      cinPos = e.subIdx;
      e.mapped = true;
    } else if (e.lbl === 'C-OUT' || e.lbl === 'COT' || e.lbl === 'CHECK OUT' || e.lbl === 'PULANG') {
      dayVals.COT = formatTimeCellDisplay(e.val);
      e.mapped = true;
    } else if (e.lbl === 'LBR' || e.lbl === 'JAM LEMBUR') {
      dayVals.LBR = e.val;
      dayVals.LBR_MANUAL = Boolean(e.manual);
      e.mapped = true;
    } else if (e.lbl === 'HM' || e.lbl === 'SH' || e.lbl === 'STATUS HARIAN' || e.lbl === 'KEHADIRAN') {
      dayVals.SH = e.val;
      e.mapped = true;
    } else if (e.lbl === 'KET' || e.lbl === 'KETERANGAN') {
      if (hasExplicitHm) {
        dayVals.KET = e.val;
      } else {
        dayVals.SH = e.val;
      }
      e.mapped = true;
    } else if (e.lbl === 'TL' || e.lbl === 'TELAT' || e.lbl === 'TERLAMBAT') {
      dayVals.TL = e.val;
      e.mapped = true;
    }
  });

  rawEntries.forEach(e => {
    if (e.mapped) return;
    const l = e.lbl;
    const hasExplicitLs = rawEntries.some(x => x.lbl === 'LS' || x.lbl === 'JLS' || x.lbl === 'LPS');
    const isLppAlias = l === 'LPP' || l === 'JLP' || l === 'LM' || l === 'LIN' || l === 'L.IN' || l === 'L_IN'
      || l === 'L.PAGI' || l === 'LEMBUR PAGI' || l === 'LEMBUR MASUK' || l === 'OT IN' || l === 'OT MASUK'
      || (l === 'LP' && (hasExplicitLs || (cinPos !== -1 && e.subIdx < cinPos)));
    const isLpsAlias = l === 'LPS' || l === 'JLS' || l === 'LS' || l === 'LOUT' || l === 'L.OUT' || l === 'L_OUT'
      || l === 'L.SORE' || l === 'L.PULANG' || l === 'LMB' || l === 'LEMBUR'
      || l === 'LEMBUR SORE' || l === 'LEMBUR PULANG' || l === 'OT' || l === 'OT OUT' || l === 'OT PULANG'
      || (l === 'LP' && !hasExplicitLs && (cinPos === -1 || e.subIdx > cinPos));

    if (isLppAlias) {
      dayVals.LPP = formatTimeCellDisplay(e.val);
      e.mapped = true;
    } else if (isLpsAlias) {
      dayVals.LPS = formatTimeCellDisplay(e.val);
      e.mapped = true;
    }
  });

  // Fallback berdasarkan posisi kolom relatif terhadap CIN untuk header lembur kustom
  rawEntries.forEach(e => {
    if (e.mapped || !isFilledValue(e.val)) return;
    if (parseTimeMinutes(e.val) === null) return;
    if (cinPos !== -1 && e.subIdx < cinPos && !isFilledValue(dayVals.LPP)) {
      dayVals.LPP = formatTimeCellDisplay(e.val);
      e.mapped = true;
    } else if ((cinPos === -1 || e.subIdx > cinPos) && !isFilledValue(dayVals.LPS)) {
      dayVals.LPS = formatTimeCellDisplay(e.val);
      e.mapped = true;
    }
  });

  return { dayVals: dayVals, nextCursor: cursor };
}

function calculateDailyOvertime(dayVals, normRules, roundingRules) {
  const entries = [];
  const lppRes = calculateMorningOvertimeIn(dayVals.LPP, normRules, roundingRules);
  if (lppRes) entries.push(lppRes);
  const lpsRes = calculateEveningOvertimeOut(dayVals.LPS, normRules, roundingRules);
  if (lpsRes) entries.push(lpsRes);

  let rawHours = 0;
  let totalPoints = 0;
  entries.forEach(e => {
    rawHours += e.rawHours;
    totalPoints += e.totalPoints;
  });

  return {
    entries: entries,
    rawHours: rawHours,
    totalPoints: totalPoints
  };
}

function applyHolidayOvertimeConversion(baseOtInfo, isHolidayConverted) {
  const ot = baseOtInfo || { entries: [], rawHours: 0, totalPoints: 0 };
  if (!isHolidayConverted) return ot;
  const basePoints = (ot.totalPoints && ot.totalPoints > 0) ? ot.totalPoints : 0;
  const finalPoints = basePoints > 0 ? ((basePoints * 2) + 12) : 12;
  const baseEntries = Array.isArray(ot.entries) ? ot.entries.slice() : [];
  baseEntries.push({
    isHolidayReplacement: true,
    basePoints: basePoints,
    holidayBonus: 12,
    totalPoints: finalPoints
  });
  return {
    entries: baseEntries,
    rawHours: ot.rawHours || 0,
    basePoints: basePoints,
    holidayBonus: 12,
    isHolidayConverted: true,
    totalPoints: finalPoints
  };
}

function isDayHolidayConvertedToLbr(group, row, dayVals, holidayMap) {
  if (!group || !row || !dayVals) return false;
  if (isSecurityBagian(row.bagian)) return false;
  const groupYmd = extractYmdFromAttendanceGroup(group);
  const isHolOrSun = Boolean((group && (group.isSunday || group.isHoliday)) || isDateSundayOrHoliday(groupYmd, holidayMap));
  if (!isHolOrSun) return false;

  const shRaw = dayVals.SH === '-' ? '' : dayVals.SH;
  const ketRaw = (!dayVals.KET || dayVals.KET === '-') ? '' : dayVals.KET;
  const ketUpper = (ketRaw || (!parseNumIndo(shRaw) ? shRaw : '')).toUpperCase();
  const isNonWorkingKet = ketUpper === 'A' || ketUpper === 'ALPA' || ketUpper === 'ALPHA'
    || ketUpper === 'I' || ketUpper === 'IZIN'
    || ketUpper === 'S' || ketUpper === 'SAKIT'
    || ketUpper === 'C' || ketUpper === 'CUTI'
    || ketUpper === '1/2';
  if (isNonWorkingKet) return false;

  const hasAnyTime = isFilledValue(dayVals.LPP) || isFilledValue(dayVals.CIN) || isFilledValue(dayVals.COT) || isFilledValue(dayVals.LPS);
  const shNum = parseNumIndo(shRaw);
  const lbrNum = parseNumIndo(dayVals.LBR);
  return hasAnyTime || (shNum !== null && shNum > 0) || (lbrNum !== null && lbrNum > 0);
}

function parseManualLbrInput(raw) {
  const s = String(raw != null ? raw : '').trim();
  if (!s || s === '-') {
    return { isEmpty: true, valid: true, value: null, formatted: '' };
  }
  const norm = s.replace(/\s+/g, '').replace(',', '.');
  if (!/^\d+(?:\.\d+)?$/.test(norm)) {
    return { isEmpty: false, valid: false, value: null, formatted: '' };
  }
  const num = parseFloat(norm);
  if (isNaN(num) || !isFinite(num) || num < 0) {
    return { isEmpty: false, valid: false, value: null, formatted: '' };
  }
  const rounded = Math.round(num * 100) / 100;
  return { isEmpty: false, valid: true, value: rounded, formatted: formatNumIndo(rounded) };
}

function renderOvertimeCalcHtml(otInfo) {
  if (!otInfo || !otInfo.entries || otInfo.entries.length === 0) {
    return '-';
  }
  const timeEntries = otInfo.entries.filter(e => !e.isHolidayReplacement && !e.isManualOverride);
  const multiSource = timeEntries.length > 1;
  return otInfo.entries.map(entry => {
    if (entry.isManualOverride) {
      const autoNote = (entry.autoPoints > 0 && Math.abs(entry.autoPoints - entry.totalPoints) > 0.0001)
        ? (' <span style="color:#64748b; font-size:10.5px;">(otomatis: ' + escapeHtml(formatNumIndo(entry.autoPoints)) + ' Jam)</span>')
        : '';
      return '<div class="ot-calc-line"><span class="ot-round-tag ot-manual-tag">Manual LBR</span>'
        + 'Diubah manual = <strong>' + escapeHtml(formatNumIndo(entry.totalPoints)) + ' Jam</strong>' + autoNote + '</div>';
    }
    if (entry.isHolidayReplacement) {
      if (entry.basePoints > 0) {
        return '<div class="ot-calc-line"><span class="ot-round-tag">Libur/Minggu</span>('
          + escapeHtml(formatNumIndo(entry.basePoints)) + ' &times; 2) + 12 = <strong>'
          + escapeHtml(formatNumIndo(entry.totalPoints)) + ' Jam</strong></div>';
      }
      return '<div class="ot-calc-line"><span class="ot-round-tag">Libur/Minggu</span>Pengganti HM = <strong>12 Jam</strong></div>';
    }
    const prefix = multiSource ? ('<strong>' + escapeHtml(entry.source) + ':</strong> ') : '';
    const ruleNote = entry.roundRule
      ? ('Acuan ' + entry.roundRule.type + ' (' + entry.roundRule.pembulatan + ', nilai +' + formatNumIndo(entry.roundRule.nilai) + '): '
        + entry.rawTime + ' -> ' + entry.roundedLabel)
      : (entry.rawTime + ' -> ' + entry.roundedLabel);
    const roundBadge = '<span class="ot-round-tag" title="' + escapeHtml(ruleNote) + '">&rarr; ' + escapeHtml(entry.roundedLabel) + '</span>';

    const hasTiers = entry.tiers && entry.tiers.length > 0;
    const bonusVal = entry.bonusNilai || 0;

    if (!hasTiers && bonusVal <= 0) {
      const ket = entry.roundRule ? ('0j (' + entry.roundRule.pembulatan + ')') : '0j';
      return '<div class="ot-calc-line">' + prefix + roundBadge + escapeHtml(ket) + '</div>';
    }

    const parts = [];
    if (hasTiers) {
      entry.tiers.forEach(t => {
        parts.push(escapeHtml(t.startLabel + '-' + t.endLabel + ' (' + formatNumIndo(t.hours) + 'j \u00d7 ' + formatNumIndo(t.multiplier) + ')'));
      });
    }
    if (bonusVal > 0) {
      const bonusText = hasTiers
        ? formatNumIndo(bonusVal)
        : (formatNumIndo(bonusVal) + (entry.roundRule ? (' (' + entry.roundRule.pembulatan + ')') : ''));
      parts.push(escapeHtml(bonusText));
    }

    return '<div class="ot-calc-line">' + prefix + roundBadge + parts.join(' + ') + '</div>';
  }).join('');
}

function computeEmployeeAttendanceStats(row, dataset) {
  const normLemburRules = normalizeLemburRules(dataset && dataset.lemburRules);
  const lemburRounding = Array.isArray(dataset && dataset.lemburRounding) ? dataset.lemburRounding : [];

  let hadirHari = 0;
  let totalSH = 0;
  let hariKerjaBayar = 0;
  let lemburHari = 0;
  let lemburLppCount = 0;
  let lemburLpsCount = 0;
  let totalLemburAktual = 0;
  let totalLemburJam = 0;
  let izinHari = 0;
  let sakitHari = 0;
  let alphaHari = 0;
  let cutiHari = 0;
  let lainnyaMap = {};
  let telatKali = 0;
  let telatMenit = 0;
  let liburHari = 0;
  const dailyDetails = [];

  if (row && dataset && Array.isArray(dataset.dayGroups)) {
    let cellCursor = 0;
    dataset.dayGroups.forEach((group, groupIdx) => {
      const hasDailySubCols = group.subCols.some(sc => {
        const lbl = String(sc.label || '').trim().toUpperCase();
        return lbl === 'CIN' || lbl === 'C-IN' || lbl === 'COT' || lbl === 'C-OUT' || lbl === 'LPS' || lbl === 'LPP' || lbl === 'JLP' || lbl === 'JLS' || lbl === 'LP' || lbl === 'LS' || lbl === 'HM' || lbl === 'KET' || lbl === 'SH';
      });
      const isSummaryGroup = !hasDailySubCols && /total|rekap/i.test(String(group.title || ''));

      const extracted = extractDayVals(group, row, cellCursor);
      const dayVals = extracted.dayVals;
      cellCursor = extracted.nextCursor;

      if (isSummaryGroup) return;

      const shRaw = dayVals.SH === '-' ? '' : dayVals.SH;
      const shUpper = shRaw.toUpperCase();
      const ketRaw = (!dayVals.KET || dayVals.KET === '-') ? '' : dayVals.KET;
      const ketUpper = (ketRaw || (!parseNumIndo(shRaw) ? shRaw : '')).toUpperCase();
      const shNum = parseNumIndo(shRaw);
      const hasCheckInOrOut = isFilledValue(dayVals.CIN) || isFilledValue(dayVals.COT);
      const hasLpp = isFilledValue(dayVals.LPP);
      const hasLps = isFilledValue(dayVals.LPS);
      const hasLembur = hasLps || hasLpp;
      const tlNum = parseNumIndo(dayVals.TL);
      const isHolidayConv = isDayHolidayConvertedToLbr(group, row, dayVals, dataset && dataset.holidayMap);
      const baseOtInfo = calculateDailyOvertime(dayVals, normLemburRules, lemburRounding);
      const autoOtInfo = applyHolidayOvertimeConversion(baseOtInfo, isHolidayConv);
      const isManualLbr = Boolean(dayVals.LBR_MANUAL);
      const manualLbrNum = isManualLbr ? parseNumIndo(dayVals.LBR) : null;
      const hasValidManualLbr = isManualLbr && manualLbrNum !== null && manualLbrNum >= 0;
      const otInfo = hasValidManualLbr
        ? {
          entries: [{
            isManualOverride: true,
            totalPoints: manualLbrNum,
            autoPoints: autoOtInfo.totalPoints || 0
          }],
          rawHours: manualLbrNum > 0 ? (autoOtInfo.rawHours || 0) : 0,
          totalPoints: manualLbrNum,
          isManualOverride: true
        }
        : autoOtInfo;
      const hasLemburEffective = hasValidManualLbr ? (manualLbrNum > 0) : hasLembur;

      let statusText = 'Libur / -';
      let statusClass = 'pill-lain';

      if (isHolidayConv) {
        statusText = hasLemburEffective ? 'Hadir + Lembur' : 'Hadir';
        statusClass = hasLemburEffective ? 'pill-lembur' : 'pill-hadir';
      } else if (shNum !== null && shNum > 0) {
        hadirHari += shNum;
        totalSH += shNum;
        hariKerjaBayar += shNum;
        statusText = hasLemburEffective ? 'Hadir + Lembur' : 'Hadir';
        statusClass = hasLemburEffective ? 'pill-lembur' : 'pill-hadir';
      } else if (hasCheckInOrOut && ketUpper !== 'A' && ketUpper !== 'ALPHA' && ketUpper !== 'ALPA') {
        statusText = hasLemburEffective ? 'Hadir + Lembur' : 'Hadir';
        statusClass = hasLemburEffective ? 'pill-lembur' : 'pill-hadir';
      } else if (hasValidManualLbr && manualLbrNum > 0 && ketUpper !== 'A' && ketUpper !== 'ALPHA' && ketUpper !== 'ALPA') {
        statusText = 'Lembur';
        statusClass = 'pill-lembur';
      } else if (!ketUpper || ketUpper === '0' || ketUpper === 'OFF') {
        liburHari++;
      }

      if (ketUpper === 'I' || ketUpper === 'IZIN') {
        izinHari++;
        statusText = 'Izin (I)';
        statusClass = 'pill-izin';
      } else if (ketUpper === 'S' || ketUpper === 'SAKIT') {
        sakitHari++;
        statusText = 'Sakit (S)';
        statusClass = 'pill-sakit';
      } else if (ketUpper === 'A' || ketUpper === 'ALPHA' || ketUpper === 'ALPA') {
        alphaHari++;
        statusText = 'Alpa (A)';
        statusClass = 'pill-alpha';
      } else if (ketUpper === 'C' || ketUpper === 'CUTI') {
        cutiHari++;
        statusText = 'Cuti (C)';
        statusClass = 'pill-izin';
      } else if (ketUpper === 'T' || ketUpper === 'TUGAS') {
        lainnyaMap['T'] = (lainnyaMap['T'] || 0) + 1;
        statusText = 'Tugas (T)';
        statusClass = 'pill-hadir';
      } else if (ketUpper === '1/2') {
        lainnyaMap['1/2'] = (lainnyaMap['1/2'] || 0) + 1;
        statusText = 'Izin 1/2 Hari (1/2)';
        statusClass = 'pill-izin';
      } else if (ketUpper === 'IT') {
        lainnyaMap['It'] = (lainnyaMap['It'] || 0) + 1;
        statusText = 'Izin Terlambat (It)';
        statusClass = 'pill-izin';
      } else if (ketUpper && ketUpper !== '0' && ketUpper !== 'OFF') {
        const displayCode = ketRaw || shRaw;
        lainnyaMap[displayCode] = (lainnyaMap[displayCode] || 0) + 1;
        statusText = displayCode;
        statusClass = 'pill-lain';
      }

      if (hasValidManualLbr ? (manualLbrNum > 0) : (hasLembur || isHolidayConv)) {
        lemburHari++;
        if (hasLpp) lemburLppCount++;
        if (hasLps) lemburLpsCount++;
      }

      totalLemburAktual += otInfo.rawHours;
      totalLemburJam += otInfo.totalPoints;

      if (tlNum !== null && tlNum > 0) {
        telatKali++;
        telatMenit += tlNum;
      }

      dailyDetails.push({
        groupIdx: groupIdx,
        tanggal: group.title,
        statusText: statusText,
        statusClass: statusClass,
        vals: dayVals,
        otInfo: otInfo
      });
    });
  }

  hadirHari = Math.round(hadirHari * 100) / 100;
  totalSH = Math.round(totalSH * 100) / 100;
  hariKerjaBayar = Math.round(hariKerjaBayar * 100) / 100;

  return {
    found: !!row,
    normLemburRules: normLemburRules,
    lemburRounding: lemburRounding,
    hadirHari: hadirHari,
    totalSH: totalSH,
    hariKerjaBayar: hariKerjaBayar,
    lemburHari: lemburHari,
    lemburLppCount: lemburLppCount,
    lemburLpsCount: lemburLpsCount,
    totalLemburAktual: totalLemburAktual,
    totalLemburJam: totalLemburJam,
    izinHari: izinHari,
    sakitHari: sakitHari,
    alphaHari: alphaHari,
    cutiHari: cutiHari,
    lainnyaMap: lainnyaMap,
    telatKali: telatKali,
    telatMenit: telatMenit,
    liburHari: liburHari,
    dailyDetails: dailyDetails
  };
}

function formatDurasiMenitIndo(totalMenit) {
  const m = Math.max(0, Math.round(Number(totalMenit) || 0));
  const jam = Math.floor(m / 60);
  const sisa = m % 60;
  if (jam > 0 && sisa > 0) return jam + ' Jam ' + sisa + ' Menit';
  if (jam > 0) return jam + ' Jam';
  return sisa + ' Menit';
}

function readKoreksiTerlambatMenitInputs(prefix) {
  const jamEl = document.getElementById(prefix + 'EditTerlambatJam');
  const mntEl = document.getElementById(prefix + 'EditTerlambatMenit');
  const jam = jamEl ? Math.max(0, parseFloat(String(jamEl.value).replace(',', '.')) || 0) : 0;
  const mnt = mntEl ? Math.max(0, parseFloat(String(mntEl.value).replace(',', '.')) || 0) : 0;
  return Math.round((jam * 60) + mnt);
}

function updateKoreksiTerlambatPreview(prefix) {
  const totalMenit = readKoreksiTerlambatMenitInputs(prefix);
  const previewEl = document.getElementById(prefix + 'TerlambatTotalPreview');
  if (previewEl) {
    previewEl.textContent = formatDurasiMenitIndo(totalMenit) + ' (' + formatNumIndo(totalMenit) + ' mnt)';
  }
}

function getKoreksiAttCacheKey(scope) {
  return 'hris_koreksi_att_' + (scope || 'bulanan') + '_v2';
}

function readKoreksiAttCache(scope) {
  try {
    const raw = localStorage.getItem(getKoreksiAttCacheKey(scope));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch (e) { }
  return {};
}

function saveKoreksiAttCacheEntry(scope, key, vals) {
  if (!key) return;
  try {
    const cache = readKoreksiAttCache(scope);
    cache[key] = {
      izinKoreksi: Math.max(0, Number(vals.izinKoreksi) || 0),
      sakitKoreksi: Math.max(0, Number(vals.sakitKoreksi) || 0),
      alpaKoreksi: Math.max(0, Number(vals.alpaKoreksi) || 0),
      terlambatKoreksi: Math.max(0, Math.round(Number(vals.terlambatKoreksi) || 0))
    };
    localStorage.setItem(getKoreksiAttCacheKey(scope), JSON.stringify(cache));
  } catch (e) { }
}

function deleteKoreksiAttCacheEntry(scope, key) {
  if (!key) return;
  try {
    const cache = readKoreksiAttCache(scope);
    if (Object.prototype.hasOwnProperty.call(cache, key)) {
      delete cache[key];
      localStorage.setItem(getKoreksiAttCacheKey(scope), JSON.stringify(cache));
    }
  } catch (e) { }
}

function resolveKoreksiAttendanceValues(scope, key, savedKor, stats) {
  const s = stats && typeof stats === 'object' ? stats : {};
  const izinAsli = Number(s.izinHari) || 0;
  const sakitAsli = Number(s.sakitHari) || 0;
  const alpaAsli = Number(s.alphaHari) || 0;
  const terlambatAsli = Math.max(0, Math.round(Number(s.telatMenit) || 0));
  const localMap = key ? readKoreksiAttCache(scope) : {};
  const localItem = (key && localMap && localMap[key]) ? localMap[key] : null;
  const hasSaved = !!(savedKor && typeof savedKor === 'object');

  const pick = function (field, fallbackVal) {
    if (hasSaved && savedKor[field] !== null && savedKor[field] !== undefined && savedKor[field] !== '') {
      const n = Number(savedKor[field]);
      if (Number.isFinite(n) && n >= 0) return n;
    }
    if (localItem && localItem[field] !== null && localItem[field] !== undefined && localItem[field] !== '') {
      const n = Number(localItem[field]);
      if (Number.isFinite(n) && n >= 0) return n;
    }
    return fallbackVal;
  };

  const terlambatInit = Math.round(pick('terlambatKoreksi', terlambatAsli));
  return {
    izinAsli: izinAsli,
    sakitAsli: sakitAsli,
    alpaAsli: alpaAsli,
    terlambatAsli: terlambatAsli,
    izinInit: pick('izinKoreksi', izinAsli),
    sakitInit: pick('sakitKoreksi', sakitAsli),
    alpaInit: pick('alpaKoreksi', alpaAsli),
    terlambatInit: terlambatInit,
    terlambatJamInit: Math.floor(terlambatInit / 60),
    terlambatMenitInit: terlambatInit % 60
  };
}

function buildKoreksiAttendanceInputCardsHtml(prefix, stats, attVals) {
  const s = stats && typeof stats === 'object' ? stats : {};
  const a = attVals || {};
  const cutiHari = Number(s.cutiHari) || 0;
  const telatAsliMenit = Math.max(0, Math.round(Number(a.terlambatAsli) || 0));
  const telatInitMenit = Math.max(0, Math.round(Number(a.terlambatInit) || 0));
  const telatJamInit = Math.floor(telatInitMenit / 60);
  const telatSisaMenitInit = telatInitMenit % 60;
  const izinMetaRight = cutiHari > 0
    ? ('Cuti: <strong>' + escapeHtml(formatNumIndo(cutiHari)) + ' Hari</strong> (DtAbsen)')
    : 'Sumber: <strong>DtAbsen</strong>';

  return ''
    + '    <div class="kh-input-card att-izin">'
    + '      <label for="' + prefix + 'EditIzin"><span>Jumlah Izin</span><span style="font-size:11px; color:#2563eb;">Dapat Dikoreksi</span></label>'
    + '      <div class="kh-input-row">'
    + '        <input id="' + prefix + 'EditIzin" type="number" step="any" min="0" required value="' + escapeHtml(String(a.izinInit)) + '" />'
    + '        <span class="kh-input-unit">Hari</span>'
    + '      </div>'
    + '      <div class="kh-input-meta"><span>Asli: <strong>' + escapeHtml(formatNumIndo(a.izinAsli)) + ' Hari</strong></span><span>' + izinMetaRight + '</span></div>'
    + '    </div>'
    + '    <div class="kh-input-card att-sakit">'
    + '      <label for="' + prefix + 'EditSakit"><span>Jumlah Sakit</span><span style="font-size:11px; color:#2563eb;">Dapat Dikoreksi</span></label>'
    + '      <div class="kh-input-row">'
    + '        <input id="' + prefix + 'EditSakit" type="number" step="any" min="0" required value="' + escapeHtml(String(a.sakitInit)) + '" />'
    + '        <span class="kh-input-unit">Hari</span>'
    + '      </div>'
    + '      <div class="kh-input-meta"><span>Asli: <strong>' + escapeHtml(formatNumIndo(a.sakitAsli)) + ' Hari</strong></span><span>Sumber: <strong>DtAbsen</strong></span></div>'
    + '    </div>'
    + '    <div class="kh-input-card att-alpha">'
    + '      <label for="' + prefix + 'EditAlpa"><span>Jumlah Alpa</span><span style="font-size:11px; color:#2563eb;">Dapat Dikoreksi</span></label>'
    + '      <div class="kh-input-row">'
    + '        <input id="' + prefix + 'EditAlpa" type="number" step="any" min="0" required value="' + escapeHtml(String(a.alpaInit)) + '" />'
    + '        <span class="kh-input-unit">Hari</span>'
    + '      </div>'
    + '      <div class="kh-input-meta"><span>Asli: <strong>' + escapeHtml(formatNumIndo(a.alpaAsli)) + ' Hari</strong></span><span>Sumber: <strong>DtAbsen</strong></span></div>'
    + '    </div>'
    + '    <div class="kh-input-card att-telat">'
    + '      <label for="' + prefix + 'EditTerlambatJam"><span>Jumlah Terlambat</span><span style="font-size:11px; color:#2563eb;">Dapat Dikoreksi</span></label>'
    + '      <div class="kh-input-row kh-input-row-split">'
    + '        <input id="' + prefix + 'EditTerlambatJam" type="number" step="1" min="0" required value="' + escapeHtml(String(telatJamInit)) + '" oninput="updateKoreksiTerlambatPreview(\'' + prefix + '\')" onchange="updateKoreksiTerlambatPreview(\'' + prefix + '\')" />'
    + '        <span class="kh-input-unit">Jam</span>'
    + '        <input id="' + prefix + 'EditTerlambatMenit" type="number" step="1" min="0" required value="' + escapeHtml(String(telatSisaMenitInit)) + '" oninput="updateKoreksiTerlambatPreview(\'' + prefix + '\')" onchange="updateKoreksiTerlambatPreview(\'' + prefix + '\')" />'
    + '        <span class="kh-input-unit">Menit</span>'
    + '      </div>'
    + '      <div class="kh-input-meta"><span>Asli: <strong>' + escapeHtml(formatDurasiMenitIndo(telatAsliMenit)) + '</strong> (' + escapeHtml(formatNumIndo(telatAsliMenit)) + ' mnt)</span><span>Total: <strong id="' + prefix + 'TerlambatTotalPreview">' + escapeHtml(formatDurasiMenitIndo(telatInitMenit)) + ' (' + escapeHtml(formatNumIndo(telatInitMenit)) + ' mnt)</strong></span></div>'
    + '    </div>';
}

let activeModalInlineEdit = null;
let activeModalSavedFlashGroupIdx = null;
let activeModalInlineReqSeq = 0;
let activeModalLastDailyDetails = [];

function canEditAttendanceFromModal() {
  return !currentUser || hasMenuAccess('edit-absen');
}

function parseModalDayTitleToYmd(title) {
  const m = String(title || '').match(/(\d{2})-(\d{2})-(\d{4})/);
  return m ? (m[3] + '-' + m[2] + '-' + m[1]) : '';
}

function resolveModalEmployeeInfo(row, src) {
  const rowNik = String((row && row.nik) || activeModalEmpNik || '').trim();
  const rowNama = String((row && row.nama) || '').trim();
  const rowBagian = String((row && row.bagian) || '').trim();
  let matchedKaryawan = null;

  if (karyawanData && Array.isArray(karyawanData.rows)) {
    const nikLow = rowNik.toLowerCase();
    const namaNorm = rowNama.toLowerCase().replace(/\s+/g, ' ');
    matchedKaryawan = karyawanData.rows.find(function (k) {
      if (!k) return false;
      const kNik = String(k.nik || '').trim().toLowerCase();
      const kNama = String(k.nama || '').trim().toLowerCase().replace(/\s+/g, ' ');
      return (nikLow && kNik === nikLow) || (namaNorm && kNama === namaNorm);
    }) || null;
  }

  return {
    nik: rowNik || (matchedKaryawan ? String(matchedKaryawan.nik || '').trim() : ''),
    noKtp: matchedKaryawan ? String(matchedKaryawan.noKtp || '').trim() : '',
    nama: rowNama || (matchedKaryawan ? String(matchedKaryawan.nama || '').trim() : ''),
    bagian: rowBagian || (matchedKaryawan ? String(matchedKaryawan.bagian || '').trim() : ''),
    status: (matchedKaryawan && matchedKaryawan.status)
      ? String(matchedKaryawan.status).trim()
      : (src === 'bulanan' ? 'BULANAN' : 'HARIAN')
  };
}

function setModalInlineSaveBanner(type, text) {
  const el = document.getElementById('modalInlineSaveStatus');
  if (!el) return;
  if (!text) {
    el.className = 'ea-msg';
    el.textContent = '';
    return;
  }
  el.className = 'ea-msg show ' + type;
  el.textContent = text;
}

function setModalFooterSyncInfo(text) {
  const el = document.getElementById('modalFooterSyncInfo');
  if (!el) return;
  el.textContent = text || '';
}

function setModalInlineEditorMsg(type, text) {
  const el = document.getElementById('empInlineFormMsg');
  if (!el) return;
  if (!text) {
    el.className = 'ea-msg';
    el.textContent = '';
    return;
  }
  el.className = 'ea-msg show ' + type;
  el.textContent = text;
}

function buildModalInlineEditorRowHtml(colSpanCount) {
  const st = activeModalInlineEdit;
  if (!st) return '';

  const isBulanan = activeModalSource === 'bulanan';
  const modeLabel = st.mode === 'edit' ? 'Edit Data DtAbsen' : 'Tambah Data Baru ke DtAbsen';
  const modeCls = st.mode === 'edit' ? 'edit' : 'create';
  const activeRec = (st.mode === 'edit' && Array.isArray(st.records) && st.records[st.selectedRecordIdx])
    ? st.records[st.selectedRecordIdx]
    : null;

  let bodyHtml = '';
  if (st.loading) {
    bodyHtml = '<div class="ea-msg show info" style="margin:0;">Memuat data absen tanggal <strong>'
      + escapeHtml(st.tanggalYmd || st.tanggalTitle) + '</strong> dari sheet DtAbsen...</div>';
  } else {
    let multiSelectHtml = '';
    if (st.mode === 'edit' && Array.isArray(st.records) && st.records.length > 1) {
      multiSelectHtml = '<div class="emp-inline-field" style="margin-bottom:10px; max-width:420px;">'
        + '<label for="empInlineRecordSelect">Pilih ID Absen (ditemukan ' + st.records.length + ' baris pada tanggal ini)</label>'
        + '<select id="empInlineRecordSelect" onchange="onModalInlineSelectRecord()">'
        + st.records.map(function (rec, i) {
          const sel = i === st.selectedRecordIdx ? ' selected' : '';
          return '<option value="' + i + '"' + sel + '>'
            + escapeHtml((rec.id || '-') + ' (Baris ' + rec.rowNumber + ' \u2022 CIN: ' + formatTimeCellDisplay(rec.checkIn) + ' \u2022 COT: ' + formatTimeCellDisplay(rec.checkOut) + ')')
            + '</option>';
        }).join('')
        + '</select></div>';
    }

    const syncCheckHtml = isBulanan
      ? '<label class="emp-inline-sync-check">'
      + '<input type="checkbox" id="empInlineSyncLaporan"' + (st.syncLaporanBulanan !== false ? ' checked' : '') + ' />'
      + '<span>Simpan &amp; sinkronkan juga ke Laporan Gaji Bulanan</span>'
      + '</label>'
      : '<span style="font-size:11.5px; color:#64748b;">Perubahan langsung tersimpan ke sheet <strong>DtAbsen</strong> &amp; memperbarui rekap absen harian.</span>';

    bodyHtml = ''
      + multiSelectHtml
      + '<form id="empInlineEditForm" onsubmit="saveModalInlineEdit(event)">'
      + '  <div class="emp-inline-grid">'
      + '    <div class="emp-inline-field">'
      + '      <label for="empInlineLp"><span>LP (Lembur Pagi)</span><button type="button" class="emp-inline-clear-btn" title="Kosongkan LP" onclick="clearModalInlineTimeField(\'empInlineLp\')">&times;</button></label>'
      + '      <input id="empInlineLp" type="time" value="' + escapeHtml(formatTimeInputHm(st.form.lp)) + '" oninput="updateModalInlineOvertimePreview()" onchange="updateModalInlineOvertimePreview()" />'
      + '    </div>'
      + '    <div class="emp-inline-field">'
      + '      <label for="empInlineCin"><span>C-IN (Masuk)</span><button type="button" class="emp-inline-clear-btn" title="Kosongkan C-IN" onclick="clearModalInlineTimeField(\'empInlineCin\')">&times;</button></label>'
      + '      <input id="empInlineCin" type="time" value="' + escapeHtml(formatTimeInputHm(st.form.cin)) + '" oninput="updateModalInlineOvertimePreview()" onchange="updateModalInlineOvertimePreview()" />'
      + '    </div>'
      + '    <div class="emp-inline-field">'
      + '      <label for="empInlineCout"><span>C-OUT (Pulang)</span><button type="button" class="emp-inline-clear-btn" title="Kosongkan C-OUT" onclick="clearModalInlineTimeField(\'empInlineCout\')">&times;</button></label>'
      + '      <input id="empInlineCout" type="time" value="' + escapeHtml(formatTimeInputHm(st.form.cout)) + '" oninput="updateModalInlineOvertimePreview()" onchange="updateModalInlineOvertimePreview()" />'
      + '    </div>'
      + '    <div class="emp-inline-field">'
      + '      <label for="empInlineLs"><span>LS (Lembur Sore)</span><button type="button" class="emp-inline-clear-btn" title="Kosongkan LS" onclick="clearModalInlineTimeField(\'empInlineLs\')">&times;</button></label>'
      + '      <input id="empInlineLs" type="time" value="' + escapeHtml(formatTimeInputHm(st.form.ls)) + '" oninput="updateModalInlineOvertimePreview()" onchange="updateModalInlineOvertimePreview()" />'
      + '    </div>'
      + '    <div class="emp-inline-field">'
      + '      <label for="empInlineLbr"><span>LBR (Jam)</span><button type="button" class="emp-inline-clear-btn" title="Kosongkan LBR (kembali ke hitung otomatis)" onclick="clearModalInlineLbrField()">&times;</button></label>'
      + '      <input id="empInlineLbr" type="text" inputmode="decimal" placeholder="Otomatis" value="' + escapeHtml(st.form.lbr || '') + '" oninput="updateModalInlineOvertimePreview()" onchange="updateModalInlineOvertimePreview()" />'
      + '    </div>'
      + '    <div class="emp-inline-field">'
      + '      <label for="empInlineStatus"><span>Status / HM &amp; KET</span></label>'
      + '      <input id="empInlineStatus" type="text" list="eaStatusHadirList" placeholder="1, 1,5, Izin, Sakit, Alpha" value="' + escapeHtml(st.form.statusKehadiran || '') + '" oninput="updateModalInlineOvertimePreview()" onchange="updateModalInlineOvertimePreview()" />'
      + '    </div>'
      + '    <div class="emp-inline-field">'
      + '      <label for="empInlineTl"><span>TL (Menit)</span></label>'
      + '      <input id="empInlineTl" type="number" step="1" min="0" placeholder="0" value="' + escapeHtml(st.form.tl !== undefined ? String(st.form.tl) : '') + '" />'
      + '    </div>'
      + '  </div>'
      + '  <div class="emp-inline-ot-preview">'
      + '    <div><strong>Pratinjau Lembur:</strong> <span id="empInlineOtCalcPreview">-</span></div>'
      + '    <div>Jam Lembur: <span id="empInlineOtPointsPreview" class="ot-total-badge">-</span></div>'
      + '  </div>'
      + '  <div id="empInlineFormMsg" class="ea-msg' + (st.error ? ' show error' : '') + '" style="margin-bottom:8px;">' + escapeHtml(st.error || '') + '</div>'
      + '  <div class="emp-inline-footer">'
      + '    ' + syncCheckHtml
      + '    <div class="emp-inline-actions">'
      + '      <button type="button" class="btn" onclick="cancelModalInlineEdit()"' + (st.saving ? ' disabled' : '') + '>Batal</button>'
      + '      <button type="submit" id="empInlineSaveBtn" class="btn btn-primary"' + (st.saving ? ' disabled' : '') + '>'
      + (st.saving ? 'Menyimpan...' : (st.mode === 'edit' ? 'Simpan Perubahan' : 'Tambah &amp; Simpan'))
      + '      </button>'
      + '    </div>'
      + '  </div>'
      + '</form>';
  }

  const refInfo = activeRec
    ? ('ID: <strong>' + escapeHtml(activeRec.id || '-') + '</strong> \u2022 Baris ' + escapeHtml(String(activeRec.rowNumber || '-')))
    : (st.loading ? 'Memeriksa DtAbsen...' : 'Baris baru akan dibuat di DtAbsen');

  return '<tr class="emp-inline-edit-row">'
    + '<td colspan="' + colSpanCount + '">'
    + '  <div class="emp-inline-editor">'
    + '    <div class="emp-inline-editor-head">'
    + '      <div class="emp-inline-editor-title">'
    + '        <span>&#x270E; ' + escapeHtml(st.tanggalTitle) + ' (' + escapeHtml(st.tanggalYmd) + ')</span>'
    + '        <span class="emp-inline-mode-badge ' + modeCls + '">' + escapeHtml(modeLabel) + '</span>'
    + '      </div>'
    + '      <div style="font-size:11.5px; color:#475569;">' + refInfo + '</div>'
    + '    </div>'
    + '    ' + bodyHtml
    + '  </div>'
    + '</td>'
    + '</tr>';
}

function updateModalInlineOvertimePreview() {
  const calcEl = document.getElementById('empInlineOtCalcPreview');
  const ptsEl = document.getElementById('empInlineOtPointsPreview');
  if (!calcEl || !ptsEl) return;

  const ds = activeModalSource === 'bulanan' ? bulananData : currentData;
  const normRules = normalizeLemburRules(ds && ds.lemburRules);
  const rounding = Array.isArray(ds && ds.lemburRounding) ? ds.lemburRounding : [];
  const lpEl = document.getElementById('empInlineLp');
  const cinEl = document.getElementById('empInlineCin');
  const coutEl = document.getElementById('empInlineCout');
  const lsEl = document.getElementById('empInlineLs');
  const lbrEl = document.getElementById('empInlineLbr');
  const stEl = document.getElementById('empInlineStatus');
  const lpVal = lpEl ? formatTimeCellDisplay(lpEl.value) : '-';
  const cinVal = cinEl ? formatTimeCellDisplay(cinEl.value) : '-';
  const coutVal = coutEl ? formatTimeCellDisplay(coutEl.value) : '-';
  const lsVal = lsEl ? formatTimeCellDisplay(lsEl.value) : '-';
  const hk = parseStatusKehadiranToHmKetLocal(stEl ? stEl.value : '');

  const baseOtInfo = calculateDailyOvertime({ LPP: lpVal, LPS: lsVal }, normRules, rounding);
  let isHolidayConv = false;
  if (activeModalInlineEdit && ds && activeModalEmpIdx !== null && ds.rows[activeModalEmpIdx]) {
    const row = ds.rows[activeModalEmpIdx];
    const group = ds.dayGroups && ds.dayGroups[activeModalInlineEdit.groupIdx];
    isHolidayConv = isDayHolidayConvertedToLbr(
      group || { ymd: activeModalInlineEdit.tanggalYmd, title: activeModalInlineEdit.tanggalTitle },
      row,
      { LPP: lpVal, CIN: cinVal, COT: coutVal, LPS: lsVal, SH: hk.hm, KET: hk.ket, LBR: '-' },
      ds.holidayMap
    );
  }
  const autoOtInfo = applyHolidayOvertimeConversion(baseOtInfo, isHolidayConv);
  const autoPoints = (autoOtInfo && autoOtInfo.totalPoints > 0) ? autoOtInfo.totalPoints : 0;

  const parsedLbr = parseManualLbrInput(lbrEl ? lbrEl.value : '');
  if (lbrEl) {
    lbrEl.placeholder = autoPoints > 0 ? ('Auto: ' + formatNumIndo(autoPoints)) : 'Otomatis';
    lbrEl.classList.toggle('is-manual-lbr', !parsedLbr.isEmpty && parsedLbr.valid);
  }

  if (!parsedLbr.isEmpty) {
    if (!parsedLbr.valid) {
      calcEl.innerHTML = '<span style="color:#dc2626; font-weight:600;">Format LBR tidak valid (gunakan angka, misal: 2 atau 4,5)</span>';
      ptsEl.textContent = '-';
      return;
    }
    const manualOtInfo = {
      entries: [{
        isManualOverride: true,
        totalPoints: parsedLbr.value,
        autoPoints: autoPoints
      }],
      totalPoints: parsedLbr.value,
      isManualOverride: true
    };
    calcEl.innerHTML = renderOvertimeCalcHtml(manualOtInfo);
    ptsEl.textContent = formatNumIndo(parsedLbr.value) + ' Jam';
    return;
  }

  const hasEntry = autoOtInfo && autoOtInfo.entries && autoOtInfo.entries.length > 0;
  calcEl.innerHTML = hasEntry ? renderOvertimeCalcHtml(autoOtInfo) : 'Tidak ada lembur';
  ptsEl.textContent = hasEntry ? (formatNumIndo(autoOtInfo.totalPoints) + ' Jam') : '-';
}

function clearModalInlineLbrField() {
  const el = document.getElementById('empInlineLbr');
  if (!el) return;
  el.value = '';
  updateModalInlineOvertimePreview();
}

function clearModalInlineTimeField(inputId) {
  const el = document.getElementById(inputId);
  if (!el) return;
  el.value = '';
  updateModalInlineOvertimePreview();
}

function cancelModalInlineEdit() {
  activeModalInlineEdit = null;
  activeModalInlineReqSeq++;
  if (activeModalEmpIdx !== null) {
    renderEmployeeModal(activeModalEmpIdx, activeModalSource);
  }
}

function openModalInlineEdit(detailIdx) {
  if (!canEditAttendanceFromModal()) return;
  const src = activeModalSource || 'harian';
  const dataset = src === 'bulanan' ? bulananData : currentData;
  if (!dataset || activeModalEmpIdx === null || !dataset.rows[activeModalEmpIdx]) return;

  const detail = activeModalLastDailyDetails[detailIdx];
  if (!detail) return;

  // Toggle tutup jika tombol Edit pada baris yang sama diklik ulang
  if (activeModalInlineEdit && activeModalInlineEdit.detailIdx === detailIdx && !activeModalInlineEdit.saving) {
    cancelModalInlineEdit();
    return;
  }

  const row = dataset.rows[activeModalEmpIdx];
  const empInfo = resolveModalEmployeeInfo(row, src);
  const tanggalYmd = parseModalDayTitleToYmd(detail.tanggal);
  if (!empInfo.nik || !tanggalYmd) {
    setModalInlineSaveBanner('error', 'NIK karyawan atau format tanggal tidak valid untuk mengedit data DtAbsen.');
    return;
  }

  setModalInlineSaveBanner('', '');
  activeModalInlineEdit = {
    detailIdx: detailIdx,
    groupIdx: detail.groupIdx,
    tanggalTitle: detail.tanggal,
    tanggalYmd: tanggalYmd,
    loading: true,
    saving: false,
    mode: 'edit',
    records: [],
    selectedRecordIdx: 0,
    syncLaporanBulanan: src === 'bulanan',
    error: '',
    form: { lp: '', cin: '', cout: '', ls: '', lbr: '', statusKehadiran: '', tl: '' }
  };

  renderEmployeeModal(activeModalEmpIdx, src);

  const reqToken = ++activeModalInlineReqSeq;
  const onFetched = function (res) {
    if (reqToken !== activeModalInlineReqSeq || !activeModalInlineEdit) return;
    activeModalInlineEdit.loading = false;

    if (!res || res.error) {
      activeModalInlineEdit.mode = 'create';
      activeModalInlineEdit.error = (res && res.error) || 'Gagal mengambil data dari DtAbsen.';
      renderEmployeeModal(activeModalEmpIdx, src);
      return;
    }

    const records = Array.isArray(res.records) ? res.records : [];
    if (records.length > 0) {
      const rec = records[0];
      activeModalInlineEdit.mode = 'edit';
      activeModalInlineEdit.records = records;
      activeModalInlineEdit.selectedRecordIdx = 0;
      activeModalInlineEdit.form = {
        lp: formatTimeInputHm(rec.lemburPagi),
        cin: formatTimeInputHm(rec.checkIn),
        cout: formatTimeInputHm(rec.checkOut),
        ls: formatTimeInputHm(rec.lemburSore),
        lbr: rec.jamLembur !== undefined && rec.jamLembur !== null ? String(rec.jamLembur) : '',
        statusKehadiran: rec.statusKehadiran || '',
        tl: rec.statusTerlambat !== '' ? rec.statusTerlambat : ''
      };
    } else {
      activeModalInlineEdit.mode = 'create';
      activeModalInlineEdit.records = [];
      activeModalInlineEdit.selectedRecordIdx = 0;
      activeModalInlineEdit.form = {
        lp: '',
        cin: '',
        cout: '',
        ls: '',
        lbr: '',
        statusKehadiran: '1',
        tl: '0'
      };
    }

    renderEmployeeModal(activeModalEmpIdx, src);
    updateModalInlineOvertimePreview();
    const cinEl = document.getElementById('empInlineCin');
    if (cinEl) cinEl.focus();
  };

  const onFetchErr = function (err) {
    if (reqToken !== activeModalInlineReqSeq || !activeModalInlineEdit) return;
    activeModalInlineEdit.loading = false;
    activeModalInlineEdit.error = 'Gagal memuat data DtAbsen: ' + (err && err.message ? err.message : err);
    renderEmployeeModal(activeModalEmpIdx, src);
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onFetched)
      .withFailureHandler(onFetchErr)
      .getAbsenByNikDate(empInfo.nik, tanggalYmd);
    return;
  }

  const paramsObj = { api: 'absenDetail', nik: empInfo.nik, tanggal: tanggalYmd, _t: String(Date.now()) };
  const params = new URLSearchParams(paramsObj);
  const separator = API_URL.indexOf('?') === -1 ? '?' : '&';
  fetch(API_URL + separator + params.toString(), { method: 'GET', redirect: 'follow' })
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .catch(function () {
      return fetchJsonp(API_URL, paramsObj);
    })
    .then(onFetched)
    .catch(onFetchErr);
}

function onModalInlineSelectRecord() {
  if (!activeModalInlineEdit) return;
  const sel = document.getElementById('empInlineRecordSelect');
  const idx = sel ? parseInt(sel.value, 10) : 0;
  if (isNaN(idx) || !activeModalInlineEdit.records[idx]) return;
  const rec = activeModalInlineEdit.records[idx];
  activeModalInlineEdit.selectedRecordIdx = idx;
  activeModalInlineEdit.form = {
    lp: formatTimeInputHm(rec.lemburPagi),
    cin: formatTimeInputHm(rec.checkIn),
    cout: formatTimeInputHm(rec.checkOut),
    ls: formatTimeInputHm(rec.lemburSore),
    lbr: rec.jamLembur !== undefined && rec.jamLembur !== null ? String(rec.jamLembur) : '',
    statusKehadiran: rec.statusKehadiran || '',
    tl: rec.statusTerlambat !== '' ? rec.statusTerlambat : ''
  };
  renderEmployeeModal(activeModalEmpIdx, activeModalSource);
  updateModalInlineOvertimePreview();
}

function parseStatusKehadiranToHmKetLocal(rawStatus) {
  const s = String(rawStatus != null ? rawStatus : '').trim();
  if (!s || s === '-') return { hm: '-', ket: '-' };
  if (/^-?\d+(?:[.,]\d+)?$/.test(s)) {
    const num = parseFloat(s.replace(',', '.'));
    return { hm: !isNaN(num) ? formatNumIndo(num) : s, ket: '-' };
  }
  const ketCode = parseAttendanceKetCode(s);
  if (ketCode === 'A') return { hm: '-', ket: 'A' };
  return { hm: '1', ket: ketCode };
}

function applySavedAbsenRecordsToDatasetRow(dataset, origIdx, groupIdx, recordsList, isBulanan) {
  if (!dataset || !Array.isArray(dataset.dayGroups) || !Array.isArray(dataset.rows)) return;
  const row = dataset.rows[origIdx];
  const group = dataset.dayGroups[groupIdx];
  if (!row || !Array.isArray(row.cells) || !group || !Array.isArray(group.subCols)) return;

  let startCursor = 0;
  for (let i = 0; i < groupIdx; i++) {
    startCursor += (dataset.dayGroups[i] && Array.isArray(dataset.dayGroups[i].subCols))
      ? dataset.dayGroups[i].subCols.length
      : 0;
  }

  const merged = { LP: '-', 'C-IN': '-', 'C-OUT': '-', LS: '-', LBR_MANUAL: '', HM: '-', KET: '-', TL: '-' };
  (Array.isArray(recordsList) ? recordsList : []).forEach(function (rec) {
    if (!rec) return;
    const lp = formatTimeCellDisplay(rec.lemburPagi);
    const cin = formatTimeCellDisplay(rec.checkIn);
    const cout = formatTimeCellDisplay(rec.checkOut);
    const ls = formatTimeCellDisplay(rec.lemburSore);
    const parsedLbr = parseManualLbrInput(rec.jamLembur);
    const hk = parseStatusKehadiranToHmKetLocal(rec.statusKehadiran);
    const tlRaw = String(rec.statusTerlambat != null ? rec.statusTerlambat : '').trim();
    const tl = tlRaw !== '' ? tlRaw : '-';

    if (lp !== '-') merged.LP = lp;
    if (cin !== '-') merged['C-IN'] = cin;
    if (cout !== '-') merged['C-OUT'] = cout;
    if (ls !== '-') merged.LS = ls;
    if (!parsedLbr.isEmpty && parsedLbr.valid) merged.LBR_MANUAL = parsedLbr.formatted;
    if (hk.ket !== '-') merged.KET = hk.ket;
    if (hk.hm !== '-') merged.HM = hk.hm;
    if (merged.KET === 'A') merged.HM = '-';
    if (tl !== '-') merged.TL = tl;
  });

  group.subCols.forEach(function (sc, subIdx) {
    const slot = mapCanonicalAttendanceSubCol(sc && sc.label, true);
    const cellIdx = startCursor + subIdx;
    if (cellIdx >= row.cells.length) return;
    if (slot === 'LP') row.cells[cellIdx] = { v: merged.LP, bg: '', fg: '' };
    else if (slot === 'C-IN') row.cells[cellIdx] = { v: merged['C-IN'], bg: '', fg: '' };
    else if (slot === 'C-OUT') row.cells[cellIdx] = { v: merged['C-OUT'], bg: '', fg: '' };
    else if (slot === 'LS') row.cells[cellIdx] = { v: merged.LS, bg: '', fg: '' };
    else if (slot === 'LBR') {
      row.cells[cellIdx] = merged.LBR_MANUAL !== ''
        ? { v: merged.LBR_MANUAL, bg: '', fg: '', manual: true }
        : { v: '-', bg: '', fg: '', manual: false };
    }
    else if (slot === 'HM') row.cells[cellIdx] = { v: merged.HM, bg: '', fg: '' };
    else if (slot === 'KET') row.cells[cellIdx] = buildKetCellObject(merged.KET);
    else if (slot === 'TL') row.cells[cellIdx] = { v: merged.TL, bg: '', fg: '' };
  });

  normalizeAttendanceDatasetFormat(dataset, { isBulanan: Boolean(isBulanan) });
}

function ensureBulananPayrollDepsLoaded(onReady) {
  const needKaryawan = !karyawanData || !Array.isArray(karyawanData.rows);
  const needMaster = !gajiBulananMasterData;
  const needKoreksi = !koreksiGajiBulananLoaded;

  if (!needKaryawan && !needMaster && !needKoreksi) {
    if (typeof onReady === 'function') onReady();
    return;
  }

  let remaining = (needMaster ? 1 : 0) + (needKoreksi ? 1 : 0);
  if (needKaryawan) {
    loadKaryawanData(false);
  }
  if (remaining === 0) {
    if (typeof onReady === 'function') onReady();
    return;
  }

  const doneOne = function () {
    remaining--;
    if (remaining <= 0 && typeof onReady === 'function') {
      onReady();
    }
  };

  if (needMaster) loadGajiBulananMaster(false, doneOne);
  if (needKoreksi) loadKoreksiGajiBulanan(false, doneOne);
}

function syncModalEmployeeToLaporanGajiBulanan(row, empInfo, tanggalTitle, onDone) {
  if (!bulananData || !row) {
    if (typeof onDone === 'function') onDone({ synced: false, note: '' });
    return;
  }

  if (isCustomBulananDateRangeActive()) {
    renderLaporanGajiBulananTable();
    if (typeof onDone === 'function') {
      onDone({
        synced: false,
        note: 'Data absen ' + tanggalTitle + ' tersimpan ke DtAbsen & Laporan Gaji Bulanan diperbarui sesuai rentang tanggal aktif.'
      });
    }
    return;
  }

  ensureBulananPayrollDepsLoaded(function () {
    const period = getActiveBulananPeriodInfo();
    const empRef = {
      nik: empInfo.nik,
      noKtp: empInfo.noKtp,
      nama: empInfo.nama
    };
    const sal = findGajiBulananMasterForEmployee(empRef);
    if (!sal || !empRef.nik || !period.bulan || !period.tahun) {
      renderLaporanGajiBulananTable();
      if (typeof onDone === 'function') {
        onDone({
          synced: false,
          note: 'Data absen ' + tanggalTitle + ' tersimpan ke DtAbsen & tampilan Laporan Gaji Bulanan diperbarui.'
        });
      }
      return;
    }

    const stats = computeEmployeeAttendanceStats(row, bulananData);
    const bagian = String(empInfo.bagian || sal.bagian || row.bagian || '').trim();
    const isSecurity = isSecurityBagian(bagian);

    const jamLemburNew = Math.round((Number(stats.totalLemburJam) || 0) * 100) / 100;
    const hariMealNew = isSecurity ? 0 : (Number(stats.hadirHari) || 0);
    const izinNew = Number(stats.izinHari) || 0;
    const sakitNew = Number(stats.sakitHari) || 0;
    const alpaNew = Number(stats.alphaHari) || 0;
    const terlambatNew = Math.max(0, Math.round(Number(stats.telatMenit) || 0));

    const savedKor = getSavedKoreksiGajiBulananForEmployee(empRef);
    const gajiPokok = Math.round(Number(sal.gajiPokok) || 0);
    const tunjProyek = Math.round(Number(sal.tunjProyek) || 0);
    const tunjTransport = Math.round(Number(sal.tunjTransport) || 0);
    const tunjPensiun = Math.round(Number(sal.tunjPensiun) || 0);
    const insentiveProyek = Math.round(Number(sal.insentiveProyek) || 0);

    const uangMakan = calcUangMakanBulanan(hariMealNew);
    const masukLembur = calcLemburBulananNominal(gajiPokok, jamLemburNew);
    const masukFee = savedKor ? Math.max(0, Math.round(Number(savedKor.masukFee) || 0)) : 0;
    const masukBonus = savedKor ? Math.max(0, Math.round(Number(savedKor.masukBonus) || 0)) : 0;
    const masukLainnya = savedKor ? Math.max(0, Math.round(Number(savedKor.masukLainnya) || 0)) : 0;
    const totalPemasukan = masukFee + masukBonus + masukLembur + masukLainnya;

    const koperasi = savedKor ? Math.max(0, Math.round(Number(savedKor.koperasi) || 0)) : Math.max(0, Math.round(Number(sal.koperasi) || 0));
    const sumbangan = savedKor ? Math.max(0, Math.round(Number(savedKor.sumbangan) || 0)) : Math.max(0, Math.round(Number(sal.sumbangan) || 0));
    const bpjsTk = savedKor ? Math.max(0, Math.round(Number(savedKor.bpjsTk) || 0)) : Math.max(0, Math.round(Number(sal.bpjsTk) || 0));
    const bpjsKes = savedKor ? Math.max(0, Math.round(Number(savedKor.bpjsKes) || 0)) : Math.max(0, Math.round(Number(sal.bpjsKes) || 0));
    const bonPinjaman = savedKor ? Math.max(0, Math.round(Number(savedKor.bonPinjaman) || 0)) : Math.max(0, Math.round(Number(sal.bonPinjaman) || 0));
    const potLain = savedKor ? Math.max(0, Math.round(Number(savedKor.potLain) || 0)) : Math.max(0, Math.round(Number(sal.potLain) || 0));

    const gajiKotor = gajiPokok + tunjProyek + tunjTransport + tunjPensiun + uangMakan + insentiveProyek + totalPemasukan;
    const totPotongan = koperasi + sumbangan + bpjsTk + bpjsKes + bonPinjaman + potLain;
    const gajiBersih = gajiKotor - totPotongan;

    const korPayload = {
      nik: empRef.nik,
      nama: empRef.nama,
      bagian: bagian,
      bulan: period.bulan,
      tahun: period.tahun,
      jamLemburAsli: jamLemburNew,
      jamLemburKoreksi: jamLemburNew,
      hariMealAsli: hariMealNew,
      hariMealKoreksi: hariMealNew,
      izinAsli: izinNew,
      izinKoreksi: izinNew,
      sakitAsli: sakitNew,
      sakitKoreksi: sakitNew,
      alpaAsli: alpaNew,
      alpaKoreksi: alpaNew,
      terlambatAsli: terlambatNew,
      terlambatKoreksi: terlambatNew,
      gajiPokok: gajiPokok,
      tunjProyek: tunjProyek,
      tunjTransport: tunjTransport,
      tunjPensiun: tunjPensiun,
      uangMakan: uangMakan,
      insentiveProyek: insentiveProyek,
      masukFee: masukFee,
      masukBonus: masukBonus,
      masukLembur: masukLembur,
      lembur: masukLembur,
      masukLainnya: masukLainnya,
      gajiKotor: gajiKotor,
      koperasi: koperasi,
      sumbangan: sumbangan,
      bpjsTk: bpjsTk,
      bpjsKes: bpjsKes,
      bonPinjaman: bonPinjaman,
      potLain: potLain,
      totPotongan: totPotongan,
      gajiBersih: gajiBersih,
      updatedBy: currentUser ? (currentUser.nama || currentUser.username || '') : ''
    };

    const onSyncOk = function (res) {
      if (res && !res.error) {
        if (res.data && res.data.byKey) {
          koreksiGajiBulananMap = res.data.byKey;
          koreksiGajiBulananLoaded = true;
        }
        const kbSaveKey = buildKoreksiBulananKey(empRef.nik, period);
        saveKoreksiAttCacheEntry('bulanan', kbSaveKey, korPayload);
        lgbSavedSpreadsheetKey = '';
        renderKoreksiBulananGrid();
        renderLaporanGajiBulananTable();
        if (typeof onDone === 'function') {
          onDone({
            synced: true,
            waSynced: Boolean(res.waSynced),
            jamLembur: jamLemburNew,
            hariMeal: hariMealNew,
            gajiBersih: gajiBersih,
            note: 'Data absen ' + tanggalTitle + ' tersimpan di DtAbsen & Laporan Gaji Bulanan (' + period.bulan + ' ' + period.tahun + ') diperbarui \u2022 Lembur: ' + formatNumIndo(jamLemburNew) + ' Jam, Hari Meal: ' + formatNumIndo(hariMealNew) + ' Hari, Gaji Bersih: ' + formatRupiah(gajiBersih) + '.'
          });
        }
      } else {
        renderLaporanGajiBulananTable();
        if (typeof onDone === 'function') {
          onDone({
            synced: false,
            note: 'Data absen tersimpan di DtAbsen, namun gagal menyimpan sinkronisasi Koreksi/Laporan Gaji Bulanan: ' + ((res && res.error) || 'Kesalahan tidak diketahui')
          });
        }
      }
    };

    const onSyncFail = function (err) {
      renderLaporanGajiBulananTable();
      if (typeof onDone === 'function') {
        onDone({
          synced: false,
          note: 'Data absen tersimpan di DtAbsen, namun sinkronisasi Laporan Gaji Bulanan gagal: ' + (err && err.message ? err.message : err)
        });
      }
    };

    if (typeof google !== 'undefined' && google.script && google.script.run) {
      google.script.run
        .withSuccessHandler(onSyncOk)
        .withFailureHandler(onSyncFail)
        .saveKoreksiGajiBulanan(korPayload);
      return;
    }

    postKaryawanApi({ action: 'saveKoreksiGajiBulanan', data: korPayload })
      .then(onSyncOk)
      .catch(onSyncFail);
  });
}

function saveModalInlineEdit(event) {
  if (event && event.preventDefault) event.preventDefault();
  const st = activeModalInlineEdit;
  if (!st || st.loading || st.saving) return;

  const src = activeModalSource || 'harian';
  const dataset = src === 'bulanan' ? bulananData : currentData;
  if (!dataset || activeModalEmpIdx === null || !dataset.rows[activeModalEmpIdx]) return;

  const origIdx = activeModalEmpIdx;
  const row = dataset.rows[origIdx];
  const empInfo = resolveModalEmployeeInfo(row, src);

  const lpVal = formatTimeInputHm(document.getElementById('empInlineLp') && document.getElementById('empInlineLp').value);
  const cinVal = formatTimeInputHm(document.getElementById('empInlineCin') && document.getElementById('empInlineCin').value);
  const coutVal = formatTimeInputHm(document.getElementById('empInlineCout') && document.getElementById('empInlineCout').value);
  const lsVal = formatTimeInputHm(document.getElementById('empInlineLs') && document.getElementById('empInlineLs').value);
  const lbrRaw = (document.getElementById('empInlineLbr') && document.getElementById('empInlineLbr').value || '').trim();
  const parsedLbr = parseManualLbrInput(lbrRaw);
  const statusVal = (document.getElementById('empInlineStatus') && document.getElementById('empInlineStatus').value || '').trim();
  const tlVal = (document.getElementById('empInlineTl') && document.getElementById('empInlineTl').value || '').trim();
  const syncEl = document.getElementById('empInlineSyncLaporan');
  const shouldSyncLaporan = src === 'bulanan' && (!syncEl || syncEl.checked);

  if (!parsedLbr.valid) {
    setModalInlineEditorMsg('error', 'LBR (Jam Lembur) harus berupa angka >= 0 (contoh: 2, 4,5, atau 0).');
    return;
  }

  const lbrPayloadVal = parsedLbr.isEmpty ? '' : String(parsedLbr.value);
  const lbrDisplayVal = parsedLbr.isEmpty ? '' : parsedLbr.formatted;

  if (st.mode === 'create' && !statusVal && !lpVal && !cinVal && !coutVal && !lsVal && parsedLbr.isEmpty) {
    setModalInlineEditorMsg('error', 'Isi minimal Jam Absen, LBR, atau Status Kehadiran terlebih dahulu.');
    return;
  }

  st.form = { lp: lpVal, cin: cinVal, cout: coutVal, ls: lsVal, lbr: lbrDisplayVal, statusKehadiran: statusVal, tl: tlVal };
  st.syncLaporanBulanan = shouldSyncLaporan;
  st.saving = true;
  st.error = '';

  const saveBtn = document.getElementById('empInlineSaveBtn');
  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.textContent = 'Menyimpan ke DtAbsen...';
  }
  setModalInlineEditorMsg('info', 'Menyimpan data absen ke sheet DtAbsen...');

  const onAbsenSaved = function (res) {
    if (!res || res.error) {
      st.saving = false;
      if (res && res.duplicate && Array.isArray(res.records) && res.records.length > 0) {
        st.mode = 'edit';
        st.records = res.records;
        st.selectedRecordIdx = 0;
        st.error = 'Data tanggal ini sudah ada di DtAbsen. Klik "Simpan Perubahan" untuk memperbarui baris yang ada.';
        renderEmployeeModal(origIdx, src);
        updateModalInlineOvertimePreview();
        return;
      }
      st.error = (res && res.error) || 'Gagal menyimpan data absen ke DtAbsen.';
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.textContent = st.mode === 'edit' ? 'Simpan Perubahan' : 'Tambah & Simpan';
      }
      setModalInlineEditorMsg('error', st.error);
      return;
    }

    let finalRecords = [];
    if (st.mode === 'edit' && res.updated && Array.isArray(res.updated.records) && res.updated.records.length > 0) {
      finalRecords = res.updated.records;
    } else if (st.mode === 'create' && res.created) {
      finalRecords = [res.created];
    } else {
      finalRecords = [{
        lemburPagi: lpVal,
        checkIn: cinVal,
        checkOut: coutVal,
        lemburSore: lsVal,
        jamLembur: lbrDisplayVal,
        statusKehadiran: statusVal,
        statusTerlambat: tlVal
      }];
    }

    const editedGroupIdx = st.groupIdx;
    const editedTanggalTitle = st.tanggalTitle;

    // 1. Perbarui dataset lokal segera agar ringkasan modal & tabel utama langsung berubah
    applySavedAbsenRecordsToDatasetRow(dataset, origIdx, editedGroupIdx, finalRecords, src === 'bulanan');
    if (src === 'bulanan') {
      renderBulananTableBody();
    } else {
      renderTableBody();
      renderDashboard(currentData);
    }

    // 2. Tutup panel inline edit & sorot baris yang baru disimpan
    activeModalInlineEdit = null;
    activeModalSavedFlashGroupIdx = editedGroupIdx;
    renderEmployeeModal(origIdx, src);
    setTimeout(function () {
      if (activeModalSavedFlashGroupIdx === editedGroupIdx) {
        activeModalSavedFlashGroupIdx = null;
      }
    }, 2400);

    // 3. Sinkronkan juga ke Laporan Gaji Bulanan (KoreksiGajiBulanan + LaporanGajiWA) jika mode bulanan
    if (shouldSyncLaporan) {
      setModalInlineSaveBanner('info', 'Tersimpan di DtAbsen! Menyinkronkan perubahan ke Laporan Gaji Bulanan...');
      setModalFooterSyncInfo('Menyinkronkan ke Laporan Gaji Bulanan...');
      syncModalEmployeeToLaporanGajiBulanan(dataset.rows[origIdx], empInfo, editedTanggalTitle, function (syncRes) {
        if (syncRes && syncRes.synced) {
          setModalInlineSaveBanner('success', syncRes.note);
          setModalFooterSyncInfo('\u2713 Tersimpan di DtAbsen & Laporan Gaji Bulanan');
        } else {
          setModalInlineSaveBanner('success', (syncRes && syncRes.note) || ('Data absen ' + editedTanggalTitle + ' berhasil disimpan ke DtAbsen.'));
          setModalFooterSyncInfo('\u2713 Tersimpan di DtAbsen');
        }
      });
    } else {
      if (src === 'bulanan') {
        renderKoreksiBulananGrid();
        renderLaporanGajiBulananTable();
      }
      setModalInlineSaveBanner('success', 'Data absen ' + editedTanggalTitle + ' berhasil disimpan ke sheet DtAbsen.');
      setModalFooterSyncInfo('\u2713 Tersimpan di DtAbsen');
    }
  };

  const onAbsenFail = function (err) {
    st.saving = false;
    st.error = 'Gagal menyimpan ke DtAbsen: ' + (err && err.message ? err.message : err);
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.textContent = st.mode === 'edit' ? 'Simpan Perubahan' : 'Tambah & Simpan';
    }
    setModalInlineEditorMsg('error', st.error);
  };

  if (st.mode === 'edit') {
    const rec = st.records[st.selectedRecordIdx];
    if (!rec) {
      onAbsenFail(new Error('Data baris DtAbsen tidak ditemukan.'));
      return;
    }
    const updatePayload = {
      rowNumber: rec.rowNumber,
      id: rec.id,
      nik: rec.nik || empInfo.nik,
      tanggal: rec.tanggal || st.tanggalYmd,
      lemburPagi: lpVal,
      checkIn: cinVal,
      checkOut: coutVal,
      lemburSore: lsVal,
      jamLembur: lbrPayloadVal,
      statusKehadiran: statusVal,
      statusTerlambat: tlVal
    };
    if (typeof google !== 'undefined' && google.script && google.script.run) {
      google.script.run
        .withSuccessHandler(onAbsenSaved)
        .withFailureHandler(onAbsenFail)
        .updateAbsenRecord(updatePayload);
      return;
    }
    postKaryawanApi({ action: 'updateAbsen', data: updatePayload })
      .then(onAbsenSaved)
      .catch(onAbsenFail);
  } else {
    const pengabsen = (currentUser && (currentUser.nama || currentUser.username))
      ? (currentUser.nama || currentUser.username)
      : 'Admin';
    const createPayload = {
      namaPengguna: pengabsen,
      nik: empInfo.nik,
      nama: empInfo.nama,
      status: empInfo.status,
      bagian: empInfo.bagian,
      tanggal: st.tanggalYmd,
      lemburPagi: lpVal,
      checkIn: cinVal,
      checkOut: coutVal,
      lemburSore: lsVal,
      jamLembur: lbrPayloadVal,
      statusKehadiran: statusVal,
      statusTerlambat: tlVal
    };
    if (typeof google !== 'undefined' && google.script && google.script.run) {
      google.script.run
        .withSuccessHandler(onAbsenSaved)
        .withFailureHandler(onAbsenFail)
        .createAbsenRecord(createPayload);
      return;
    }
    postKaryawanApi({ action: 'createAbsen', data: createPayload })
      .then(onAbsenSaved)
      .catch(onAbsenFail);
  }
}

function openLaporanBulananFromEmployeeModal() {
  closeEmployeeModal();
  navigateTo('laporan-bulanan');
  renderLaporanGajiBulananTable();
}

function resolveEmployeePhotoUrl(row, overrideFoto) {
  const directOverride = String(overrideFoto || '').trim();
  if (directOverride && directOverride !== '-') return directOverride;

  if (karyawanData && Array.isArray(karyawanData.rows) && row) {
    const nikKey = normalizeTextKey(row.nik || activeModalEmpNik || '');
    const namaKey = normalizeTextKey(row.nama || '');
    const bagianKey = normalizeTextKey(row.bagian || '');
    let matched = null;
    if (nikKey) {
      matched = karyawanData.rows.find(function (k) {
        return normalizeTextKey(k.nik) === nikKey;
      }) || null;
    }
    if (!matched && namaKey && bagianKey) {
      matched = karyawanData.rows.find(function (k) {
        return normalizeTextKey(k.nama) === namaKey && normalizeTextKey(k.bagian) === bagianKey;
      }) || null;
    }
    if (!matched && namaKey) {
      matched = karyawanData.rows.find(function (k) {
        return normalizeTextKey(k.nama) === namaKey;
      }) || null;
    }
    if (matched && matched.foto) {
      const mFoto = String(matched.foto).trim();
      if (mFoto && mFoto !== '-') return mFoto;
    }
  }

  const rowFoto = row && row.foto ? String(row.foto).trim() : '';
  if (rowFoto && rowFoto !== '-') return rowFoto;
  return '';
}

function renderEmployeeModalPhoto(row, overrideFoto) {
  const photoSlot = document.getElementById('modalEmpPhoto');
  if (!photoSlot) return;
  const nama = (row && row.nama) ? row.nama : '-';
  const fotoUrl = resolveEmployeePhotoUrl(row, overrideFoto);
  photoSlot.innerHTML = buildAvatarHtml(fotoUrl, nama);
}

function renderEmployeeModal(origIdx, sourceKey) {
  const src = sourceKey || activeModalSource || 'harian';
  const dataset = src === 'bulanan' ? bulananData : currentData;
  if (!dataset || !dataset.rows[origIdx]) return;
  const row = dataset.rows[origIdx];
  const stats = computeEmployeeAttendanceStats(row, dataset);
  const normLemburRules = stats.normLemburRules;
  const lemburRounding = stats.lemburRounding;
  const hadirHari = stats.hadirHari;
  const totalSH = stats.totalSH;
  const lemburHari = stats.lemburHari;
  const lemburLppCount = stats.lemburLppCount;
  const lemburLpsCount = stats.lemburLpsCount;
  const totalLemburAktual = stats.totalLemburAktual;
  const totalLemburJam = stats.totalLemburJam;
  const izinHari = stats.izinHari;
  const sakitHari = stats.sakitHari;
  const alphaHari = stats.alphaHari;
  const cutiHari = stats.cutiHari;
  const lainnyaMap = stats.lainnyaMap;
  const telatKali = stats.telatKali;
  const telatMenit = stats.telatMenit;
  const dailyDetails = stats.dailyDetails;
  activeModalLastDailyDetails = dailyDetails;

  const allowEdit = canEditAttendanceFromModal();
  const colSpanCount = allowEdit ? 12 : 11;

  const actionTh = document.getElementById('modalActionColHead');
  if (actionTh) actionTh.style.display = allowEdit ? '' : 'none';
  const editHintEl = document.getElementById('modalEditHint');
  if (editHintEl) {
    editHintEl.style.display = allowEdit ? 'inline-block' : 'none';
    editHintEl.innerHTML = src === 'bulanan'
      ? 'Klik <strong>Edit</strong> pada baris tanggal untuk mengubah data absen (tersimpan ke <strong>DtAbsen</strong> &amp; otomatis sinkron ke <strong>Laporan Gaji Bulanan</strong>).'
      : 'Klik <strong>Edit</strong> pada baris tanggal untuk mengubah data absen langsung ke <strong>DtAbsen</strong>.';
  }
  const goLgbBtn = document.getElementById('modalGoLaporanBulananBtn');
  if (goLgbBtn) {
    const canSeeLgb = src === 'bulanan' && (!currentUser || hasMenuAccess('laporan-bulanan'));
    goLgbBtn.style.display = canSeeLgb ? 'inline-flex' : 'none';
  }

  renderEmployeeModalPhoto(row, activeModalEmpFoto);
  document.getElementById('modalEmpName').textContent = row.nama || '-';
  document.getElementById('modalEmpNo').textContent = 'No. ' + (row.no || '-');
  const nikVal = row.nik || activeModalEmpNik || '';
  const modalNikEl = document.getElementById('modalEmpNik');
  if (modalNikEl) {
    modalNikEl.textContent = 'NIK: ' + nikVal;
    modalNikEl.style.display = nikVal ? 'inline-flex' : 'none';
  }
  document.getElementById('modalEmpBagian').textContent = row.bagian || '-';
  document.getElementById('modalPeriodText').textContent = dataset.subtitle || '';

  document.getElementById('modalLemburRuleInfo').innerHTML = buildLemburRuleInfoHtml(normLemburRules, lemburRounding);

  const lainnyaEntries = Object.keys(lainnyaMap).map(k => k + ': ' + lainnyaMap[k]);
  const lemburSubText = lemburHari > 0
    ? (lemburHari + ' Hari \u2022 Aktual ' + formatNumIndo(totalLemburAktual) + ' jam')
    : '0 Hari (LPS / LPP)';

  const cards = [
    { cls: 'hadir', label: 'Hadir', val: formatNumIndo(hadirHari) + ' Hari', sub: 'Total HM: ' + formatNumIndo(totalSH) },
    { cls: 'lembur', label: 'Lembur', val: formatNumIndo(totalLemburJam) + ' Jam', sub: lemburSubText },
    { cls: 'izin', label: 'Izin (I)', val: izinHari + ' Hari', sub: cutiHari > 0 ? ('Cuti: ' + cutiHari + ' Hari') : 'Tidak masuk izin' },
    { cls: 'sakit', label: 'Sakit (S)', val: sakitHari + ' Hari', sub: 'Keterangan sakit' },
    { cls: 'alpha', label: 'Alpha (A)', val: alphaHari + ' Hari', sub: 'Tanpa keterangan' },
    { cls: 'telat', label: 'Terlambat', val: telatKali + ' Kali', sub: 'Total ' + formatNumIndo(telatMenit) + ' menit' }
  ];

  if (lainnyaEntries.length > 0) {
    cards.push({
      cls: '',
      label: 'Lainnya',
      val: lainnyaEntries.length + ' Kode',
      sub: lainnyaEntries.join(', ')
    });
  }

  document.getElementById('modalSummaryGrid').innerHTML = cards.map(c =>
    '<div class="stat-box ' + c.cls + '">'
    + '<div class="stat-label">' + escapeHtml(c.label) + '</div>'
    + '<div class="stat-val">' + escapeHtml(c.val) + '</div>'
    + '<div class="stat-sub">' + escapeHtml(c.sub) + '</div>'
    + '</div>'
  ).join('');

  document.getElementById('modalDailyBody').innerHTML = dailyDetails.map((d, dIdx) => {
    const hasOtEntry = d.otInfo.entries && d.otInfo.entries.length > 0;
    const otPointsHtml = hasOtEntry
      ? '<span class="ot-total-badge">' + escapeHtml(formatNumIndo(d.otInfo.totalPoints)) + ' Jam</span>'
      : '-';
    const isEditingThis = Boolean(activeModalInlineEdit && activeModalInlineEdit.detailIdx === dIdx);
    const isFlashed = activeModalSavedFlashGroupIdx !== null && activeModalSavedFlashGroupIdx === d.groupIdx;
    const rowCls = isEditingThis ? ' class="emp-editing-source-row"' : (isFlashed ? ' class="emp-saved-flash-row"' : '');
    const actionCell = allowEdit
      ? '<td><button type="button" class="emp-row-edit-btn' + (isEditingThis ? ' active' : '') + '" onclick="openModalInlineEdit(' + dIdx + ')" title="Edit absen tanggal ' + escapeHtml(d.tanggal) + '">' + (isEditingThis ? 'Tutup' : '&#x270E; Edit') + '</button></td>'
      : '';

    const dataRowHtml = '<tr' + rowCls + '>'
      + '<td style="font-weight:600;">' + escapeHtml(d.tanggal) + '</td>'
      + '<td><span class="status-pill ' + d.statusClass + '">' + escapeHtml(d.statusText) + '</span></td>'
      + '<td>' + escapeHtml(d.vals.LPP) + '</td>'
      + '<td>' + escapeHtml(d.vals.CIN) + '</td>'
      + '<td>' + escapeHtml(d.vals.COT) + '</td>'
      + '<td>' + escapeHtml(d.vals.LPS) + '</td>'
      + '<td>' + escapeHtml(d.vals.SH) + '</td>'
      + '<td>' + escapeHtml(d.vals.KET || '-') + '</td>'
      + '<td class="col-ot-calc">' + renderOvertimeCalcHtml(d.otInfo) + '</td>'
      + '<td>' + otPointsHtml + '</td>'
      + '<td>' + escapeHtml(d.vals.TL) + '</td>'
      + actionCell
      + '</tr>';

    if (isEditingThis) {
      return dataRowHtml + buildModalInlineEditorRowHtml(colSpanCount);
    }
    return dataRowHtml;
  }).join('');

  document.getElementById('modalDailyFoot').innerHTML =
    '<tr>'
    + '<td>TOTAL REKAPITULASI</td>'
    + '<td>' + escapeHtml(formatNumIndo(hadirHari) + ' Hari Hadir') + '</td>'
    + '<td>' + (lemburLppCount > 0 ? escapeHtml(lemburLppCount + 'x') : '-') + '</td>'
    + '<td>-</td>'
    + '<td>-</td>'
    + '<td>' + (lemburLpsCount > 0 ? escapeHtml(lemburLpsCount + 'x') : '-') + '</td>'
    + '<td>' + escapeHtml(formatNumIndo(totalSH)) + '</td>'
    + '<td>-</td>'
    + '<td class="col-ot-calc">' + (totalLemburAktual > 0 ? escapeHtml('Total Aktual: ' + formatNumIndo(totalLemburAktual) + ' jam (' + lemburHari + ' hari)') : '-') + '</td>'
    + '<td><span class="ot-total-badge">' + escapeHtml(formatNumIndo(totalLemburJam)) + ' Jam</span></td>'
    + '<td>' + escapeHtml(formatNumIndo(telatMenit)) + '</td>'
    + (allowEdit ? '<td>-</td>' : '')
    + '</tr>';

  if (activeModalInlineEdit && !activeModalInlineEdit.loading) {
    updateModalInlineOvertimePreview();
  }
}

function applyFreshLemburConfig(freshConfig) {
  if (!freshConfig || freshConfig.error) return;
  const freshRules = Array.isArray(freshConfig.lemburRules) ? freshConfig.lemburRules : [];
  const freshRounding = Array.isArray(freshConfig.lemburRounding) ? freshConfig.lemburRounding : [];
  let anyChanged = false;
  if (currentData) {
    const c1 = JSON.stringify(freshRules) !== JSON.stringify(currentData.lemburRules)
      || JSON.stringify(freshRounding) !== JSON.stringify(currentData.lemburRounding);
    if (c1) {
      currentData.lemburRules = freshRules;
      currentData.lemburRounding = freshRounding;
      normalizeAttendanceDatasetFormat(currentData);
      renderTableBody();
      renderDashboard(currentData);
      anyChanged = true;
    }
  }
  if (bulananData) {
    const c2 = JSON.stringify(freshRules) !== JSON.stringify(bulananData.lemburRules)
      || JSON.stringify(freshRounding) !== JSON.stringify(bulananData.lemburRounding);
    if (c2) {
      bulananData.lemburRules = freshRules;
      bulananData.lemburRounding = freshRounding;
      normalizeAttendanceDatasetFormat(bulananData, { isBulanan: true });
      renderBulananTableBody();
      anyChanged = true;
    }
  }
  if (anyChanged && activeModalEmpIdx !== null) {
    renderEmployeeModal(activeModalEmpIdx, activeModalSource);
  }
}

function openEmployeeModal(origIdx, sourceKey, overrideEmp) {
  const src = sourceKey || 'harian';
  const dataset = src === 'bulanan' ? bulananData : currentData;
  if (!dataset || !dataset.rows[origIdx]) return;
  activeModalSource = src;
  activeModalEmpIdx = origIdx;
  activeModalEmpNik = (overrideEmp && overrideEmp.nik)
    ? String(overrideEmp.nik).trim()
    : String(dataset.rows[origIdx].nik || '').trim();
  activeModalEmpFoto = (overrideEmp && overrideEmp.foto)
    ? String(overrideEmp.foto).trim()
    : '';
  activeModalInlineEdit = null;
  activeModalSavedFlashGroupIdx = null;
  activeModalInlineReqSeq++;
  setModalInlineSaveBanner('', '');
  setModalFooterSyncInfo('');
  renderEmployeeModal(origIdx, src);
  document.getElementById('employeeModal').classList.remove('hidden');

  if (!resolveEmployeePhotoUrl(dataset.rows[origIdx], activeModalEmpFoto) && !karyawanData && !karyawanDataLoading) {
    loadKaryawanData(false);
  }

  // Siapkan data master gaji bulanan & koreksi di latar belakang agar sinkronisasi cepat saat mengedit absen bulanan
  if (src === 'bulanan' && canEditAttendanceFromModal()) {
    ensureBulananPayrollDepsLoaded();
  }

  // Sinkronkan aturan terbaru langsung dari sheet DtJamLembur setiap popup dibuka
  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(applyFreshLemburConfig)
      .getLemburConfig();
  } else {
    const paramsObj = { api: 'lembur', _t: String(Date.now()) };
    const params = new URLSearchParams(paramsObj);
    const separator = API_URL.indexOf('?') === -1 ? '?' : '&';
    fetch(API_URL + separator + params.toString(), { method: 'GET', redirect: 'follow' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .catch(function () {
        return fetchJsonp(API_URL, paramsObj);
      })
      .then(applyFreshLemburConfig)
      .catch(function () { /* abaikan gagal sinkronisasi latar belakang */ });
  }
}

function closeEmployeeModal() {
  activeModalEmpIdx = null;
  activeModalEmpNik = '';
  activeModalEmpFoto = '';
  activeModalInlineEdit = null;
  activeModalSavedFlashGroupIdx = null;
  activeModalInlineReqSeq++;
  setModalInlineSaveBanner('', '');
  setModalFooterSyncInfo('');
  document.getElementById('employeeModal').classList.add('hidden');
}

function onModalBackdropClick(event) {
  if (event.target && event.target.id === 'employeeModal') {
    if (activeModalInlineEdit && activeModalInlineEdit.saving) return;
    closeEmployeeModal();
  }
}

function openShortcutHelpModal() {
  const el = document.getElementById('shortcutHelpModal');
  if (el) el.classList.remove('hidden');
}

function closeShortcutHelpModal() {
  const el = document.getElementById('shortcutHelpModal');
  if (el) el.classList.add('hidden');
}

function isModalVisible(modalId) {
  const el = document.getElementById(modalId);
  return Boolean(el && !el.classList.contains('hidden'));
}

function hasAnyOpenModal() {
  const ids = [
    'appAlertModal', 'shortcutHelpModal', 'gajiBulananEditModal', 'gajiBulananViewModal',
    'gajiHarianEditModal', 'gajiHarianViewModal', 'gajiHarianSlipModal',
    'koreksiGajiBulananModal', 'koreksiGajiHarianModal', 'driveFolderPickerModal',
    'karyawanFormModal', 'karyawanViewModal', 'editAbsenModal', 'inputAbsenModal',
    'penggunaFormModal', 'employeeModal'
  ];
  return ids.some(isModalVisible);
}

function getFilteredKaryawanIndicesForModalNav(mode, bagianSelId, searchInpId) {
  if (!karyawanData || !Array.isArray(karyawanData.rows)) return [];
  const bagianVal = ((document.getElementById(bagianSelId) && document.getElementById(bagianSelId).value) || '').trim().toLowerCase();
  const keyword = ((document.getElementById(searchInpId) && document.getElementById(searchInpId).value) || '').trim().toLowerCase();
  const res = [];
  karyawanData.rows.forEach(function (r, idx) {
    if (!r) return;
    if (mode === 'bulanan') {
      if (!isActiveBulananEmployee(r)) return;
    } else if (mode === 'harian') {
      if (String(r.status || '').toLowerCase().indexOf('harian') === -1) return;
    }
    if (bagianVal && String(r.bagian || '').toLowerCase() !== bagianVal) return;
    if (keyword) {
      const hay = [r.nik, r.nama, r.bagian, r.status, r.noKtp, r.noTelp, r.email, r.alamat].join(' ').toLowerCase();
      if (hay.indexOf(keyword) === -1) return;
    }
    res.push(idx);
  });
  return res;
}

function stepIndexInList(list, curIdx, delta) {
  if (!Array.isArray(list) || list.length === 0) return null;
  const pos = list.indexOf(curIdx);
  if (pos === -1) return list[0];
  const nextPos = (pos + delta + list.length) % list.length;
  return list[nextPos];
}

function navigateActiveModalEmployee(step) {
  const delta = step < 0 ? -1 : 1;
  if (isModalVisible('gajiBulananEditModal') && activeGajiBulananEditEmpIdx !== null) {
    const list = getFilteredKaryawanIndicesForModalNav('bulanan', 'filterGajiBulananBagian', 'searchGajiBulanan');
    const nextIdx = stepIndexInList(list, activeGajiBulananEditEmpIdx, delta);
    if (nextIdx !== null && nextIdx !== activeGajiBulananEditEmpIdx) openGajiBulananEditModal(nextIdx);
    return true;
  }
  if (isModalVisible('gajiBulananViewModal') && activeGajiBulananViewEmpIdx !== null) {
    const list = getFilteredKaryawanIndicesForModalNav('bulanan', 'filterGajiBulananBagian', 'searchGajiBulanan');
    const nextIdx = stepIndexInList(list, activeGajiBulananViewEmpIdx, delta);
    if (nextIdx !== null && nextIdx !== activeGajiBulananViewEmpIdx) openGajiBulananViewModal(nextIdx);
    return true;
  }
  if (isModalVisible('koreksiGajiBulananModal') && activeKoreksiBulananEmpIdx !== null) {
    const list = getFilteredKaryawanIndicesForModalNav('bulanan', 'filterKoreksiBulananBagian', 'searchKoreksiBulanan');
    const nextIdx = stepIndexInList(list, activeKoreksiBulananEmpIdx, delta);
    if (nextIdx !== null && nextIdx !== activeKoreksiBulananEmpIdx) openKoreksiGajiBulananModal(nextIdx);
    return true;
  }
  if (isModalVisible('gajiHarianEditModal') && activeGajiEditEmpIdx !== null) {
    const list = getFilteredKaryawanIndicesForModalNav('harian', 'filterGajiHarianBagian', 'searchGajiHarian');
    const nextIdx = stepIndexInList(list, activeGajiEditEmpIdx, delta);
    if (nextIdx !== null && nextIdx !== activeGajiEditEmpIdx) openGajiHarianEditModal(nextIdx);
    return true;
  }
  if (isModalVisible('gajiHarianViewModal') && activeGajiViewEmpIdx !== null) {
    const list = getFilteredKaryawanIndicesForModalNav('harian', 'filterGajiHarianBagian', 'searchGajiHarian');
    const nextIdx = stepIndexInList(list, activeGajiViewEmpIdx, delta);
    if (nextIdx !== null && nextIdx !== activeGajiViewEmpIdx) openGajiHarianViewModal(nextIdx);
    return true;
  }
  if (isModalVisible('koreksiGajiHarianModal') && activeKoreksiEmpIdx !== null) {
    const list = getFilteredKaryawanIndicesForModalNav('harian', 'filterKoreksiHarianBagian', 'searchKoreksiHarian');
    const nextIdx = stepIndexInList(list, activeKoreksiEmpIdx, delta);
    if (nextIdx !== null && nextIdx !== activeKoreksiEmpIdx) openKoreksiGajiHarianModal(nextIdx);
    return true;
  }
  if (isModalVisible('gajiHarianSlipModal') && activeGajiSlipEmpIdx !== null) {
    const list = getFilteredKaryawanIndicesForModalNav('harian', 'filterGajiHarianBagian', 'searchGajiHarian');
    const nextIdx = stepIndexInList(list, activeGajiSlipEmpIdx, delta);
    if (nextIdx !== null && nextIdx !== activeGajiSlipEmpIdx) openGajiHarianSlipModal(nextIdx);
    return true;
  }
  if (isModalVisible('employeeModal') && activeModalEmpIdx !== null) {
    const ds = activeModalSource === 'bulanan' ? bulananData : currentData;
    if (ds && Array.isArray(ds.rows) && ds.rows.length > 0) {
      const nextIdx = (activeModalEmpIdx + delta + ds.rows.length) % ds.rows.length;
      if (nextIdx !== activeModalEmpIdx) openEmployeeModal(nextIdx, activeModalSource);
      return true;
    }
  }
  return false;
}

function submitFormOrClickBtn(formId, btnId, fallbackFn, eventObj) {
  const btn = btnId ? document.getElementById(btnId) : null;
  if (btn && btn.disabled) return true;
  const form = formId ? document.getElementById(formId) : null;
  if (form && typeof form.requestSubmit === 'function') {
    form.requestSubmit(btn || undefined);
    return true;
  }
  if (typeof fallbackFn === 'function') {
    fallbackFn(eventObj);
    return true;
  }
  if (btn) {
    btn.click();
    return true;
  }
  return false;
}

function triggerGlobalSaveShortcut(e) {
  if (isModalVisible('appAlertModal')) {
    if (!appAlertLocked && typeof appAlertConfirmHandler === 'function') {
      runAppAlertConfirm();
      return true;
    }
    return false;
  }
  if (isModalVisible('gajiBulananEditModal')) {
    return submitFormOrClickBtn('gajiBulananEditForm', 'gbeSaveBtn', submitGajiBulananEditForm, e);
  }
  if (isModalVisible('gajiHarianEditModal')) {
    return submitFormOrClickBtn('gajiHarianEditForm', 'gheSaveBtn', submitGajiHarianEditForm, e);
  }
  if (isModalVisible('koreksiGajiBulananModal')) {
    return submitFormOrClickBtn('koreksiGajiBulananForm', 'kbSaveBtn', submitKoreksiGajiBulananForm, e);
  }
  if (isModalVisible('koreksiGajiHarianModal')) {
    return submitFormOrClickBtn('koreksiGajiHarianForm', 'khSaveBtn', submitKoreksiGajiHarianForm, e);
  }
  if (isModalVisible('karyawanFormModal')) {
    return submitFormOrClickBtn('karyawanForm', 'kfSaveBtn', submitKaryawanForm, e);
  }
  if (isModalVisible('inputAbsenModal')) {
    return submitFormOrClickBtn('inputAbsenForm', 'iaSaveBtn', submitInputAbsenForm, e);
  }
  if (isModalVisible('editAbsenModal')) {
    const eaForm = document.getElementById('editAbsenForm');
    if (eaForm && eaForm.style.display !== 'none') {
      return submitFormOrClickBtn('editAbsenForm', 'eaSaveBtn', submitEditAbsenForm, e);
    }
  }
  if (isModalVisible('employeeModal') && activeModalInlineEdit && !activeModalInlineEdit.loading) {
    return submitFormOrClickBtn('empInlineEditForm', 'empInlineSaveBtn', saveModalInlineEdit, e);
  }
  if (isModalVisible('penggunaFormModal')) {
    return submitFormOrClickBtn('penggunaForm', 'pfSaveBtn', submitPenggunaForm, e);
  }
  if (!hasAnyOpenModal()) {
    if (activePageId === 'laporan-bulanan') {
      saveLaporanGajiBulananToSpreadsheet();
      return true;
    }
    if (activePageId === 'laporan-harian') {
      saveLaporanGajiToSpreadsheet();
      return true;
    }
    if (activePageId === 'setting' && activeSettingSubPage === 'perusahaan') {
      return submitFormOrClickBtn('perusahaanForm', 'perusahaanSaveBtn', submitPerusahaanForm, e);
    }
    if (activePageId === 'waktu-aktif-wa') {
      return submitFormOrClickBtn('waGajiConfigForm', 'waCfgSaveBtn', submitWaGajiActiveConfigForm, e);
    }
  }
  return false;
}

function focusActivePageSearch() {
  const searchMap = {
    'absen-bulanan': 'searchBulananNama',
    'absen-harian': 'searchNama',
    'data-karyawan': 'searchKaryawan',
    'gaji-bulanan': 'searchGajiBulanan',
    'gaji-harian': 'searchGajiHarian',
    'koreksi-bulanan': 'searchKoreksiBulanan',
    'koreksi-harian': 'searchKoreksiHarian',
    'edit-absen': 'searchEditAbsen',
    'pengguna': 'searchPengguna'
  };
  if (isModalVisible('driveFolderPickerModal')) {
    const dfpInp = document.getElementById('dfpSearchFolder');
    if (dfpInp) { dfpInp.focus(); dfpInp.select(); return true; }
  }
  if (hasAnyOpenModal()) return false;
  const targetId = searchMap[activePageId];
  const inp = targetId ? document.getElementById(targetId) : null;
  if (inp) {
    inp.focus();
    inp.select();
    return true;
  }
  return false;
}

function triggerActivePageRefresh() {
  if (hasAnyOpenModal()) return false;
  if (activePageId === 'absen-bulanan') { refreshBulananData(); return true; }
  if (activePageId === 'absen-harian' || activePageId === 'dashboard') { loadData(); return true; }
  if (activePageId === 'data-karyawan' || activePageId === 'edit-absen') { loadKaryawanData(true); return true; }
  if (activePageId === 'gaji-bulanan') { refreshGajiBulananData(); return true; }
  if (activePageId === 'gaji-harian') { refreshGajiHarianData(); return true; }
  if (activePageId === 'koreksi-bulanan') { refreshKoreksiBulananData(); return true; }
  if (activePageId === 'koreksi-harian') { refreshKoreksiHarianData(); return true; }
  if (activePageId === 'laporan-bulanan') { refreshLaporanBulananData(); return true; }
  if (activePageId === 'laporan-harian') { refreshLaporanHarianData(); return true; }
  if (activePageId === 'pengguna') { loadPenggunaData(true); return true; }
  if (activePageId === 'waktu-aktif-wa') { loadWaGajiActiveConfig(true); return true; }
  return false;
}

function triggerActivePrintShortcut() {
  if (isModalVisible('gajiHarianSlipModal')) {
    printGajiHarianSlip();
    return true;
  }
  if (hasAnyOpenModal()) return false;
  if (activePageId === 'laporan-bulanan') {
    printLaporanGajiBulanan();
    return true;
  }
  if (activePageId === 'laporan-harian') {
    printLaporanGajiHarian();
    return true;
  }
  if (activePageId === 'absen-bulanan' || activePageId === 'absen-harian') {
    window.print();
    return true;
  }
  return false;
}

document.addEventListener('keydown', function (e) {
  const key = e.key || '';
  const keyLower = key.toLowerCase();
  const isCtrlOrMeta = e.ctrlKey || e.metaKey;
  const activeEl = document.activeElement;
  const tagName = activeEl && activeEl.tagName ? activeEl.tagName.toUpperCase() : '';
  const isTypingField = tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT' || Boolean(activeEl && activeEl.isContentEditable);

  // 1. F1 atau Alt+H -> Buka / Tutup Modal Panduan Shortcut
  if (key === 'F1' || (e.altKey && !isCtrlOrMeta && keyLower === 'h')) {
    e.preventDefault();
    if (isModalVisible('shortcutHelpModal')) {
      closeShortcutHelpModal();
    } else {
      openShortcutHelpModal();
    }
    return;
  }

  // 2. Escape -> Bersihkan kotak pencarian jika fokus & tidak ada modal, atau tutup modal paling atas
  if (key === 'Escape') {
    if (isModalVisible('appAlertModal')) {
      closeAppAlert();
      return;
    }
    if (isModalVisible('shortcutHelpModal')) {
      closeShortcutHelpModal();
      return;
    }
    if (!hasAnyOpenModal() && activeEl && tagName === 'INPUT' && activeEl.type === 'search' && activeEl.value) {
      e.preventDefault();
      activeEl.value = '';
      activeEl.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    if (isModalVisible('employeeModal') && activeModalInlineEdit) {
      cancelModalInlineEdit();
      return;
    }
    closeEmployeeModal();
    closeGajiHarianSlipModal();
    closeGajiHarianEditModal();
    closeGajiHarianViewModal();
    closeGajiBulananEditModal();
    closeGajiBulananViewModal();
    closeKoreksiGajiHarianModal();
    closeKoreksiGajiBulananModal();
    closeDriveFolderPickerModal();
    closeKaryawanViewModal();
    closeKaryawanFormModal();
    closeEditAbsenModal();
    closeInputAbsenModal();
    closePenggunaFormModal();
    return;
  }

  // 3. Saat Dialog Konfirmasi (#appAlertModal) terbuka -> Enter langsung setujui / tutup
  if (isModalVisible('appAlertModal')) {
    if (key === 'Enter' && !appAlertLocked) {
      e.preventDefault();
      if (typeof appAlertConfirmHandler === 'function') {
        runAppAlertConfirm();
      } else {
        closeAppAlert();
      }
    }
    return;
  }

  // 4. Ctrl+S / Ctrl+Enter / Alt+S -> Simpan Form atau Laporan Aktif
  if ((isCtrlOrMeta && (keyLower === 's' || key === 'Enter')) || (e.altKey && !isCtrlOrMeta && keyLower === 's')) {
    e.preventDefault();
    triggerGlobalSaveShortcut(e);
    return;
  }

  // 5. Alt + Panah Kiri / Panah Kanan -> Pindah Karyawan Sebelumnya / Berikutnya di dalam Modal
  if (e.altKey && !isCtrlOrMeta && (key === 'ArrowLeft' || key === 'ArrowRight')) {
    if (navigateActiveModalEmployee(key === 'ArrowLeft' ? -1 : 1)) {
      e.preventDefault();
      return;
    }
  }

  // 6. Alt + Delete -> Hapus Gaji Harian / Reset Koreksi ke Data Asli
  if (e.altKey && !isCtrlOrMeta && (key === 'Delete' || key === 'Backspace')) {
    if (isModalVisible('gajiHarianEditModal')) {
      const delBtn = document.getElementById('gheDeleteBtn');
      if (delBtn && !delBtn.disabled) {
        e.preventDefault();
        confirmDeleteGajiHarianMaster();
        return;
      }
    }
    if (isModalVisible('koreksiGajiBulananModal') && activeKoreksiBulananCtx && activeKoreksiBulananCtx.hasSaved) {
      e.preventDefault();
      resetKoreksiGajiBulananToOriginal();
      return;
    }
    if (isModalVisible('koreksiGajiHarianModal') && activeKoreksiCtx && activeKoreksiCtx.hasSaved) {
      e.preventDefault();
      resetKoreksiGajiToOriginal();
      return;
    }
  }

  // 7. Navigasi Enter / Shift+Enter antar input pada Form Koreksi Gaji Bulanan & Harian
  if ((key === 'Enter') && !isCtrlOrMeta && !e.altKey && activeEl && tagName === 'INPUT') {
    const korForm = activeEl.closest ? activeEl.closest('#koreksiGajiBulananForm, #koreksiGajiHarianForm') : null;
    if (korForm) {
      const navInputs = Array.from(korForm.querySelectorAll('input:not([type="hidden"]):not([readonly]):not(:disabled)'));
      const idx = navInputs.indexOf(activeEl);
      if (idx !== -1) {
        e.preventDefault();
        const nextIdx = e.shiftKey ? idx - 1 : idx + 1;
        if (nextIdx >= 0 && nextIdx < navInputs.length) {
          navInputs[nextIdx].focus();
          if (typeof navInputs[nextIdx].select === 'function') navInputs[nextIdx].select();
        } else if (!e.shiftKey) {
          triggerGlobalSaveShortcut(e);
        }
        return;
      }
    }
  }

  // 8. Ctrl+F atau tombol '/' (saat tidak mengetik) -> Fokus Kotak Cari Karyawan
  if ((isCtrlOrMeta && !e.altKey && keyLower === 'f') || (!isCtrlOrMeta && !e.altKey && !isTypingField && key === '/')) {
    if (focusActivePageSearch()) {
      e.preventDefault();
      return;
    }
  }

  // 9. Alt+R -> Refresh halaman aktif
  if (e.altKey && !isCtrlOrMeta && keyLower === 'r') {
    if (triggerActivePageRefresh()) {
      e.preventDefault();
      return;
    }
  }

  // 10. Alt+B -> Toggle Sidebar
  if (e.altKey && !isCtrlOrMeta && keyLower === 'b') {
    e.preventDefault();
    toggleSidebar();
    return;
  }

  // 11. Ctrl+P -> Cetak Laporan / Slip / Tabel Aktif
  if (isCtrlOrMeta && !e.altKey && keyLower === 'p') {
    if (triggerActivePrintShortcut()) {
      e.preventDefault();
      return;
    }
  }
});

/* ==================== MODUL DATA KARYAWAN ==================== */
const AVATAR_COLORS = ['#2563eb', '#0891b2', '#059669', '#d97706', '#dc2626', '#7c3aed', '#db2777', '#4f46e5'];

function getInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getAvatarColor(seedStr) {
  let hash = 0;
  const s = String(seedStr || 'K');
  for (let i = 0; i < s.length; i++) {
    hash = ((hash << 5) - hash) + s.charCodeAt(i);
    hash |= 0;
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function normalizePhotoUrl(rawUrl) {
  const s = String(rawUrl || '').trim();
  if (!s || s === '-') return '';
  const driveFileMatch = s.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveFileMatch) {
    return 'https://drive.google.com/thumbnail?id=' + driveFileMatch[1] + '&sz=w240';
  }
  const driveIdMatch = s.match(/drive\.google\.com\/(?:open|uc)\?[^#]*\bid=([a-zA-Z0-9_-]+)/);
  if (driveIdMatch) {
    return 'https://drive.google.com/thumbnail?id=' + driveIdMatch[1] + '&sz=w240';
  }
  return s;
}

function buildAvatarHtml(fotoUrl, nama) {
  const url = normalizePhotoUrl(fotoUrl);
  const initials = escapeHtml(getInitials(nama));
  const bg = getAvatarColor(nama);
  if (!url) {
    return '<div class="emp-avatar" style="background:' + bg + ';">' + initials + '</div>';
  }
  return '<div class="emp-avatar" style="background:' + bg + ';">'
    + '<img src="' + escapeHtml(url) + '" alt="' + escapeHtml(nama || 'Foto') + '" loading="lazy" '
    + 'onerror="this.parentNode.textContent=\'' + initials + '\';" />'
    + '</div>';
}

function getStatusPillClass(status) {
  const s = String(status || '').trim().toLowerCase();
  if (s.indexOf('bulanan') !== -1) return 'bulanan';
  if (s.indexOf('harian') !== -1) return 'harian';
  return 'lain';
}

function populateKaryawanFilters(data) {
  const statusSel = document.getElementById('filterKaryawanStatus');
  const bagianSel = document.getElementById('filterKaryawanBagian');
  const datalist = document.getElementById('kfBagianOptions');
  const prevStatus = statusSel.value;
  const prevBagian = bagianSel.value;

  const statusList = Array.isArray(data.statusList) ? data.statusList : [];
  let sHtml = '<option value="">Semua Status</option>';
  statusList.forEach(st => {
    const sel = st === prevStatus ? ' selected' : '';
    sHtml += '<option value="' + escapeHtml(st) + '"' + sel + '>' + escapeHtml(st) + '</option>';
  });
  statusSel.innerHTML = sHtml;

  const bagianList = Array.isArray(data.bagianList) ? data.bagianList : [];
  let bHtml = '<option value="">Semua Bagian</option>';
  bagianList.forEach(b => {
    const sel = b === prevBagian ? ' selected' : '';
    bHtml += '<option value="' + escapeHtml(b) + '"' + sel + '>' + escapeHtml(b) + '</option>';
  });
  bagianSel.innerHTML = bHtml;

  if (datalist) {
    datalist.innerHTML = bagianList.map(b => '<option value="' + escapeHtml(b) + '"></option>').join('');
  }

  // Sinkronkan filter dropdown di halaman Edit Data Absen
  const eaStatusSel = document.getElementById('filterEditAbsenStatus');
  const eaBagianSel = document.getElementById('filterEditAbsenBagian');
  if (eaStatusSel) {
    const prevEaStatus = eaStatusSel.value;
    let eaSHtml = '<option value="">Semua Status</option>';
    statusList.forEach(st => {
      const sel = st === prevEaStatus ? ' selected' : '';
      eaSHtml += '<option value="' + escapeHtml(st) + '"' + sel + '>' + escapeHtml(st) + '</option>';
    });
    eaStatusSel.innerHTML = eaSHtml;
  }
  if (eaBagianSel) {
    const prevEaBagian = eaBagianSel.value;
    let eaBHtml = '<option value="">Semua Bagian</option>';
    bagianList.forEach(b => {
      const sel = b === prevEaBagian ? ' selected' : '';
      eaBHtml += '<option value="' + escapeHtml(b) + '"' + sel + '>' + escapeHtml(b) + '</option>';
    });
    eaBagianSel.innerHTML = eaBHtml;
  }

  // Sinkronkan filter Bagian di halaman Gaji Karyawan Harian & Koreksi Gaji Harian (khusus karyawan Harian)
  const ghBagianSel = document.getElementById('filterGajiHarianBagian');
  const khBagianSel = document.getElementById('filterKoreksiHarianBagian');
  if (ghBagianSel || khBagianSel) {
    const harianBagianSet = {};
    (Array.isArray(data.rows) ? data.rows : []).forEach(r => {
      if (String(r.status || '').toLowerCase().indexOf('harian') !== -1) {
        const b = String(r.bagian || '').trim();
        if (b) harianBagianSet[b] = true;
      }
    });
    const ghBagianList = Object.keys(harianBagianSet).sort();
    if (ghBagianSel) {
      const prevGhBagian = ghBagianSel.value;
      let ghBHtml = '<option value="">Semua Bagian</option>';
      ghBagianList.forEach(b => {
        const sel = b === prevGhBagian ? ' selected' : '';
        ghBHtml += '<option value="' + escapeHtml(b) + '"' + sel + '>' + escapeHtml(b) + '</option>';
      });
      ghBagianSel.innerHTML = ghBHtml;
    }
    if (khBagianSel) {
      const prevKhBagian = khBagianSel.value;
      let khBHtml = '<option value="">Semua Bagian</option>';
      ghBagianList.forEach(b => {
        const sel = b === prevKhBagian ? ' selected' : '';
        khBHtml += '<option value="' + escapeHtml(b) + '"' + sel + '>' + escapeHtml(b) + '</option>';
      });
      khBagianSel.innerHTML = khBHtml;
    }
  }

  // Sinkronkan filter Bagian di halaman Gaji Karyawan Bulanan & Koreksi Gaji Bulanan (khusus karyawan Bulanan)
  const gbBagianSel = document.getElementById('filterGajiBulananBagian');
  const kbBagianSel = document.getElementById('filterKoreksiBulananBagian');
  if (gbBagianSel || kbBagianSel) {
    const bulananBagianSet = {};
    (Array.isArray(data.rows) ? data.rows : []).forEach(r => {
      if (String(r.status || '').toLowerCase().indexOf('bulanan') !== -1) {
        const b = String(r.bagian || '').trim();
        if (b) bulananBagianSet[b] = true;
      }
    });
    const kbBagianList = Object.keys(bulananBagianSet).sort();
    if (gbBagianSel) {
      const prevGbBagian = gbBagianSel.value;
      let gbBHtml = '<option value="">Semua Bagian</option>';
      kbBagianList.forEach(b => {
        const sel = b === prevGbBagian ? ' selected' : '';
        gbBHtml += '<option value="' + escapeHtml(b) + '"' + sel + '>' + escapeHtml(b) + '</option>';
      });
      gbBagianSel.innerHTML = gbBHtml;
    }
    if (kbBagianSel) {
      const prevKbBagian = kbBagianSel.value;
      let kbBHtml = '<option value="">Semua Bagian</option>';
      kbBagianList.forEach(b => {
        const sel = b === prevKbBagian ? ' selected' : '';
        kbBHtml += '<option value="' + escapeHtml(b) + '"' + sel + '>' + escapeHtml(b) + '</option>';
      });
      kbBagianSel.innerHTML = kbBHtml;
    }
  }
}

function renderKaryawanAll(data) {
  if (!data || data.error) {
    showError((data && data.error) || 'Gagal memuat sheet DataKaryawan.');
    return;
  }
  showError('');
  karyawanData = data;
  populateKaryawanFilters(data);
  document.getElementById('karyawanUpdatedAt').textContent = 'Terakhir diperbarui: ' + (data.updatedAt || '-');
  const eaUpdated = document.getElementById('editAbsenUpdatedAt');
  if (eaUpdated) eaUpdated.textContent = 'Terakhir diperbarui: ' + (data.updatedAt || '-');
  const ghUpdated = document.getElementById('gajiHarianUpdatedAt');
  if (ghUpdated) ghUpdated.textContent = 'Terakhir diperbarui: ' + (data.updatedAt || '-');
  const gbUpdated = document.getElementById('gajiBulananUpdatedAt');
  if (gbUpdated) gbUpdated.textContent = 'Terakhir diperbarui: ' + (data.updatedAt || '-');
  const khUpdated = document.getElementById('koreksiHarianUpdatedAt');
  if (khUpdated) khUpdated.textContent = 'Terakhir diperbarui: ' + (data.updatedAt || '-');
  const kbUpdated = document.getElementById('koreksiBulananUpdatedAt');
  if (kbUpdated) kbUpdated.textContent = 'Terakhir diperbarui: ' + (data.updatedAt || '-');
  renderKaryawanGrid();
  renderGajiBulananGrid();
  renderGajiHarianGrid();
  renderKoreksiBulananGrid();
  renderKoreksiHarianGrid();
  renderEditAbsenGrid();
  renderLaporanGajiHarianTable();
  renderLaporanGajiBulananTable();
  if (isModalVisible('employeeModal') && activeModalEmpIdx !== null) {
    const activeDs = activeModalSource === 'bulanan' ? bulananData : currentData;
    if (activeDs && Array.isArray(activeDs.rows) && activeDs.rows[activeModalEmpIdx]) {
      renderEmployeeModalPhoto(activeDs.rows[activeModalEmpIdx], activeModalEmpFoto);
    }
  }
}

function renderGajiHarianGrid() {
  const grid = document.getElementById('gajiHarianGrid');
  if (!grid) return;

  if (!karyawanData || !Array.isArray(karyawanData.rows)) {
    grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:36px; color:#64748b;">Memuat data karyawan harian...</div>';
    return;
  }

  const bagianFilter = document.getElementById('filterGajiHarianBagian').value.trim().toLowerCase();
  const keyword = document.getElementById('searchGajiHarian').value.trim().toLowerCase();

  const harianRows = karyawanData.rows
    .map((row, idx) => ({ row: row, idx: idx }))
    .filter(item => String(item.row.status || '').toLowerCase().indexOf('harian') !== -1);

  const filtered = harianRows.filter(item => {
    const r = item.row;
    if (bagianFilter && String(r.bagian || '').toLowerCase() !== bagianFilter) return false;
    if (keyword) {
      const hay = [r.nik, r.nama, r.bagian, r.status, r.noKtp, r.noTelp, r.email, r.alamat].join(' ').toLowerCase();
      if (hay.indexOf(keyword) === -1) return false;
    }
    return true;
  });

  document.getElementById('gajiHarianCounter').textContent =
    'Menampilkan ' + filtered.length + ' dari ' + harianRows.length + ' karyawan harian';
  document.getElementById('gajiHarianBreakdown').textContent =
    'Khusus Karyawan Harian: ' + harianRows.length + ' \u2022 Klik Lihat untuk rekap absen atau Gaji untuk slip gaji mingguan';

  if (filtered.length === 0) {
    grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:40px; color:#64748b; background:#fff; border:1px solid #e2e8f0; border-radius:12px;">Tidak ada data karyawan harian yang sesuai filter.</div>';
    return;
  }

  const canEditGajiHarian = hasMenuAccess('gaji-harian-edit');
  grid.innerHTML = filtered.map(item => {
    const r = item.row;
    const statusLabel = r.status || '-';
    const statusCls = getStatusPillClass(r.status);
    const subLine = 'NIK: ' + (r.nik || '-') + ' \u2022 ' + (r.bagian || '-');

    const gajiBtnHtml = canEditGajiHarian
      ? '<button class="emp-btn emp-btn-gaji" onclick="openGajiHarianEditModal(' + item.idx + ')">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 18V6"/></svg>'
      + 'Gaji</button>'
      : '';

    return '<article class="emp-card">'
      + '<div class="emp-card-head" style="cursor:pointer;" title="Klik untuk melihat profil &amp; data gaji karyawan" onclick="openGajiHarianViewModal(' + item.idx + ')">'
      + buildAvatarHtml(r.foto, r.nama)
      + '<div class="emp-head-text">'
      + '<div class="emp-card-name" title="' + escapeHtml(r.nama) + '">' + escapeHtml(r.nama || '-') + '</div>'
      + '<div class="emp-card-sub" title="' + escapeHtml(subLine) + '">' + escapeHtml(subLine) + '</div>'
      + '</div>'
      + '</div>'
      + '<div class="emp-card-info">'
      + '<div class="emp-info-row"><span class="emp-info-label">Status:</span><span class="emp-status-pill ' + statusCls + '">&#x2713; ' + escapeHtml(statusLabel) + '</span></div>'
      + '<div class="emp-info-row"><span class="emp-info-label">No KTP:</span><span class="emp-info-val" title="' + escapeHtml(r.noKtp) + '">' + escapeHtml(r.noKtp || '-') + '</span></div>'
      + '<div class="emp-info-row"><span class="emp-info-label">Telepon:</span><span class="emp-info-val">' + escapeHtml(r.noTelp || '-') + '</span></div>'
      + '<div class="emp-info-row"><span class="emp-info-label">Email:</span><span class="emp-info-val" title="' + escapeHtml(r.email) + '">' + escapeHtml(r.email || '-') + '</span></div>'
      + '</div>'
      + '<div class="emp-card-actions">'
      + '<button class="emp-btn emp-btn-view" onclick="openGajiHarianViewModal(' + item.idx + ')">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>'
      + 'Lihat</button>'
      + gajiBtnHtml
      + '</div>'
      + '</article>';
  }).join('');
}

function normalizeTextKey(val) {
  return String(val || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function findAttendanceRowIdxForEmployee(emp, rows) {
  if (!emp || !Array.isArray(rows)) return -1;
  const empNik = normalizeTextKey(emp.nik);
  const empNama = normalizeTextKey(emp.nama);
  const empBagian = normalizeTextKey(emp.bagian);

  if (empNik) {
    for (let i = 0; i < rows.length; i++) {
      if (normalizeTextKey(rows[i].nik) === empNik) return i;
    }
  }
  if (empNama && empBagian) {
    for (let i = 0; i < rows.length; i++) {
      if (normalizeTextKey(rows[i].nama) === empNama && normalizeTextKey(rows[i].bagian) === empBagian) return i;
    }
  }
  if (empNama) {
    for (let i = 0; i < rows.length; i++) {
      if (normalizeTextKey(rows[i].nama) === empNama) return i;
    }
  }
  return -1;
}

function openEmptyEmployeeAttendanceModal(emp, dataset) {
  const normLemburRules = normalizeLemburRules(dataset && dataset.lemburRules);
  const lemburRounding = Array.isArray(dataset && dataset.lemburRounding) ? dataset.lemburRounding : [];

  activeModalSource = 'harian';
  activeModalEmpIdx = null;
  activeModalEmpNik = emp.nik || '';
  activeModalEmpFoto = emp.foto || '';

  renderEmployeeModalPhoto(emp, emp.foto);
  document.getElementById('modalEmpName').textContent = emp.nama || '-';
  document.getElementById('modalEmpNo').textContent = 'Harian';
  const modalNikEl = document.getElementById('modalEmpNik');
  if (modalNikEl) {
    modalNikEl.textContent = 'NIK: ' + (emp.nik || '-');
    modalNikEl.style.display = emp.nik ? 'inline-flex' : 'none';
  }
  document.getElementById('modalEmpBagian').textContent = emp.bagian || '-';
  document.getElementById('modalPeriodText').textContent = (dataset && dataset.subtitle) || 'Periode terpilih';
  document.getElementById('modalLemburRuleInfo').innerHTML = buildLemburRuleInfoHtml(normLemburRules, lemburRounding);

  const cards = [
    { cls: 'hadir', label: 'Hadir', val: '0 Hari', sub: 'Total SH: 0' },
    { cls: 'lembur', label: 'Lembur', val: '0 Jam', sub: '0 Hari (LPS / LPP)' },
    { cls: 'izin', label: 'Izin (I)', val: '0 Hari', sub: 'Tidak masuk izin' },
    { cls: 'sakit', label: 'Sakit (S)', val: '0 Hari', sub: 'Keterangan sakit' },
    { cls: 'alpha', label: 'Alpha (A)', val: '0 Hari', sub: 'Tanpa keterangan' },
    { cls: 'telat', label: 'Terlambat', val: '0 Kali', sub: 'Total 0 menit' }
  ];
  document.getElementById('modalSummaryGrid').innerHTML = cards.map(c =>
    '<div class="stat-box ' + c.cls + '">'
    + '<div class="stat-label">' + escapeHtml(c.label) + '</div>'
    + '<div class="stat-val">' + escapeHtml(c.val) + '</div>'
    + '<div class="stat-sub">' + escapeHtml(c.sub) + '</div>'
    + '</div>'
  ).join('');

  document.getElementById('modalDailyBody').innerHTML =
    '<tr><td colspan="10" style="padding:24px; text-align:center; color:#64748b;">'
    + 'Data rekapan absensi tidak ditemukan pada minggu ini untuk NIK <strong>' + escapeHtml(emp.nik || '-') + '</strong> (' + escapeHtml(emp.nama || '-') + ').'
    + '</td></tr>';

  document.getElementById('modalDailyFoot').innerHTML =
    '<tr>'
    + '<td>TOTAL REKAPITULASI</td>'
    + '<td>0 Hari Hadir</td>'
    + '<td>-</td>'
    + '<td>-</td>'
    + '<td>0</td>'
    + '<td>-</td>'
    + '<td>-</td>'
    + '<td class="col-ot-calc">-</td>'
    + '<td><span class="ot-total-badge">0 Jam</span></td>'
    + '<td>0</td>'
    + '</tr>';

  document.getElementById('employeeModal').classList.remove('hidden');
}

function openGajiHarianAbsenModal(karyawanIdx) {
  if (!karyawanData || !karyawanData.rows[karyawanIdx]) return;
  const emp = karyawanData.rows[karyawanIdx];

  if (!currentData || !Array.isArray(currentData.rows)) {
    pendingGajiHarianEmpIdx = karyawanIdx;
    const bulanEl = document.getElementById('filterGajiHarianBulan');
    const tahunEl = document.getElementById('filterGajiHarianTahun');
    const mingguEl = document.getElementById('filterGajiHarianMinggu');
    const filterParams = (bulanEl && bulanEl.value)
      ? { bulan: bulanEl.value, tahun: tahunEl.value, minggu: mingguEl.value }
      : null;
    loadData(filterParams);
    return;
  }

  const matchedIdx = findAttendanceRowIdxForEmployee(emp, currentData.rows);
  if (matchedIdx !== -1) {
    openEmployeeModal(matchedIdx, 'harian', emp);
  } else {
    openEmptyEmployeeAttendanceModal(emp, currentData);
  }
}

function onGajiHarianPeriodFilterChange() {
  const bulan = document.getElementById('filterGajiHarianBulan').value;
  const tahun = document.getElementById('filterGajiHarianTahun').value;
  const minggu = document.getElementById('filterGajiHarianMinggu').value;
  loadData({ bulan: bulan, tahun: tahun, minggu: minggu });
}

function formatRupiah(amount) {
  const n = Math.round(Number(amount) || 0);
  const sign = n < 0 ? '-' : '';
  return sign + 'Rp ' + Math.abs(n).toLocaleString('id-ID');
}

function loadGajiHarianMaster(forceReload, onDone) {
  if (!forceReload && gajiHarianMasterData) {
    if (typeof onDone === 'function') onDone(gajiHarianMasterData);
    return;
  }
  gajiHarianMasterLoading = true;
  gajiHarianMasterError = '';

  const onSuccess = function (res) {
    gajiHarianMasterLoading = false;
    if (!res || res.error) {
      gajiHarianMasterError = (res && res.error) || 'Gagal memuat sheet GJKaryHarian.';
    } else {
      gajiHarianMasterData = res;
      gajiHarianMasterError = '';
    }
    if (activeGajiSlipEmpIdx !== null) {
      renderGajiHarianSlipModal();
    }
    if (activeGajiEditEmpIdx !== null) {
      renderGajiHarianEditModal();
    }
    if (activeGajiViewEmpIdx !== null) {
      renderGajiHarianViewModal();
    }
    if (activeKoreksiEmpIdx !== null) {
      renderKoreksiGajiHarianModal();
    }
    renderLaporanGajiHarianTable();
    if (typeof onDone === 'function') onDone(gajiHarianMasterData);
  };

  const onFailure = function (err) {
    gajiHarianMasterLoading = false;
    gajiHarianMasterError = 'Gagal memuat sheet GJKaryHarian: ' + (err && err.message ? err.message : err);
    if (activeGajiSlipEmpIdx !== null) {
      renderGajiHarianSlipModal();
    }
    if (activeGajiEditEmpIdx !== null) {
      renderGajiHarianEditModal();
    }
    if (activeGajiViewEmpIdx !== null) {
      renderGajiHarianViewModal();
    }
    if (activeKoreksiEmpIdx !== null) {
      renderKoreksiGajiHarianModal();
    }
    if (typeof onDone === 'function') onDone(null);
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .getGajiHarianMaster();
    return;
  }

  const paramsObj = { api: 'gajiHarian', _t: String(Date.now()) };
  const params = new URLSearchParams(paramsObj);
  const separator = API_URL.indexOf('?') === -1 ? '?' : '&';
  fetch(API_URL + separator + params.toString(), { method: 'GET', redirect: 'follow' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .catch(function () {
      return fetchJsonp(API_URL, paramsObj);
    })
    .then(onSuccess)
    .catch(onFailure);
}

function findGajiMasterByNik(emp) {
  if (!emp || !gajiHarianMasterData) return null;
  const empNik = normalizeTextKey(emp.nik);
  const rawKtp = String(emp.noKtp || '').trim();
  const empKtp = (rawKtp && rawKtp !== '-') ? normalizeTextKey(rawKtp) : '';
  const empNama = normalizeTextKey(emp.nama);
  if (empNik && gajiHarianMasterData.byNik && gajiHarianMasterData.byNik[empNik]) {
    return gajiHarianMasterData.byNik[empNik];
  }
  if (empKtp && gajiHarianMasterData.byNik && gajiHarianMasterData.byNik[empKtp]) {
    return gajiHarianMasterData.byNik[empKtp];
  }
  if (empNama && gajiHarianMasterData.byNama && gajiHarianMasterData.byNama[empNama]) {
    return gajiHarianMasterData.byNama[empNama];
  }
  if (Array.isArray(gajiHarianMasterData.rows)) {
    const hit = gajiHarianMasterData.rows.find(function (r) {
      const rNik = normalizeTextKey(r.nik);
      return (empNik && rNik === empNik)
        || (empKtp && rNik === empKtp)
        || (empNama && normalizeTextKey(r.nama) === empNama);
    });
    if (hit) return hit;
  }
  return null;
}

/* ==================== DETAIL PROFIL & GAJI KARYAWAN HARIAN (TOMBOL LIHAT) ==================== */
let activeGajiViewEmpIdx = null;

function openGajiHarianViewModal(karyawanIdx) {
  if (!karyawanData || !karyawanData.rows[karyawanIdx]) return;
  activeGajiViewEmpIdx = karyawanIdx;
  const emp = karyawanData.rows[karyawanIdx];

  document.getElementById('ghvModalTitle').textContent = 'PROFIL & DATA GAJI KARYAWAN HARIAN';
  document.getElementById('ghvModalNik').textContent = 'NIK: ' + (emp.nik || '-');
  document.getElementById('ghvModalBagian').textContent = emp.bagian || '-';
  document.getElementById('gajiHarianViewModal').classList.remove('hidden');

  if (!gajiHarianMasterData && !gajiHarianMasterLoading) {
    document.getElementById('ghvModalBody').innerHTML =
      '<div style="text-align:center; padding:36px 16px; color:#64748b;">'
      + '<div class="spinner" style="margin:0 auto 12px;"></div>'
      + '<div style="font-weight:600; color:#334155;">Memuat data profil &amp; tarif gaji (GJKaryHarian)...</div>'
      + '</div>';
    loadGajiHarianMaster(false, function () {
      renderGajiHarianViewModal();
    });
  } else {
    renderGajiHarianViewModal();
  }
}

function renderGajiHarianViewModal() {
  if (activeGajiViewEmpIdx === null || !karyawanData || !karyawanData.rows[activeGajiViewEmpIdx]) return;
  const r = karyawanData.rows[activeGajiViewEmpIdx];
  const salaryRow = findGajiMasterByNik(r);
  const hasSalary = !!salaryRow;
  const gajiPokok = hasSalary ? Math.round(Number(salaryRow.gajiPokok) || 0) : 0;
  const lemburPerJam = hasSalary ? Math.round(Number(salaryRow.lemburPerJam) || Math.round(gajiPokok / 7)) : 0;
  const ttl = [r.tempatLahir, r.tglLahir].filter(Boolean).join(', ') || '-';

  const salarySectionHtml = hasSalary
    ? '<div class="ghv-salary-cards">'
    + '<div class="ghv-sal-card pokok">'
    + '<div>'
    + '<div class="lbl">Gaji Pokok Harian (Kolom C)</div>'
    + '<div class="val">' + escapeHtml(formatRpDot(gajiPokok)) + '</div>'
    + '<div class="sub">Tarif per hari kerja aktif</div>'
    + '</div>'
    + '</div>'
    + '<div class="ghv-sal-card lembur">'
    + '<div>'
    + '<div class="lbl">Tarif Lembur / Jam (Kolom D)</div>'
    + '<div class="val">' + escapeHtml(formatRpDot(lemburPerJam)) + '</div>'
    + '<div class="sub">Otomatis: Gaji Pokok &divide; 7</div>'
    + '</div>'
    + '</div>'
    + '</div>'
    : '<div style="padding:12px 14px; border-radius:10px; background:#fffbeb; border:1px solid #fde68a; color:#92400e; font-size:12.5px; font-weight:500;">Data tarif gaji untuk NIK <strong>' + escapeHtml(r.nik || '-') + '</strong> belum terdaftar di sheet <strong>GJKaryHarian</strong>.</div>';

  document.getElementById('ghvModalBody').innerHTML =
    '<div class="ghv-hero">'
    + '<div class="ghv-hero-left">'
    + buildAvatarHtml(r.foto, r.nama)
    + '<div>'
    + '<div class="ghv-hero-name">' + escapeHtml(r.nama || '-') + '</div>'
    + '<div class="ghv-hero-sub">NIK: ' + escapeHtml(r.nik || '-') + ' &bull; ' + escapeHtml(r.bagian || '-') + '</div>'
    + '<div class="ghv-hero-badges">'
    + '<span class="ghv-hero-pill">&#x2713; ' + escapeHtml(r.status || 'HARIAN') + '</span>'
    + (r.tglMasuk ? '<span class="ghv-hero-pill">Masuk: ' + escapeHtml(r.tglMasuk) + '</span>' : '')
    + '</div>'
    + '</div>'
    + '</div>'
    + '<div class="ghv-hero-rate">'
    + '<div class="lbl">Gaji Pokok / Hari</div>'
    + '<div class="val">' + escapeHtml(hasSalary ? formatRpDot(gajiPokok) : 'Belum Ada') + '</div>'
    + '</div>'
    + '</div>'
    + '<div>'
    + '<div class="ghv-sec-label"><span>Data Gaji Karyawan Harian</span><span style="font-size:11px; font-weight:600; color:#64748b; text-transform:none;">Sheet: GJKaryHarian</span></div>'
    + salarySectionHtml
    + '</div>'
    + '<div>'
    + '<div class="ghv-sec-label"><span>Data Pribadi &amp; Kepegawaian</span><span style="font-size:11px; font-weight:600; color:#64748b; text-transform:none;">Sheet: DataKaryawan</span></div>'
    + '<div class="emp-detail-grid">'
    + '<div class="emp-detail-item"><div class="lbl">NIK</div><div class="val">' + escapeHtml(r.nik || '-') + '</div></div>'
    + '<div class="emp-detail-item"><div class="lbl">Bagian</div><div class="val">' + escapeHtml(r.bagian || '-') + '</div></div>'
    + '<div class="emp-detail-item"><div class="lbl">No KTP</div><div class="val">' + escapeHtml(r.noKtp || '-') + '</div></div>'
    + '<div class="emp-detail-item"><div class="lbl">No Telepon</div><div class="val">' + escapeHtml(r.noTelp || '-') + '</div></div>'
    + '<div class="emp-detail-item"><div class="lbl">Email</div><div class="val">' + escapeHtml(r.email || '-') + '</div></div>'
    + '<div class="emp-detail-item"><div class="lbl">Tanggal Masuk</div><div class="val">' + escapeHtml(r.tglMasuk || '-') + '</div></div>'
    + '<div class="emp-detail-item full-span"><div class="lbl">Tempat, Tanggal Lahir</div><div class="val">' + escapeHtml(ttl) + '</div></div>'
    + '<div class="emp-detail-item full-span"><div class="lbl">Alamat</div><div class="val">' + escapeHtml(r.alamat || '-') + '</div></div>'
    + '</div>'
    + '</div>';
}

function closeGajiHarianViewModal() {
  const el = document.getElementById('gajiHarianViewModal');
  if (el) el.classList.add('hidden');
  activeGajiViewEmpIdx = null;
}

/* ==================== EDIT & HAPUS MASTER GAJI HARIAN (GJKaryHarian) ==================== */
let activeGajiEditEmpIdx = null;

function formatRpDot(num) {
  const n = Math.max(0, Math.round(Number(num) || 0));
  return 'Rp. ' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function parseRpInputDigits(val) {
  const digits = String(val || '').replace(/[^\d]/g, '');
  if (!digits) return 0;
  const n = parseInt(digits, 10);
  return isNaN(n) ? 0 : n;
}

function setGajiHarianEditMsg(type, text) {
  const el = document.getElementById('gheStatusMsg');
  if (!el) return;
  if (!text) {
    el.className = 'ghe-msg';
    el.textContent = '';
    return;
  }
  el.className = 'ghe-msg show ' + (type || 'warn');
  el.textContent = text;
}

function updateGajiHarianEditSummary(gajiPokokNum) {
  const pokok = Math.max(0, Math.round(Number(gajiPokokNum) || 0));
  const lembur = Math.round(pokok / 7);
  const lemburEl = document.getElementById('gheLemburPerJam');
  const subEl = document.getElementById('gheSummarySub');
  const valEl = document.getElementById('gheSummaryVal');
  if (lemburEl) lemburEl.value = formatRpDot(lembur);
  if (subEl) subEl.textContent = 'Gaji Pokok ' + formatRpDot(pokok) + ' / hari \u2022 Lembur (\u00f7 7) ' + formatRpDot(lembur) + ' / jam';
  if (valEl) valEl.textContent = formatRpDot(pokok);
}

function onGajiHarianPokokInput() {
  const inp = document.getElementById('gheGajiPokok');
  if (!inp) return;
  const num = parseRpInputDigits(inp.value);
  inp.value = num > 0 ? formatRpDot(num) : '';
  updateGajiHarianEditSummary(num);
}

function openGajiHarianEditModal(karyawanIdx) {
  if (!hasMenuAccess('gaji-harian-edit')) return;
  if (!karyawanData || !karyawanData.rows[karyawanIdx]) return;
  activeGajiEditEmpIdx = karyawanIdx;
  const emp = karyawanData.rows[karyawanIdx];

  document.getElementById('gheModalTitle').textContent = 'Edit Gaji Harian \u2014 ' + (emp.nama || '-');
  document.getElementById('ghePhotoSlot').innerHTML = buildAvatarHtml(emp.foto, emp.nama);
  document.getElementById('gheNik').value = emp.nik || '-';
  document.getElementById('gheNama').value = emp.nama || '-';
  document.getElementById('gheBagian').value = emp.bagian || '-';
  setGajiHarianEditMsg('', '');

  document.getElementById('gajiHarianEditModal').classList.remove('hidden');

  if (!gajiHarianMasterData && !gajiHarianMasterLoading) {
    setGajiHarianEditMsg('warn', 'Memuat data tarif gaji dari sheet GJKaryHarian...');
    document.getElementById('gheSaveBtn').disabled = true;
    document.getElementById('gheDeleteBtn').disabled = true;
    loadGajiHarianMaster(false, function () {
      renderGajiHarianEditModal();
    });
  } else {
    renderGajiHarianEditModal();
  }
}

function renderGajiHarianEditModal() {
  if (activeGajiEditEmpIdx === null || !karyawanData || !karyawanData.rows[activeGajiEditEmpIdx]) return;
  const emp = karyawanData.rows[activeGajiEditEmpIdx];
  const salaryRow = findGajiMasterByNik(emp);

  const pokokInp = document.getElementById('gheGajiPokok');
  const saveBtn = document.getElementById('gheSaveBtn');
  const delBtn = document.getElementById('gheDeleteBtn');

  if (!salaryRow) {
    document.getElementById('gheRowNumber').value = '';
    pokokInp.value = '';
    pokokInp.disabled = true;
    saveBtn.disabled = true;
    delBtn.disabled = true;
    updateGajiHarianEditSummary(0);
    setGajiHarianEditMsg('warn', 'Data gaji untuk NIK "' + (emp.nik || '-') + '" belum ada di sheet GJKaryHarian. Form ini hanya dapat mengedit atau menghapus data yang sudah tersedia (tidak bisa tambah data baru).');
    return;
  }

  document.getElementById('gheRowNumber').value = String(salaryRow.rowNumber || '');
  const pokokVal = Math.round(Number(salaryRow.gajiPokok) || 0);
  pokokInp.disabled = false;
  pokokInp.value = formatRpDot(pokokVal);
  saveBtn.disabled = false;
  delBtn.disabled = false;
  updateGajiHarianEditSummary(pokokVal);
  setGajiHarianEditMsg('', '');

  setTimeout(function () {
    if (pokokInp && !pokokInp.disabled) {
      pokokInp.focus();
      pokokInp.select();
    }
  }, 60);
}

function closeGajiHarianEditModal() {
  const el = document.getElementById('gajiHarianEditModal');
  if (el) el.classList.add('hidden');
  activeGajiEditEmpIdx = null;
}

function submitGajiHarianEditForm(event) {
  event.preventDefault();
  if (activeGajiEditEmpIdx === null || !karyawanData || !karyawanData.rows[activeGajiEditEmpIdx]) return;
  const emp = karyawanData.rows[activeGajiEditEmpIdx];
  const rowNum = document.getElementById('gheRowNumber').value;
  if (!rowNum) {
    setGajiHarianEditMsg('error', 'Data tidak ditemukan di sheet GJKaryHarian (tidak bisa tambah data baru).');
    return;
  }

  const gajiPokok = parseRpInputDigits(document.getElementById('gheGajiPokok').value);
  const payload = {
    rowNumber: rowNum,
    nik: emp.nik || '',
    gajiPokok: gajiPokok
  };

  const saveBtn = document.getElementById('gheSaveBtn');
  const delBtn = document.getElementById('gheDeleteBtn');
  saveBtn.disabled = true;
  delBtn.disabled = true;
  setGajiHarianEditMsg('warn', 'Menyimpan perubahan gaji ke sheet GJKaryHarian...');

  const onSuccess = function (res) {
    saveBtn.disabled = false;
    delBtn.disabled = false;
    if (!res || res.error) {
      setGajiHarianEditMsg('error', (res && res.error) || 'Gagal menyimpan perubahan gaji.');
      return;
    }
    if (res.data) {
      gajiHarianMasterData = res.data;
    }
    setGajiHarianEditMsg('success', res.message || 'Perubahan gaji berhasil disimpan ke GJKaryHarian.');
    renderGajiHarianGrid();
    renderKoreksiHarianGrid();
    renderLaporanGajiHarianTable();
  };
  const onFailure = function (err) {
    saveBtn.disabled = false;
    delBtn.disabled = false;
    setGajiHarianEditMsg('error', 'Gagal menyimpan: ' + (err && err.message ? err.message : err));
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .updateGajiHarianMaster(payload);
    return;
  }

  postKaryawanApi({ action: 'updateGajiHarianMaster', data: payload })
    .then(onSuccess)
    .catch(onFailure);
}

function confirmDeleteGajiHarianMaster() {
  if (activeGajiEditEmpIdx === null || !karyawanData || !karyawanData.rows[activeGajiEditEmpIdx]) return;
  const emp = karyawanData.rows[activeGajiEditEmpIdx];
  const rowNum = document.getElementById('gheRowNumber').value;
  if (!rowNum) return;

  if (!confirm('Yakin ingin menghapus data gaji harian "' + (emp.nama || emp.nik) + '" (NIK: ' + (emp.nik || '-') + ') dari sheet GJKaryHarian?')) {
    return;
  }

  const saveBtn = document.getElementById('gheSaveBtn');
  const delBtn = document.getElementById('gheDeleteBtn');
  saveBtn.disabled = true;
  delBtn.disabled = true;
  setGajiHarianEditMsg('warn', 'Menghapus data gaji dari sheet GJKaryHarian...');

  const onSuccess = function (res) {
    if (!res || res.error) {
      saveBtn.disabled = false;
      delBtn.disabled = false;
      setGajiHarianEditMsg('error', (res && res.error) || 'Gagal menghapus data gaji.');
      return;
    }
    if (res.data) {
      gajiHarianMasterData = res.data;
    }
    renderGajiHarianEditModal();
    setGajiHarianEditMsg('success', res.message || 'Data gaji berhasil dihapus dari GJKaryHarian.');
    renderGajiHarianGrid();
    renderKoreksiHarianGrid();
    renderLaporanGajiHarianTable();
  };
  const onFailure = function (err) {
    saveBtn.disabled = false;
    delBtn.disabled = false;
    setGajiHarianEditMsg('error', 'Gagal menghapus: ' + (err && err.message ? err.message : err));
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .deleteGajiHarianMaster(rowNum, emp.nik || '');
    return;
  }

  postKaryawanApi({ action: 'deleteGajiHarianMaster', rowNumber: rowNum, nik: emp.nik || '' })
    .then(onSuccess)
    .catch(onFailure);
}

function openGajiHarianSlipModal(karyawanIdx) {
  if (!karyawanData || !karyawanData.rows[karyawanIdx]) return;
  const emp = karyawanData.rows[karyawanIdx];
  activeGajiSlipEmpIdx = karyawanIdx;

  document.getElementById('ghSlipTitle').textContent = 'LAPORAN GAJI KARYAWAN HARIAN';
  document.getElementById('ghSlipNik').textContent = 'NIK: ' + (emp.nik || '-');
  document.getElementById('ghSlipBagian').textContent = emp.bagian || '-';
  document.getElementById('ghSlipPeriod').textContent = (currentData && currentData.subtitle) || 'Memuat periode mingguan...';
  document.getElementById('gajiHarianSlipModal').classList.remove('hidden');

  const needAttendance = !currentData || !Array.isArray(currentData.rows);
  const needSalary = !gajiHarianMasterData && !gajiHarianMasterError;

  if (needAttendance || needSalary) {
    document.getElementById('ghSlipBody').innerHTML =
      '<div style="text-align:center; padding:42px 16px; color:#64748b;">'
      + '<div class="spinner" style="margin:0 auto 12px;"></div>'
      + '<div style="font-weight:600; color:#334155;">Memuat data rekap absensi &amp; tarif gaji (GJKaryHarian)...</div>'
      + '</div>';
  }

  if (needAttendance) {
    pendingGajiSlipEmpIdx = karyawanIdx;
    const bulanEl = document.getElementById('filterGajiHarianBulan');
    const tahunEl = document.getElementById('filterGajiHarianTahun');
    const mingguEl = document.getElementById('filterGajiHarianMinggu');
    const filterParams = (bulanEl && bulanEl.value)
      ? { bulan: bulanEl.value, tahun: tahunEl.value, minggu: mingguEl.value }
      : null;
    loadData(filterParams);
  }

  if (needSalary && !gajiHarianMasterLoading) {
    loadGajiHarianMaster(false);
  }

  if (!needAttendance && !gajiHarianMasterLoading) {
    renderGajiHarianSlipModal();
  }
}

function renderGajiHarianSlipModal() {
  if (activeGajiSlipEmpIdx === null || !karyawanData || !karyawanData.rows[activeGajiSlipEmpIdx]) return;
  const emp = karyawanData.rows[activeGajiSlipEmpIdx];

  document.getElementById('ghSlipNik').textContent = 'NIK: ' + (emp.nik || '-');
  document.getElementById('ghSlipBagian').textContent = emp.bagian || '-';
  document.getElementById('ghSlipPeriod').textContent = (currentData && currentData.subtitle) || 'Periode terpilih';

  if (!currentData || !Array.isArray(currentData.rows) || gajiHarianMasterLoading) {
    document.getElementById('ghSlipBody').innerHTML =
      '<div style="text-align:center; padding:42px 16px; color:#64748b;">'
      + '<div class="spinner" style="margin:0 auto 12px;"></div>'
      + '<div style="font-weight:600; color:#334155;">Menghitung laporan gaji karyawan harian...</div>'
      + '</div>';
    return;
  }

  const matchedIdx = findAttendanceRowIdxForEmployee(emp, currentData.rows);
  const attRow = matchedIdx !== -1 ? currentData.rows[matchedIdx] : null;
  const stats = computeEmployeeAttendanceStats(attRow, currentData);
  const salaryRow = findGajiMasterByNik(emp);
  const savedKoreksi = getSavedKoreksiGajiForEmployee(emp);

  const tarifGajiPokok = salaryRow ? (Number(salaryRow.gajiPokok) || 0) : 0;
  const tarifLemburPerJam = salaryRow ? (Number(salaryRow.lemburPerJam) || 0) : 0;
  const jumlahHariKerja = savedKoreksi ? (Number(savedKoreksi.hariKoreksi) || 0) : stats.hariKerjaBayar;
  const jumlahJamLembur = savedKoreksi ? (Number(savedKoreksi.lemburKoreksi) || 0) : stats.totalLemburJam;
  const masukFee = savedKoreksi ? (Number(savedKoreksi.masukFee) || 0) : 0;
  const masukBonus = savedKoreksi ? (Number(savedKoreksi.masukBonus) || 0) : 0;
  const masukLainnya = savedKoreksi ? (Number(savedKoreksi.masukLainnya) || 0) : 0;
  const totalPemasukan = masukFee + masukBonus + masukLainnya;

  const potBonPinjam = savedKoreksi ? (Number(savedKoreksi.potBonPinjam) || 0) : 0;
  const potDenda = savedKoreksi ? (Number(savedKoreksi.potDenda) || 0) : 0;
  const potSumbangan = savedKoreksi ? (Number(savedKoreksi.potSumbangan) || 0) : 0;
  const potLainnya = savedKoreksi ? (Number(savedKoreksi.potLainnya) || 0) : 0;
  const totalPotongan = potBonPinjam + potDenda + potSumbangan + potLainnya;

  const totalGajiPokok = jumlahHariKerja * tarifGajiPokok;
  const totalGajiLembur = jumlahJamLembur * tarifLemburPerJam;
  const totalGajiDiterima = totalGajiPokok + totalGajiLembur + totalPemasukan - totalPotongan;

  const slipExtraRows = [];
  let rowNum = 3;
  const masukItems = [
    { label: 'Pemasukan — Fee Pekerjaan', val: masukFee },
    { label: 'Pemasukan — Bonus', val: masukBonus },
    { label: 'Pemasukan — Lainnya', val: masukLainnya }
  ];
  masukItems.forEach(it => {
    if (it.val > 0) {
      slipExtraRows.push(
        '<tr>'
        + '<td style="font-weight:700; color:#047857;">' + (rowNum++) + '</td>'
        + '<td><div class="gaji-comp-name" style="color:#065f46;">' + escapeHtml(it.label) + '</div><div class="gaji-comp-sub">Tambahan pemasukan dari koreksi gaji</div></td>'
        + '<td class="num"><span class="gaji-vol-pill" style="background:#dcfce7; color:#15803d;">Pemasukan (+)</span></td>'
        + '<td class="num">-</td>'
        + '<td class="num"><span class="gaji-subtotal-val" style="color:#047857;">+' + escapeHtml(formatRupiah(it.val)) + '</span></td>'
        + '</tr>'
      );
    }
  });
  const potItems = [
    { label: 'Potongan — Bon Pinjam', val: potBonPinjam },
    { label: 'Potongan — Denda Terlambat Dll', val: potDenda },
    { label: 'Potongan — Sumbangan', val: potSumbangan },
    { label: 'Potongan — Lainnya', val: potLainnya }
  ];
  potItems.forEach(it => {
    if (it.val > 0) {
      slipExtraRows.push(
        '<tr>'
        + '<td style="font-weight:700; color:#b91c1c;">' + (rowNum++) + '</td>'
        + '<td><div class="gaji-comp-name" style="color:#991b1b;">' + escapeHtml(it.label) + '</div><div class="gaji-comp-sub">Potongan gaji dari koreksi gaji</div></td>'
        + '<td class="num"><span class="gaji-vol-pill" style="background:#fee2e2; color:#b91c1c;">Potongan (-)</span></td>'
        + '<td class="num">-</td>'
        + '<td class="num"><span class="gaji-subtotal-val" style="color:#b91c1c;">-' + escapeHtml(formatRupiah(it.val)) + '</span></td>'
        + '</tr>'
      );
    }
  });

  const statusCls = getStatusPillClass(emp.status);
  const hariKerjaSub = savedKoreksi
    ? ('Koreksi (Asli: ' + formatNumIndo(stats.hariKerjaBayar) + ' Hari)')
    : (Math.abs(jumlahHariKerja - stats.hadirHari) > 0.001
      ? (stats.hadirHari + ' hari hadir \u2022 Total SH: ' + formatNumIndo(stats.totalSH))
      : ('Total SH: ' + formatNumIndo(stats.totalSH)));
  const lemburSub = savedKoreksi
    ? ('Koreksi (Asli: ' + formatNumIndo(stats.totalLemburJam) + ' Jam)')
    : (stats.lemburHari > 0
      ? (stats.lemburHari + ' Hari \u2022 Aktual ' + formatNumIndo(stats.totalLemburAktual) + ' jam')
      : '0 Hari (LPS / LPP)');

  let noticesHtml = '';
  if (savedKoreksi) {
    noticesHtml += '<div class="gaji-slip-notice info">'
      + '<span>&#x270E;</span><div><strong>Menggunakan Data Koreksi Gaji Harian</strong> — Hari Kerja: <strong>' + escapeHtml(formatNumIndo(jumlahHariKerja)) + ' Hari</strong> (asli ' + escapeHtml(formatNumIndo(stats.hariKerjaBayar)) + '), Jam Lembur: <strong>' + escapeHtml(formatNumIndo(jumlahJamLembur)) + ' Jam</strong> (asli ' + escapeHtml(formatNumIndo(stats.totalLemburJam)) + ').'
      + (savedKoreksi.updatedInfo ? (' <span style="color:#64748b;">(' + escapeHtml(savedKoreksi.updatedInfo) + ')</span>') : '')
      + '</div></div>';
  }
  if (gajiHarianMasterError) {
    noticesHtml += '<div class="gaji-slip-notice warn">'
      + '<span>&#x26A0;</span><div><strong>Data tarif GJKaryHarian belum terbaca:</strong> ' + escapeHtml(gajiHarianMasterError) + '</div>'
      + '</div>';
  } else if (!salaryRow) {
    noticesHtml += '<div class="gaji-slip-notice warn">'
      + '<span>&#x26A0;</span><div>NIK <strong>' + escapeHtml(emp.nik || '-') + '</strong> belum terdaftar pada sheet <strong>GJKaryHarian</strong>. Tarif Gaji Pokok &amp; Lembur / Jam ditampilkan Rp 0.</div>'
      + '</div>';
  }
  if (!stats.found) {
    noticesHtml += '<div class="gaji-slip-notice info">'
      + '<span>&#x2139;</span><div>Belum ditemukan catatan absensi pada periode minggu ini untuk NIK <strong>' + escapeHtml(emp.nik || '-') + '</strong> (' + escapeHtml(emp.nama || '-') + ').</div>'
      + '</div>';
  }

  const slipKey = buildKoreksiKey(emp.nik, getActivePeriodInfo());
  const slipAtt = resolveKoreksiAttendanceValues('harian', slipKey, savedKoreksi, stats);
  const statCards = [
    { cls: 'hadir', label: 'Jumlah Hari Kerja', val: formatNumIndo(jumlahHariKerja) + ' Hari', sub: hariKerjaSub },
    { cls: 'lembur', label: 'Jumlah Jam Lembur', val: formatNumIndo(jumlahJamLembur) + ' Jam', sub: lemburSub },
    { cls: 'izin', label: 'Jumlah Izin', val: formatNumIndo(slipAtt.izinInit) + ' Hari', sub: slipAtt.izinInit !== slipAtt.izinAsli ? ('Koreksi (Asli: ' + formatNumIndo(slipAtt.izinAsli) + ' Hari)') : (stats.cutiHari > 0 ? ('Cuti: ' + stats.cutiHari + ' Hari') : 'Tidak masuk izin') },
    { cls: 'sakit', label: 'Jumlah Sakit', val: formatNumIndo(slipAtt.sakitInit) + ' Hari', sub: slipAtt.sakitInit !== slipAtt.sakitAsli ? ('Koreksi (Asli: ' + formatNumIndo(slipAtt.sakitAsli) + ' Hari)') : 'Keterangan sakit' },
    { cls: 'alpha', label: 'Jumlah Alpa', val: formatNumIndo(slipAtt.alpaInit) + ' Hari', sub: slipAtt.alpaInit !== slipAtt.alpaAsli ? ('Koreksi (Asli: ' + formatNumIndo(slipAtt.alpaAsli) + ' Hari)') : 'Tanpa keterangan' },
    { cls: 'telat', label: 'Jumlah Terlambat', val: formatDurasiMenitIndo(slipAtt.terlambatInit), sub: slipAtt.terlambatInit !== slipAtt.terlambatAsli ? ('Koreksi (Asli: ' + formatDurasiMenitIndo(slipAtt.terlambatAsli) + ')') : ('Total ' + formatNumIndo(slipAtt.terlambatInit) + ' menit') }
  ];

  const bodyHtml = ''
    + '<div class="gaji-slip-hero">'
    + '  <div class="gaji-slip-hero-left">'
    + buildAvatarHtml(emp.foto, emp.nama)
    + '    <div>'
    + '      <div style="font-size:17px; font-weight:800; color:#0f172a; line-height:1.25;">' + escapeHtml(emp.nama || '-') + '</div>'
    + '      <div style="font-size:12.5px; color:#475569; margin-top:2px;">NIK: <strong>' + escapeHtml(emp.nik || '-') + '</strong> &bull; ' + escapeHtml(emp.bagian || '-') + '</div>'
    + '      <div style="margin-top:6px;"><span class="emp-status-pill ' + statusCls + '">&#x2713; ' + escapeHtml(emp.status || 'Harian') + '</span></div>'
    + '    </div>'
    + '  </div>'
    + '  <div class="gaji-slip-total-box">'
    + '    <div class="gaji-slip-total-label">Total Gaji Diterima</div>'
    + '    <div class="gaji-slip-total-val">' + escapeHtml(formatRupiah(totalGajiDiterima)) + '</div>'
    + '  </div>'
    + '</div>'
    + noticesHtml
    + '<div>'
    + '  <div class="gaji-slip-section-title">'
    + '    <span>Ringkasan Kehadiran Mingguan</span>'
    + '    <span style="font-size:11.5px; font-weight:500; text-transform:none; color:#64748b;">' + escapeHtml((currentData && currentData.subtitle) || '-') + '</span>'
    + '  </div>'
    + '  <div class="summary-grid">'
    + statCards.map(c =>
      '<div class="stat-box ' + c.cls + '">'
      + '<div class="stat-label">' + escapeHtml(c.label) + '</div>'
      + '<div class="stat-val">' + escapeHtml(c.val) + '</div>'
      + '<div class="stat-sub">' + escapeHtml(c.sub) + '</div>'
      + '</div>'
    ).join('')
    + '  </div>'
    + '</div>'
    + '<div>'
    + '  <div class="gaji-slip-section-title">'
    + '    <span>Rincian Perhitungan Gaji</span>'
    + '    <span class="gaji-slip-source-tag">Sheet: GJKaryHarian &bull; Acuan NIK: ' + escapeHtml(emp.nik || '-') + '</span>'
    + '  </div>'
    + '  <div class="gaji-slip-table-wrap">'
    + '    <table class="gaji-slip-table">'
    + '      <thead>'
    + '        <tr>'
    + '          <th style="width:42px;">No</th>'
    + '          <th>Komponen Gaji</th>'
    + '          <th class="num">Jumlah</th>'
    + '          <th class="num">Tarif Satuan</th>'
    + '          <th class="num">Subtotal</th>'
    + '        </tr>'
    + '      </thead>'
    + '      <tbody>'
    + '        <tr>'
    + '          <td style="font-weight:700; color:#64748b;">1</td>'
    + '          <td>'
    + '            <div class="gaji-comp-name">Gaji Pokok Harian</div>'
    + '            <div class="gaji-comp-sub">Jumlah Hari Kerja &times; Gaji Pokok per Hari</div>'
    + '          </td>'
    + '          <td class="num"><span class="gaji-vol-pill">' + escapeHtml(formatNumIndo(jumlahHariKerja)) + ' Hari</span></td>'
    + '          <td class="num">' + escapeHtml(formatRupiah(tarifGajiPokok)) + ' / hari</td>'
    + '          <td class="num"><span class="gaji-subtotal-val">' + escapeHtml(formatRupiah(totalGajiPokok)) + '</span></td>'
    + '        </tr>'
    + '        <tr>'
    + '          <td style="font-weight:700; color:#64748b;">2</td>'
    + '          <td>'
    + '            <div class="gaji-comp-name">Upah Lembur</div>'
    + '            <div class="gaji-comp-sub">Jumlah Jam Lembur &times; Gaji Lembur per Jam</div>'
    + '          </td>'
    + '          <td class="num"><span class="gaji-vol-pill">' + escapeHtml(formatNumIndo(jumlahJamLembur)) + ' Jam</span></td>'
    + '          <td class="num">' + escapeHtml(formatRupiah(tarifLemburPerJam)) + ' / jam</td>'
    + '          <td class="num"><span class="gaji-subtotal-val">' + escapeHtml(formatRupiah(totalGajiLembur)) + '</span></td>'
    + '        </tr>'
    + slipExtraRows.join('')
    + '      </tbody>'
    + '      <tfoot>'
    + '        <tr>'
    + '          <td colspan="4">TOTAL GAJI DITERIMA' + ((totalPemasukan > 0 || totalPotongan > 0) ? ' (POKOK + LEMBUR + PEMASUKAN - POTONGAN)' : ' (GAJI POKOK + LEMBUR)') + '</td>'
    + '          <td class="num">' + escapeHtml(formatRupiah(totalGajiDiterima)) + '</td>'
    + '        </tr>'
    + '      </tfoot>'
    + '    </table>'
    + '  </div>'
    + '  <div class="gaji-slip-formula">'
    + '    <span>Perhitungan: <strong>(' + escapeHtml(formatNumIndo(jumlahHariKerja)) + ' hari &times; ' + escapeHtml(formatRupiah(tarifGajiPokok)) + ') + (' + escapeHtml(formatNumIndo(jumlahJamLembur)) + ' jam &times; ' + escapeHtml(formatRupiah(tarifLemburPerJam)) + ')'
    + (totalPemasukan > 0 ? (' + Pemasukan ' + escapeHtml(formatRupiah(totalPemasukan))) : '')
    + (totalPotongan > 0 ? (' - Potongan ' + escapeHtml(formatRupiah(totalPotongan))) : '')
    + '</strong></span>'
    + '    <span>= <strong>' + escapeHtml(formatRupiah(totalGajiDiterima)) + '</strong></span>'
    + '  </div>'
    + '  <div class="gaji-slip-notes">'
    + '    <div class="gaji-note-chip"><span>Izin</span><strong>' + escapeHtml(formatNumIndo(slipAtt.izinInit)) + ' Hari</strong></div>'
    + '    <div class="gaji-note-chip"><span>Sakit</span><strong>' + escapeHtml(formatNumIndo(slipAtt.sakitInit)) + ' Hari</strong></div>'
    + '    <div class="gaji-note-chip"><span>Alpa</span><strong>' + escapeHtml(formatNumIndo(slipAtt.alpaInit)) + ' Hari</strong></div>'
    + '    <div class="gaji-note-chip"><span>Terlambat</span><strong>' + escapeHtml(formatDurasiMenitIndo(slipAtt.terlambatInit)) + ' (' + escapeHtml(formatNumIndo(slipAtt.terlambatInit)) + ' mnt)</strong></div>'
    + '  </div>'
    + '</div>';

  document.getElementById('ghSlipBody').innerHTML = bodyHtml;
}

function closeGajiHarianSlipModal() {
  activeGajiSlipEmpIdx = null;
  pendingGajiSlipEmpIdx = null;
  const el = document.getElementById('gajiHarianSlipModal');
  if (el) el.classList.add('hidden');
}

function switchGajiSlipToAbsenModal() {
  const idx = activeGajiSlipEmpIdx;
  closeGajiHarianSlipModal();
  if (idx !== null) {
    openGajiHarianAbsenModal(idx);
  }
}

function printGajiHarianSlip() {
  document.body.classList.add('printing-gaji-slip');
  const cleanup = function () {
    document.body.classList.remove('printing-gaji-slip');
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  window.print();
  setTimeout(cleanup, 1000);
}

const KOREKSI_GAJI_STORAGE_KEY = 'hris_koreksi_gaji_harian_v1';

function loadKoreksiGajiFromLocalCache() {
  try {
    const raw = localStorage.getItem(KOREKSI_GAJI_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return (parsed && typeof parsed === 'object') ? parsed : {};
  } catch (e) {
    return {};
  }
}

function saveKoreksiGajiToLocalCache(mapObj) {
  try {
    localStorage.setItem(KOREKSI_GAJI_STORAGE_KEY, JSON.stringify(mapObj || {}));
  } catch (e) { /* abaikan */ }
}

function getActivePeriodInfo() {
  const f = (currentData && currentData.filters) || {};
  const bulan = (f.bulan && f.bulan.value) || (document.getElementById('filterKoreksiHarianBulan') && document.getElementById('filterKoreksiHarianBulan').value) || (document.getElementById('filterGajiHarianBulan') && document.getElementById('filterGajiHarianBulan').value) || '';
  const tahun = (f.tahun && f.tahun.value) || (document.getElementById('filterKoreksiHarianTahun') && document.getElementById('filterKoreksiHarianTahun').value) || (document.getElementById('filterGajiHarianTahun') && document.getElementById('filterGajiHarianTahun').value) || '';
  const minggu = (f.minggu && f.minggu.value) || (document.getElementById('filterKoreksiHarianMinggu') && document.getElementById('filterKoreksiHarianMinggu').value) || (document.getElementById('filterGajiHarianMinggu') && document.getElementById('filterGajiHarianMinggu').value) || '';
  return { bulan: String(bulan).trim(), tahun: String(tahun).trim(), minggu: String(minggu).trim() };
}

function buildKoreksiKey(nik, period) {
  const p = period || getActivePeriodInfo();
  return [
    String(nik || '').trim().toLowerCase(),
    String(p.bulan || '').trim().toLowerCase(),
    String(p.tahun || '').trim().toLowerCase(),
    String(p.minggu || '').trim().toLowerCase()
  ].join('|');
}

function getSavedKoreksiGajiForEmployee(emp) {
  if (!emp || !emp.nik) return null;
  const p = getActivePeriodInfo();
  if (!p.bulan || !p.tahun || !p.minggu) return null;
  const key = buildKoreksiKey(emp.nik, p);
  return koreksiGajiHarianMap[key] || null;
}

function loadKoreksiGajiHarian(forceReload, onDone) {
  if (!koreksiGajiHarianLoaded) {
    const cached = loadKoreksiGajiFromLocalCache();
    if (cached && Object.keys(cached).length > 0 && Object.keys(koreksiGajiHarianMap).length === 0) {
      koreksiGajiHarianMap = cached;
    }
  }
  if (!forceReload && koreksiGajiHarianLoaded) {
    if (typeof onDone === 'function') onDone(koreksiGajiHarianMap);
    return;
  }
  koreksiGajiHarianLoading = true;

  const onSuccess = function (res) {
    koreksiGajiHarianLoading = false;
    koreksiGajiHarianLoaded = true;
    if (res && !res.error && res.byKey && typeof res.byKey === 'object') {
      koreksiGajiHarianMap = res.byKey;
      saveKoreksiGajiToLocalCache(koreksiGajiHarianMap);
    }
    if (karyawanData) {
      renderKoreksiHarianGrid();
      renderGajiHarianGrid();
    }
    if (activeKoreksiEmpIdx !== null) renderKoreksiGajiHarianModal();
    if (activeGajiSlipEmpIdx !== null) renderGajiHarianSlipModal();
    renderLaporanGajiHarianTable();
    if (typeof onDone === 'function') onDone(koreksiGajiHarianMap);
  };

  const onFailure = function () {
    koreksiGajiHarianLoading = false;
    koreksiGajiHarianLoaded = true;
    if (activeKoreksiEmpIdx !== null) renderKoreksiGajiHarianModal();
    if (typeof onDone === 'function') onDone(koreksiGajiHarianMap);
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .getKoreksiGajiHarianList();
    return;
  }

  const paramsObj = { api: 'koreksiGajiHarian', _t: String(Date.now()) };
  const params = new URLSearchParams(paramsObj);
  const separator = API_URL.indexOf('?') === -1 ? '?' : '&';
  fetch(API_URL + separator + params.toString(), { method: 'GET', redirect: 'follow' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .catch(function () {
      return fetchJsonp(API_URL, paramsObj);
    })
    .then(onSuccess)
    .catch(onFailure);
}

function setKoreksiFormMsg(type, text) {
  const el = document.getElementById('khFormStatusMsg');
  if (!el) return;
  if (!text) {
    el.className = 'ea-msg';
    el.textContent = '';
    return;
  }
  el.className = 'ea-msg show ' + (type || 'info');
  el.textContent = text;
}

function openKoreksiGajiHarianModal(karyawanIdx) {
  if (!karyawanData || !karyawanData.rows[karyawanIdx]) return;
  const emp = karyawanData.rows[karyawanIdx];
  activeKoreksiEmpIdx = karyawanIdx;
  activeKoreksiCtx = null;

  document.getElementById('khModalTitle').textContent = 'FORM KOREKSI GAJI HARIAN';
  document.getElementById('khModalNik').textContent = 'NIK: ' + (emp.nik || '-');
  document.getElementById('khModalBagian').textContent = emp.bagian || '-';
  document.getElementById('khModalPeriod').textContent = (currentData && currentData.subtitle) || 'Memuat periode mingguan...';
  document.getElementById('koreksiGajiHarianModal').classList.remove('hidden');

  const needAttendance = !currentData || !Array.isArray(currentData.rows);
  const needSalary = !gajiHarianMasterData && !gajiHarianMasterError;
  const needKoreksi = !koreksiGajiHarianLoaded && !koreksiGajiHarianLoading;

  if (needAttendance || needSalary || koreksiGajiHarianLoading) {
    document.getElementById('khModalBody').innerHTML =
      '<div style="text-align:center; padding:42px 16px; color:#64748b;">'
      + '<div class="spinner" style="margin:0 auto 12px;"></div>'
      + '<div style="font-weight:600; color:#334155;">Memuat data absensi, tarif GJKaryHarian &amp; data koreksi...</div>'
      + '</div>';
  }

  if (needAttendance) {
    pendingKoreksiEmpIdx = karyawanIdx;
    const bulanEl = document.getElementById('filterKoreksiHarianBulan');
    const tahunEl = document.getElementById('filterKoreksiHarianTahun');
    const mingguEl = document.getElementById('filterKoreksiHarianMinggu');
    const filterParams = (bulanEl && bulanEl.value)
      ? { bulan: bulanEl.value, tahun: tahunEl.value, minggu: mingguEl.value }
      : null;
    loadData(filterParams);
  }

  if (needSalary && !gajiHarianMasterLoading) {
    loadGajiHarianMaster(false);
  }

  if (needKoreksi) {
    loadKoreksiGajiHarian(false);
  }

  if (!needAttendance && !gajiHarianMasterLoading && !koreksiGajiHarianLoading) {
    renderKoreksiGajiHarianModal();
  }
}

function renderKoreksiGajiHarianModal() {
  if (activeKoreksiEmpIdx === null || !karyawanData || !karyawanData.rows[activeKoreksiEmpIdx]) return;
  const emp = karyawanData.rows[activeKoreksiEmpIdx];
  const period = getActivePeriodInfo();

  document.getElementById('khModalNik').textContent = 'NIK: ' + (emp.nik || '-');
  document.getElementById('khModalBagian').textContent = emp.bagian || '-';
  document.getElementById('khModalPeriod').textContent = (currentData && currentData.subtitle) || 'Periode terpilih';

  if (!currentData || !Array.isArray(currentData.rows) || gajiHarianMasterLoading) {
    document.getElementById('khModalBody').innerHTML =
      '<div style="text-align:center; padding:42px 16px; color:#64748b;">'
      + '<div class="spinner" style="margin:0 auto 12px;"></div>'
      + '<div style="font-weight:600; color:#334155;">Menyiapkan form koreksi gaji harian...</div>'
      + '</div>';
    return;
  }

  const matchedIdx = findAttendanceRowIdxForEmployee(emp, currentData.rows);
  const attRow = matchedIdx !== -1 ? currentData.rows[matchedIdx] : null;
  const stats = computeEmployeeAttendanceStats(attRow, currentData);
  const salaryRow = findGajiMasterByNik(emp);
  const savedKoreksi = getSavedKoreksiGajiForEmployee(emp);

  const tarifGajiPokok = salaryRow ? (Number(salaryRow.gajiPokok) || 0) : 0;
  const tarifLemburPerJam = salaryRow ? (Number(salaryRow.lemburPerJam) || 0) : 0;
  const hariAsli = stats.hariKerjaBayar;
  const lemburAsli = stats.totalLemburJam;
  const khKey = buildKoreksiKey(emp.nik, period);
  const khAtt = resolveKoreksiAttendanceValues('harian', khKey, savedKoreksi, stats);
  const hariInit = savedKoreksi ? (Number(savedKoreksi.hariKoreksi) || 0) : hariAsli;
  const lemburInit = savedKoreksi ? (Number(savedKoreksi.lemburKoreksi) || 0) : lemburAsli;
  const masukFeeInit = savedKoreksi ? (Number(savedKoreksi.masukFee) || 0) : 0;
  const masukBonusInit = savedKoreksi ? (Number(savedKoreksi.masukBonus) || 0) : 0;
  const masukLainnyaInit = savedKoreksi ? (Number(savedKoreksi.masukLainnya) || 0) : 0;
  const potBonPinjamInit = savedKoreksi ? (Number(savedKoreksi.potBonPinjam) || 0) : 0;
  const potDendaInit = savedKoreksi ? (Number(savedKoreksi.potDenda) || 0) : 0;
  const potSumbanganInit = savedKoreksi ? (Number(savedKoreksi.potSumbangan) || 0) : 0;
  const potLainnyaInit = savedKoreksi ? (Number(savedKoreksi.potLainnya) || 0) : 0;

  activeKoreksiCtx = {
    emp: emp,
    period: period,
    key: khKey,
    hariAsli: hariAsli,
    lemburAsli: lemburAsli,
    izinAsli: khAtt.izinAsli,
    sakitAsli: khAtt.sakitAsli,
    alpaAsli: khAtt.alpaAsli,
    terlambatAsli: khAtt.terlambatAsli,
    tarifGajiPokok: tarifGajiPokok,
    tarifLemburPerJam: tarifLemburPerJam,
    totalAsli: (hariAsli * tarifGajiPokok) + (lemburAsli * tarifLemburPerJam),
    hasSaved: !!savedKoreksi
  };

  const statusCls = getStatusPillClass(emp.status);
  const activeDriveRec = getActiveDriveGajiRecord();
  let noticesHtml = '';
  if (gajiHarianMasterError) {
    noticesHtml += '<div class="gaji-slip-notice warn"><span>&#x26A0;</span><div><strong>Tarif GJKaryHarian belum terbaca:</strong> ' + escapeHtml(gajiHarianMasterError) + '</div></div>';
  } else if (!salaryRow) {
    noticesHtml += '<div class="gaji-slip-notice warn"><span>&#x26A0;</span><div>NIK <strong>' + escapeHtml(emp.nik || '-') + '</strong> belum terdaftar di sheet <strong>GJKaryHarian</strong> (tarif Rp 0).</div></div>';
  }

  const khSaveBtnEl = document.getElementById('khSaveBtn');
  if (khSaveBtnEl) {
    khSaveBtnEl.textContent = (activeDriveRec && activeDriveRec.sheetName)
      ? ('Simpan ke "' + activeDriveRec.sheetName + '"')
      : 'Simpan Koreksi';
  }

  document.getElementById('khModalBody').innerHTML = ''
    + '<div class="gaji-slip-hero">'
    + '  <div class="gaji-slip-hero-left">'
    + buildAvatarHtml(emp.foto, emp.nama)
    + '    <div>'
    + '      <div style="font-size:17px; font-weight:800; color:#0f172a;">' + escapeHtml(emp.nama || '-') + '</div>'
    + '      <div style="font-size:12.5px; color:#475569; margin-top:2px;">NIK: <strong>' + escapeHtml(emp.nik || '-') + '</strong> &bull; ' + escapeHtml(emp.bagian || '-') + '</div>'
    + '      <div style="margin-top:6px; display:flex; align-items:center; gap:6px; flex-wrap:wrap;">'
    + '        <span class="emp-status-pill ' + statusCls + '">&#x2713; ' + escapeHtml(emp.status || 'Harian') + '</span>'
    + (savedKoreksi ? '<span class="koreksi-pill">&#x270E; Terkoreksi' + (savedKoreksi.updatedInfo ? (' &bull; ' + escapeHtml(savedKoreksi.updatedInfo)) : '') + '</span>' : '')
    + '      </div>'
    + '    </div>'
    + '  </div>'
    + '  <div class="gaji-slip-total-box">'
    + '    <div class="gaji-slip-total-label">Total Gaji Setelah Koreksi</div>'
    + '    <div id="khLiveTotalVal" class="gaji-slip-total-val">Rp 0</div>'
    + '    <div id="khLiveDiffBadge" class="kh-diff-badge zero">Selisih: Rp 0</div>'
    + '  </div>'
    + '</div>'
    + noticesHtml
    + '<div id="khFormStatusMsg" class="ea-msg"></div>'
    + '<div class="koreksi-wide-layout">'
    + '  <div class="koreksi-col-left">'
    + '    <div class="kh-edit-box">'
    + '      <div class="kh-edit-header">'
    + '        <span class="kh-edit-title">&#x270E; Input Koreksi Gaji Harian</span>'
    + '        <span class="kh-edit-lock-note">Hari Kerja, Lembur, Izin, Sakit, Alpa &amp; Terlambat</span>'
    + '      </div>'
    + '      <div class="kh-edit-grid">'
    + '        <div class="kh-input-card">'
    + '          <label for="khEditHariKerja"><span>Jumlah Hari Kerja</span><span style="font-size:11px; color:#2563eb;">Dapat Dikoreksi</span></label>'
    + '          <div class="kh-input-row">'
    + '            <input id="khEditHariKerja" type="number" step="any" min="0" required value="' + escapeHtml(String(hariInit)) + '" oninput="recalcKoreksiGajiPreview()" />'
    + '            <span class="kh-input-unit">Hari</span>'
    + '          </div>'
    + '          <div class="kh-input-meta"><span>Asli: <strong>' + escapeHtml(formatNumIndo(hariAsli)) + ' Hari</strong></span><span>Tarif: <strong>' + escapeHtml(formatRupiah(tarifGajiPokok)) + ' / hari</strong></span></div>'
    + '        </div>'
    + '        <div class="kh-input-card">'
    + '          <label for="khEditJamLembur"><span>Jumlah Jam Lembur</span><span style="font-size:11px; color:#2563eb;">Dapat Dikoreksi</span></label>'
    + '          <div class="kh-input-row">'
    + '            <input id="khEditJamLembur" type="number" step="any" min="0" required value="' + escapeHtml(String(lemburInit)) + '" oninput="recalcKoreksiGajiPreview()" />'
    + '            <span class="kh-input-unit">Jam</span>'
    + '          </div>'
    + '          <div class="kh-input-meta"><span>Asli: <strong>' + escapeHtml(formatNumIndo(lemburAsli)) + ' Jam</strong></span><span>Tarif: <strong>' + escapeHtml(formatRupiah(tarifLemburPerJam)) + ' / jam</strong></span></div>'
    + '        </div>'
    + buildKoreksiAttendanceInputCardsHtml('kh', stats, khAtt)
    + '      </div>'
    + '      <div class="kh-edit-readonly-note">&#x1F512; <strong>Data Asli DtAbsen Aman:</strong> Nilai koreksi hanya diterapkan pada Lembar &amp; Spreadsheet Laporan Gaji Harian, tidak mengubah data asli di database <strong>DtAbsen</strong>.</div>'
    + '    </div>'
    + '    <div class="kb-info-box">'
    + '      <div class="kb-info-head">'
    + '        <span class="kb-info-title">&#x2139; Keterangan Komponen Gaji</span>'
    + '        <span id="khInfoSubtotalGaji" class="kb-info-sub-badge">Subtotal Pokok + Lembur: Rp 0</span>'
    + '      </div>'
    + '      <div class="kb-info-grid kh-info-grid-4">'
    + '        <div class="kb-info-item"><span class="kb-info-label">Tarif Gaji Pokok / Hari</span><span class="kb-info-val">' + escapeHtml(formatRupiah(tarifGajiPokok)) + '</span><span class="kb-info-sub-note">Sheet: GJKaryHarian</span></div>'
    + '        <div class="kb-info-item"><span class="kb-info-label">Subtotal Gaji Pokok</span><span id="khInfoSubHari" class="kb-info-val">Rp 0</span><span id="khInfoSubHariNote" class="kb-info-sub-note">-</span></div>'
    + '        <div class="kb-info-item"><span class="kb-info-label">Tarif Lembur / Jam</span><span class="kb-info-val">' + escapeHtml(formatRupiah(tarifLemburPerJam)) + '</span><span class="kb-info-sub-note">Sheet: GJKaryHarian</span></div>'
    + '        <div class="kb-info-item"><span class="kb-info-label">Subtotal Upah Lembur</span><span id="khInfoSubLembur" class="kb-info-val">Rp 0</span><span id="khInfoSubLemburNote" class="kb-info-sub-note">-</span></div>'
    + '      </div>'
    + '    </div>'
    + '  </div>'
    + '  <div class="koreksi-col-right">'
    + '    <div class="kh-adj-grid">'
    + '      <div class="kh-adj-card masuk">'
    + '        <div class="kh-adj-head">'
    + '          <span class="kh-adj-title">&#x2795; Pemasukan</span>'
    + '          <span class="kh-adj-badge">Menambah Gaji (+)</span>'
    + '        </div>'
    + '        <div class="kh-adj-row">'
    + '          <label for="khMasukFee">1. Fee Pekerjaan</label>'
    + '          <div class="kh-rp-wrap"><span class="kh-rp-prefix">Rp</span><input id="khMasukFee" type="number" step="any" min="0" value="' + escapeHtml(String(masukFeeInit)) + '" oninput="recalcKoreksiGajiPreview()" /></div>'
    + '        </div>'
    + '        <div class="kh-adj-row">'
    + '          <label for="khMasukBonus">2. Bonus</label>'
    + '          <div class="kh-rp-wrap"><span class="kh-rp-prefix">Rp</span><input id="khMasukBonus" type="number" step="any" min="0" value="' + escapeHtml(String(masukBonusInit)) + '" oninput="recalcKoreksiGajiPreview()" /></div>'
    + '        </div>'
    + '        <div class="kh-adj-row">'
    + '          <label for="khMasukLainnya">3. Lainnya</label>'
    + '          <div class="kh-rp-wrap"><span class="kh-rp-prefix">Rp</span><input id="khMasukLainnya" type="number" step="any" min="0" value="' + escapeHtml(String(masukLainnyaInit)) + '" oninput="recalcKoreksiGajiPreview()" /></div>'
    + '        </div>'
    + '        <div class="kh-adj-total"><span>Total Pemasukan</span><span id="khSubTotalPemasukan">+Rp 0</span></div>'
    + '      </div>'
    + '      <div class="kh-adj-card potongan">'
    + '        <div class="kh-adj-head">'
    + '          <span class="kh-adj-title">&#x2796; Potongan</span>'
    + '          <span class="kh-adj-badge">Mengurangi Gaji (-)</span>'
    + '        </div>'
    + '        <div class="kh-adj-row">'
    + '          <label for="khPotBonPinjam">1. Bon Pinjam</label>'
    + '          <div class="kh-rp-wrap"><span class="kh-rp-prefix">Rp</span><input id="khPotBonPinjam" type="number" step="any" min="0" value="' + escapeHtml(String(potBonPinjamInit)) + '" oninput="recalcKoreksiGajiPreview()" /></div>'
    + '        </div>'
    + '        <div class="kh-adj-row">'
    + '          <label for="khPotDenda">2. Denda Terlambat Dll</label>'
    + '          <div class="kh-rp-wrap"><span class="kh-rp-prefix">Rp</span><input id="khPotDenda" type="number" step="any" min="0" value="' + escapeHtml(String(potDendaInit)) + '" oninput="recalcKoreksiGajiPreview()" /></div>'
    + '        </div>'
    + '        <div class="kh-adj-row">'
    + '          <label for="khPotSumbangan">3. Sumbangan</label>'
    + '          <div class="kh-rp-wrap"><span class="kh-rp-prefix">Rp</span><input id="khPotSumbangan" type="number" step="any" min="0" value="' + escapeHtml(String(potSumbanganInit)) + '" oninput="recalcKoreksiGajiPreview()" /></div>'
    + '        </div>'
    + '        <div class="kh-adj-row">'
    + '          <label for="khPotLainnya">4. Lainnya</label>'
    + '          <div class="kh-rp-wrap"><span class="kh-rp-prefix">Rp</span><input id="khPotLainnya" type="number" step="any" min="0" value="' + escapeHtml(String(potLainnyaInit)) + '" oninput="recalcKoreksiGajiPreview()" /></div>'
    + '        </div>'
    + '        <div class="kh-adj-total"><span>Total Potongan</span><span id="khSubTotalPotongan">-Rp 0</span></div>'
    + '      </div>'
    + '    </div>'
    + '    <div class="gaji-slip-table-wrap">'
    + '      <table class="gaji-slip-table">'
    + '        <thead><tr><th>Ringkasan Perbandingan</th><th class="num">Data Asli</th><th class="num">Setelah Koreksi</th></tr></thead>'
    + '        <tbody>'
    + '          <tr><td><strong>Gaji Pokok + Lembur</strong></td><td class="num">' + escapeHtml(formatRupiah(activeKoreksiCtx.totalAsli)) + '</td><td class="num"><strong id="khTableGajiTetap">Rp 0</strong></td></tr>'
    + '          <tr><td><strong style="color:#065f46;">Pemasukan Tambahan (+)</strong></td><td class="num">Rp 0</td><td class="num" style="color:#047857;"><strong id="khTablePemasukan">+Rp 0</strong></td></tr>'
    + '          <tr><td><strong style="color:#b91c1c;">Total Potongan (-)</strong></td><td class="num" style="color:#b91c1c;">-Rp 0</td><td class="num" style="color:#b91c1c;"><strong id="khTablePotongan">-Rp 0</strong></td></tr>'
    + '        </tbody>'
    + '        <tfoot>'
    + '          <tr>'
    + '            <td>TOTAL GAJI SETELAH KOREKSI</td>'
    + '            <td class="num">' + escapeHtml(formatRupiah(activeKoreksiCtx.totalAsli)) + '</td>'
    + '            <td id="khPreviewGrandTotal" class="num">Rp 0</td>'
    + '          </tr>'
    + '        </tfoot>'
    + '      </table>'
    + '    </div>'
    + '  </div>'
    + '</div>';

  recalcKoreksiGajiPreview();
}

function readKoreksiNumInput(id) {
  const el = document.getElementById(id);
  if (!el) return 0;
  const v = parseFloat(String(el.value || '0').replace(',', '.'));
  return isNaN(v) || v < 0 ? 0 : v;
}

function recalcKoreksiGajiPreview() {
  if (!activeKoreksiCtx) return;
  const hariEl = document.getElementById('khEditHariKerja');
  const lemburEl = document.getElementById('khEditJamLembur');
  if (!hariEl || !lemburEl) return;

  const hariVal = readKoreksiNumInput('khEditHariKerja');
  const lemburVal = readKoreksiNumInput('khEditJamLembur');

  const masukFee = readKoreksiNumInput('khMasukFee');
  const masukBonus = readKoreksiNumInput('khMasukBonus');
  const masukLainnya = readKoreksiNumInput('khMasukLainnya');
  const totalPemasukan = masukFee + masukBonus + masukLainnya;

  const potBonPinjam = readKoreksiNumInput('khPotBonPinjam');
  const potDenda = readKoreksiNumInput('khPotDenda');
  const potSumbangan = readKoreksiNumInput('khPotSumbangan');
  const potLainnya = readKoreksiNumInput('khPotLainnya');
  const totalPotongan = potBonPinjam + potDenda + potSumbangan + potLainnya;

  const subHari = hariVal * activeKoreksiCtx.tarifGajiPokok;
  const subLembur = lemburVal * activeKoreksiCtx.tarifLemburPerJam;
  const grandTotal = subHari + subLembur + totalPemasukan - totalPotongan;
  const diff = Math.round(grandTotal - activeKoreksiCtx.totalAsli);

  const liveTotalEl = document.getElementById('khLiveTotalVal');
  const liveDiffEl = document.getElementById('khLiveDiffBadge');
  const prevHariVal = document.getElementById('khPreviewHariVal');
  const prevHariSub = document.getElementById('khPreviewHariSub');
  const prevLemburVal = document.getElementById('khPreviewLemburVal');
  const prevLemburSub = document.getElementById('khPreviewLemburSub');
  const prevMasukSub = document.getElementById('khPreviewMasukSub');
  const prevMasukDetail = document.getElementById('khPreviewMasukDetail');
  const prevPotSub = document.getElementById('khPreviewPotSub');
  const prevPotDetail = document.getElementById('khPreviewPotDetail');
  const subTotMasukEl = document.getElementById('khSubTotalPemasukan');
  const subTotPotEl = document.getElementById('khSubTotalPotongan');
  const prevGrand = document.getElementById('khPreviewGrandTotal');
  const prevFormula = document.getElementById('khPreviewFormula');
  const infoSubGajiEl = document.getElementById('khInfoSubtotalGaji');
  const infoSubHariEl = document.getElementById('khInfoSubHari');
  const infoSubHariNoteEl = document.getElementById('khInfoSubHariNote');
  const infoSubLemburEl = document.getElementById('khInfoSubLembur');
  const infoSubLemburNoteEl = document.getElementById('khInfoSubLemburNote');
  const tableGajiTetapEl = document.getElementById('khTableGajiTetap');
  const tablePemasukanEl = document.getElementById('khTablePemasukan');
  const tablePotonganEl = document.getElementById('khTablePotongan');

  if (infoSubGajiEl) infoSubGajiEl.textContent = 'Subtotal Pokok + Lembur: ' + formatRupiah(subHari + subLembur);
  if (infoSubHariEl) infoSubHariEl.textContent = formatRupiah(subHari);
  if (infoSubHariNoteEl) infoSubHariNoteEl.textContent = formatNumIndo(hariVal) + ' Hari \u00D7 ' + formatRupiah(activeKoreksiCtx.tarifGajiPokok);
  if (infoSubLemburEl) infoSubLemburEl.textContent = formatRupiah(subLembur);
  if (infoSubLemburNoteEl) infoSubLemburNoteEl.textContent = formatNumIndo(lemburVal) + ' Jam \u00D7 ' + formatRupiah(activeKoreksiCtx.tarifLemburPerJam);
  if (tableGajiTetapEl) tableGajiTetapEl.textContent = formatRupiah(subHari + subLembur);
  if (tablePemasukanEl) tablePemasukanEl.textContent = '+' + formatRupiah(totalPemasukan);
  if (tablePotonganEl) tablePotonganEl.textContent = '-' + formatRupiah(totalPotongan);

  if (liveTotalEl) liveTotalEl.textContent = formatRupiah(grandTotal);
  if (liveDiffEl) {
    if (diff > 0) {
      liveDiffEl.className = 'kh-diff-badge plus';
      liveDiffEl.textContent = 'Selisih: +' + formatRupiah(diff);
    } else if (diff < 0) {
      liveDiffEl.className = 'kh-diff-badge minus';
      liveDiffEl.textContent = 'Selisih: ' + formatRupiah(diff);
    } else {
      liveDiffEl.className = 'kh-diff-badge zero';
      liveDiffEl.textContent = 'Sesuai Data Asli (Rp 0)';
    }
  }
  if (subTotMasukEl) subTotMasukEl.textContent = '+' + formatRupiah(totalPemasukan);
  if (subTotPotEl) subTotPotEl.textContent = '-' + formatRupiah(totalPotongan);
  if (prevHariVal) prevHariVal.textContent = formatNumIndo(hariVal) + ' Hari';
  if (prevHariSub) prevHariSub.textContent = formatRupiah(subHari);
  if (prevLemburVal) prevLemburVal.textContent = formatNumIndo(lemburVal) + ' Jam';
  if (prevLemburSub) prevLemburSub.textContent = formatRupiah(subLembur);
  if (prevMasukSub) prevMasukSub.textContent = '+' + formatRupiah(totalPemasukan);
  if (prevPotSub) prevPotSub.textContent = '-' + formatRupiah(totalPotongan);

  if (prevMasukDetail) {
    const parts = [];
    if (masukFee > 0) parts.push('Fee Pekerjaan: ' + formatRupiah(masukFee));
    if (masukBonus > 0) parts.push('Bonus: ' + formatRupiah(masukBonus));
    if (masukLainnya > 0) parts.push('Lainnya: ' + formatRupiah(masukLainnya));
    prevMasukDetail.textContent = parts.length > 0 ? parts.join(' \u2022 ') : 'Fee Pekerjaan, Bonus, Lainnya';
  }
  if (prevPotDetail) {
    const parts = [];
    if (potBonPinjam > 0) parts.push('Bon Pinjam: ' + formatRupiah(potBonPinjam));
    if (potDenda > 0) parts.push('Denda: ' + formatRupiah(potDenda));
    if (potSumbangan > 0) parts.push('Sumbangan: ' + formatRupiah(potSumbangan));
    if (potLainnya > 0) parts.push('Lainnya: ' + formatRupiah(potLainnya));
    prevPotDetail.textContent = parts.length > 0 ? parts.join(' \u2022 ') : 'Bon Pinjam, Denda Terlambat Dll, Sumbangan, Lainnya';
  }

  if (prevGrand) prevGrand.textContent = formatRupiah(grandTotal);
  if (prevFormula) {
    prevFormula.innerHTML =
      '<span>Perhitungan: <strong>' + escapeHtml(formatRupiah(subHari)) + ' + ' + escapeHtml(formatRupiah(subLembur))
      + ' + ' + escapeHtml(formatRupiah(totalPemasukan)) + ' - ' + escapeHtml(formatRupiah(totalPotongan)) + '</strong></span>'
      + '<span>Asli: <strong>' + escapeHtml(formatRupiah(activeKoreksiCtx.totalAsli)) + '</strong> &rarr; Koreksi: <strong>' + escapeHtml(formatRupiah(grandTotal)) + '</strong></span>';
  }
}

let appAlertConfirmHandler = null;
let appAlertLocked = false;

function showAppAlert(opts) {
  const modal = document.getElementById('appAlertModal');
  const iconEl = document.getElementById('appAlertIcon');
  const titleEl = document.getElementById('appAlertTitle');
  const textEl = document.getElementById('appAlertText');
  const summaryEl = document.getElementById('appAlertSummary');
  const actionsEl = document.getElementById('appAlertActions');
  if (!modal) return;

  const type = (opts && opts.type) || 'confirm';
  appAlertLocked = type === 'loading';
  appAlertConfirmHandler = (opts && typeof opts.onConfirm === 'function') ? opts.onConfirm : null;

  iconEl.className = 'app-alert-icon ' + type;
  if (type === 'loading') {
    iconEl.innerHTML = '<div class="spinner" style="width:28px; height:28px; border-width:3px;"></div>';
  } else if (type === 'success') {
    iconEl.innerHTML = '&#x2713;';
  } else if (type === 'error') {
    iconEl.innerHTML = '!';
  } else {
    iconEl.innerHTML = '?';
  }

  titleEl.textContent = (opts && opts.title) || '';
  textEl.textContent = (opts && opts.text) || '';

  if (opts && opts.summaryHtml) {
    summaryEl.innerHTML = opts.summaryHtml;
    summaryEl.style.display = 'flex';
  } else {
    summaryEl.innerHTML = '';
    summaryEl.style.display = 'none';
  }

  if (type === 'loading') {
    actionsEl.innerHTML = '';
  } else if (type === 'confirm') {
    const cancelText = (opts && opts.cancelText) || 'Batal';
    const confirmText = (opts && opts.confirmText) || 'Ya, Yakin Ubah';
    actionsEl.innerHTML =
      '<button type="button" class="btn" onclick="closeAppAlert()">' + escapeHtml(cancelText) + '</button>'
      + '<button type="button" class="btn btn-primary" onclick="runAppAlertConfirm()">' + escapeHtml(confirmText) + '</button>';
  } else if (type === 'success') {
    const okText = (opts && opts.okText) || 'OK';
    actionsEl.innerHTML =
      '<button type="button" class="btn app-alert-btn-success" onclick="closeAppAlert()">' + escapeHtml(okText) + '</button>';
  } else {
    const okText = (opts && opts.okText) || 'Tutup';
    actionsEl.innerHTML =
      '<button type="button" class="btn btn-primary" onclick="closeAppAlert()">' + escapeHtml(okText) + '</button>';
  }

  modal.classList.remove('hidden');
}

function runAppAlertConfirm() {
  const fn = appAlertConfirmHandler;
  appAlertConfirmHandler = null;
  if (typeof fn === 'function') fn();
}

function closeAppAlert() {
  if (appAlertLocked) return;
  appAlertConfirmHandler = null;
  const modal = document.getElementById('appAlertModal');
  if (modal) modal.classList.add('hidden');
}

function submitKoreksiGajiHarianForm(event) {
  event.preventDefault();
  if (!activeKoreksiCtx) return;

  const hariEl = document.getElementById('khEditHariKerja');
  const lemburEl = document.getElementById('khEditJamLembur');
  const hariKoreksi = parseFloat(String(hariEl.value).replace(',', '.'));
  const lemburKoreksi = parseFloat(String(lemburEl.value).replace(',', '.'));
  const izinKoreksi = readKoreksiNumInput('khEditIzin');
  const sakitKoreksi = readKoreksiNumInput('khEditSakit');
  const alpaKoreksi = readKoreksiNumInput('khEditAlpa');
  const terlambatKoreksi = readKoreksiTerlambatMenitInputs('kh');

  if (isNaN(hariKoreksi) || hariKoreksi < 0 || isNaN(lemburKoreksi) || lemburKoreksi < 0) {
    setKoreksiFormMsg('error', 'Jumlah Hari Kerja dan Jumlah Jam Lembur harus berupa angka >= 0.');
    return;
  }

  const masukFee = readKoreksiNumInput('khMasukFee');
  const masukBonus = readKoreksiNumInput('khMasukBonus');
  const masukLainnya = readKoreksiNumInput('khMasukLainnya');
  const totalPemasukan = masukFee + masukBonus + masukLainnya;

  const potBonPinjam = readKoreksiNumInput('khPotBonPinjam');
  const potDenda = readKoreksiNumInput('khPotDenda');
  const potSumbangan = readKoreksiNumInput('khPotSumbangan');
  const potLainnya = readKoreksiNumInput('khPotLainnya');
  const totalPotongan = potBonPinjam + potDenda + potSumbangan + potLainnya;

  const emp = activeKoreksiCtx.emp;
  const p = activeKoreksiCtx.period;
  if (!p.bulan || !p.tahun || !p.minggu) {
    setKoreksiFormMsg('error', 'Periode Bulan, Tahun, dan Minggu belum terbaca.');
    return;
  }

  const activeDriveRec = getActiveDriveGajiRecord();
  const totalGajiFinal = Math.round((hariKoreksi * activeKoreksiCtx.tarifGajiPokok) + (lemburKoreksi * activeKoreksiCtx.tarifLemburPerJam) + totalPemasukan - totalPotongan);
  const targetSheetLabel = (activeDriveRec && activeDriveRec.sheetName) ? activeDriveRec.sheetName : 'KoreksiGajiHarian';

  const summaryHtml = ''
    + '<div class="app-alert-summary-row"><span>Karyawan</span><strong>' + escapeHtml(emp.nama || '-') + ' (' + escapeHtml(emp.nik || '-') + ')</strong></div>'
    + '<div class="app-alert-summary-row"><span>Hari / Lembur</span><strong>' + escapeHtml(formatNumIndo(hariKoreksi)) + ' Hari &bull; ' + escapeHtml(formatNumIndo(lemburKoreksi)) + ' Jam</strong></div>'
    + '<div class="app-alert-summary-row"><span>Izin / Sakit / Alpa</span><strong>' + escapeHtml(formatNumIndo(izinKoreksi) + ' / ' + formatNumIndo(sakitKoreksi) + ' / ' + formatNumIndo(alpaKoreksi) + ' Hari') + '</strong></div>'
    + '<div class="app-alert-summary-row"><span>Terlambat</span><strong>' + escapeHtml(formatDurasiMenitIndo(terlambatKoreksi) + ' (' + formatNumIndo(terlambatKoreksi) + ' mnt)') + '</strong></div>'
    + '<div class="app-alert-summary-row"><span>Pemasukan / Potongan</span><strong>+' + escapeHtml(formatRupiah(totalPemasukan)) + ' / -' + escapeHtml(formatRupiah(totalPotongan)) + '</strong></div>'
    + '<div class="app-alert-summary-row" style="padding-top:4px; border-top:1px dashed #cbd5e1;"><span>Total Gaji</span><strong style="color:#047857;">' + escapeHtml(formatRupiah(totalGajiFinal)) + '</strong></div>'
    + '<div class="app-alert-summary-row"><span>Tujuan Sheet</span><strong>' + escapeHtml(targetSheetLabel) + '</strong></div>';

  showAppAlert({
    type: 'confirm',
    title: 'Konfirmasi Perubahan Data',
    text: 'Apakah Anda sudah yakin data gaji karyawan ini akan diubah?',
    summaryHtml: summaryHtml,
    cancelText: 'Batal',
    confirmText: 'Ya, Yakin Ubah',
    onConfirm: function () {
      executeSaveKoreksiGajiHarian({
        emp: emp,
        p: p,
        activeDriveRec: activeDriveRec,
        hariKoreksi: hariKoreksi,
        lemburKoreksi: lemburKoreksi,
        izinKoreksi: izinKoreksi,
        sakitKoreksi: sakitKoreksi,
        alpaKoreksi: alpaKoreksi,
        terlambatKoreksi: terlambatKoreksi,
        masukFee: masukFee,
        masukBonus: masukBonus,
        masukLainnya: masukLainnya,
        totalPemasukan: totalPemasukan,
        potBonPinjam: potBonPinjam,
        potDenda: potDenda,
        potSumbangan: potSumbangan,
        potLainnya: potLainnya,
        totalPotongan: totalPotongan,
        totalGajiFinal: totalGajiFinal,
        targetSheetLabel: targetSheetLabel
      });
    }
  });
}

function executeSaveKoreksiGajiHarian(ctx) {
  if (!activeKoreksiCtx) {
    closeAppAlert();
    return;
  }
  const emp = ctx.emp;
  const p = ctx.p;
  const activeDriveRec = ctx.activeDriveRec;

  const payload = {
    nik: emp.nik || '',
    nama: emp.nama || '',
    bagian: emp.bagian || '',
    bulan: p.bulan,
    tahun: p.tahun,
    minggu: p.minggu,
    hariAsli: activeKoreksiCtx.hariAsli,
    hariKoreksi: ctx.hariKoreksi,
    lemburAsli: activeKoreksiCtx.lemburAsli,
    lemburKoreksi: ctx.lemburKoreksi,
    izinAsli: activeKoreksiCtx.izinAsli,
    izinKoreksi: ctx.izinKoreksi,
    sakitAsli: activeKoreksiCtx.sakitAsli,
    sakitKoreksi: ctx.sakitKoreksi,
    alpaAsli: activeKoreksiCtx.alpaAsli,
    alpaKoreksi: ctx.alpaKoreksi,
    terlambatAsli: activeKoreksiCtx.terlambatAsli,
    terlambatKoreksi: ctx.terlambatKoreksi,
    gajiPokok: activeKoreksiCtx.tarifGajiPokok,
    lemburPerJam: activeKoreksiCtx.tarifLemburPerJam,
    masukFee: ctx.masukFee,
    masukBonus: ctx.masukBonus,
    masukLainnya: ctx.masukLainnya,
    totalPemasukan: ctx.totalPemasukan,
    potBonPinjam: ctx.potBonPinjam,
    potDenda: ctx.potDenda,
    potSumbangan: ctx.potSumbangan,
    potLainnya: ctx.potLainnya,
    totalPotongan: ctx.totalPotongan,
    driveSpreadsheetId: activeDriveRec ? (activeDriveRec.spreadsheetId || '') : '',
    driveSheetName: activeDriveRec ? (activeDriveRec.sheetName || '') : '',
    updatedBy: (currentUser && (currentUser.nama || currentUser.username)) || ''
  };

  const saveBtn = document.getElementById('khSaveBtn');
  if (saveBtn) saveBtn.disabled = true;

  showAppAlert({
    type: 'loading',
    title: 'Menyimpan Perubahan...',
    text: 'Mohon tunggu sebentar, sedang menyimpan data ke sheet "' + ctx.targetSheetLabel + '"...'
  });

  const localEntry = Object.assign({}, payload, {
    key: activeKoreksiCtx.key,
    totalGaji: ctx.totalGajiFinal,
    updatedInfo: new Date().toLocaleString('id-ID') + (payload.updatedBy ? (' (' + payload.updatedBy + ')') : '')
  });

  const startedAt = Date.now();
  const finishAfterMinDelay = function (callback) {
    const elapsed = Date.now() - startedAt;
    const waitMs = Math.max(0, 450 - elapsed);
    setTimeout(callback, waitMs);
  };

  const onSuccess = function (res) {
    finishAfterMinDelay(function () {
      if (saveBtn) saveBtn.disabled = false;
      if (!res || res.error) {
        koreksiGajiHarianMap[activeKoreksiCtx.key] = localEntry;
        saveKoreksiGajiToLocalCache(koreksiGajiHarianMap);
        renderKoreksiHarianGrid();
        renderGajiHarianGrid();
        const errMsg = (res && res.error) || 'Kesalahan server saat menyimpan.';
        setKoreksiFormMsg('error', 'Disimpan di browser, gagal simpan ke Sheet: ' + errMsg);
        showAppAlert({
          type: 'error',
          title: 'Gagal Menyimpan ke Sheet',
          text: errMsg
        });
        return;
      }
      if (res.data && res.data.byKey) {
        koreksiGajiHarianMap = res.data.byKey;
      } else {
        koreksiGajiHarianMap[activeKoreksiCtx.key] = localEntry;
      }
      saveKoreksiAttCacheEntry('harian', activeKoreksiCtx.key, payload);
      saveKoreksiGajiToLocalCache(koreksiGajiHarianMap);
      laporanDriveReportCache = {};
      renderKoreksiHarianGrid();
      renderGajiHarianGrid();
      renderLaporanGajiHarianTable();
      closeKoreksiGajiHarianModal();
      const okMsg = res.message || 'Data gaji berhasil diubah dan disimpan.';
      showAppAlert({
        type: 'success',
        title: 'Data Berhasil Diubah!',
        text: okMsg,
        okText: 'OK'
      });
    });
  };

  const onFailure = function (err) {
    finishAfterMinDelay(function () {
      if (saveBtn) saveBtn.disabled = false;
      koreksiGajiHarianMap[activeKoreksiCtx.key] = localEntry;
      saveKoreksiGajiToLocalCache(koreksiGajiHarianMap);
      renderKoreksiHarianGrid();
      renderGajiHarianGrid();
      const errText = err && err.message ? err.message : String(err);
      setKoreksiFormMsg('error', 'Disimpan di browser, namun gagal sinkron ke Google Sheets: ' + errText);
      showAppAlert({
        type: 'error',
        title: 'Gagal Menyimpan ke Google Sheets',
        text: errText
      });
    });
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .saveKoreksiGajiHarian(payload);
    return;
  }

  postKaryawanApi({ action: 'saveKoreksiGajiHarian', data: payload })
    .then(onSuccess)
    .catch(onFailure);
}

function resetKoreksiGajiToOriginal() {
  if (!activeKoreksiCtx) return;
  const hariEl = document.getElementById('khEditHariKerja');
  const lemburEl = document.getElementById('khEditJamLembur');
  const izinEl = document.getElementById('khEditIzin');
  const sakitEl = document.getElementById('khEditSakit');
  const alpaEl = document.getElementById('khEditAlpa');
  const telatJamEl = document.getElementById('khEditTerlambatJam');
  const telatMntEl = document.getElementById('khEditTerlambatMenit');
  const telatAsliMenit = Math.max(0, Math.round(Number(activeKoreksiCtx.terlambatAsli) || 0));
  if (hariEl) hariEl.value = String(activeKoreksiCtx.hariAsli);
  if (lemburEl) lemburEl.value = String(activeKoreksiCtx.lemburAsli);
  if (izinEl) izinEl.value = String(activeKoreksiCtx.izinAsli || 0);
  if (sakitEl) sakitEl.value = String(activeKoreksiCtx.sakitAsli || 0);
  if (alpaEl) alpaEl.value = String(activeKoreksiCtx.alpaAsli || 0);
  if (telatJamEl) telatJamEl.value = String(Math.floor(telatAsliMenit / 60));
  if (telatMntEl) telatMntEl.value = String(telatAsliMenit % 60);
  updateKoreksiTerlambatPreview('kh');
  deleteKoreksiAttCacheEntry('harian', activeKoreksiCtx.key);
  ['khMasukFee', 'khMasukBonus', 'khMasukLainnya', 'khPotBonPinjam', 'khPotDenda', 'khPotSumbangan', 'khPotLainnya'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '0';
  });
  recalcKoreksiGajiPreview();

  if (!activeKoreksiCtx.hasSaved) {
    setKoreksiFormMsg('info', 'Nilai dikembalikan ke data absensi asli.');
    return;
  }

  const resetBtn = document.getElementById('khResetBtn');
  resetBtn.disabled = true;
  const activeDriveRec = getActiveDriveGajiRecord();
  const resetDriveSsId = activeDriveRec ? (activeDriveRec.spreadsheetId || '') : '';
  const resetDriveSheetName = activeDriveRec ? (activeDriveRec.sheetName || '') : '';
  setKoreksiFormMsg('info', 'Menghapus koreksi tersimpan & mengembalikan ke data asli...');

  const onSuccess = function (res) {
    resetBtn.disabled = false;
    if (res && !res.error && res.data && res.data.byKey) {
      koreksiGajiHarianMap = res.data.byKey;
    } else {
      delete koreksiGajiHarianMap[activeKoreksiCtx.key];
    }
    saveKoreksiGajiToLocalCache(koreksiGajiHarianMap);
    renderKoreksiHarianGrid();
    renderGajiHarianGrid();
    renderKoreksiGajiHarianModal();
    setKoreksiFormMsg('success', (res && res.message) || 'Koreksi berhasil direset ke data absensi asli.');
  };

  const onFailure = function (err) {
    resetBtn.disabled = false;
    delete koreksiGajiHarianMap[activeKoreksiCtx.key];
    saveKoreksiGajiToLocalCache(koreksiGajiHarianMap);
    renderKoreksiHarianGrid();
    renderGajiHarianGrid();
    renderKoreksiGajiHarianModal();
    setKoreksiFormMsg('error', 'Direset di browser, namun gagal hapus di Sheet: ' + (err && err.message ? err.message : err));
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .deleteKoreksiGajiHarian(activeKoreksiCtx.key, resetDriveSsId, resetDriveSheetName);
    return;
  }

  postKaryawanApi({
    action: 'deleteKoreksiGajiHarian',
    key: activeKoreksiCtx.key,
    driveSpreadsheetId: resetDriveSsId,
    driveSheetName: resetDriveSheetName
  })
    .then(onSuccess)
    .catch(onFailure);
}

function closeKoreksiGajiHarianModal() {
  activeKoreksiEmpIdx = null;
  pendingKoreksiEmpIdx = null;
  activeKoreksiCtx = null;
  const el = document.getElementById('koreksiGajiHarianModal');
  if (el) el.classList.add('hidden');
}

function renderKoreksiHarianGrid() {
  const grid = document.getElementById('koreksiHarianGrid');
  if (!grid) return;

  if (!karyawanData || !Array.isArray(karyawanData.rows)) {
    grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:36px; color:#64748b;">Memuat data karyawan harian...</div>';
    return;
  }

  const bagianFilter = document.getElementById('filterKoreksiHarianBagian').value.trim().toLowerCase();
  const keyword = document.getElementById('searchKoreksiHarian').value.trim().toLowerCase();

  const harianRows = karyawanData.rows
    .map((row, idx) => ({ row: row, idx: idx }))
    .filter(item => String(item.row.status || '').toLowerCase().indexOf('harian') !== -1);

  const filtered = harianRows.filter(item => {
    const r = item.row;
    if (bagianFilter && String(r.bagian || '').toLowerCase() !== bagianFilter) return false;
    if (keyword) {
      const hay = [r.nik, r.nama, r.bagian, r.status, r.noKtp, r.noTelp, r.email, r.alamat].join(' ').toLowerCase();
      if (hay.indexOf(keyword) === -1) return false;
    }
    return true;
  });

  document.getElementById('koreksiHarianCounter').textContent =
    'Menampilkan ' + filtered.length + ' dari ' + harianRows.length + ' karyawan harian';
  document.getElementById('koreksiHarianBreakdown').textContent =
    'Khusus Karyawan Harian: ' + harianRows.length + ' \u2022 Klik Koreksi Gaji untuk mengubah Hari Kerja / Jam Lembur';

  if (filtered.length === 0) {
    grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:40px; color:#64748b; background:#fff; border:1px solid #e2e8f0; border-radius:12px;">Tidak ada data karyawan harian yang sesuai filter.</div>';
    return;
  }

  grid.innerHTML = filtered.map(item => {
    const r = item.row;
    const statusLabel = r.status || '-';
    const statusCls = getStatusPillClass(r.status);
    const subLine = 'NIK: ' + (r.nik || '-') + ' \u2022 ' + (r.bagian || '-');
    const savedKor = getSavedKoreksiGajiForEmployee(r);
    const korBadge = savedKor
      ? '<span class="koreksi-pill" title="Hari: ' + escapeHtml(formatNumIndo(savedKor.hariKoreksi)) + ', Lembur: ' + escapeHtml(formatNumIndo(savedKor.lemburKoreksi)) + ' jam">&#x270E; Terkoreksi</span>'
      : '';

    return '<article class="emp-card">'
      + '<div class="emp-card-head" style="cursor:pointer;" title="Klik untuk koreksi gaji mingguan" onclick="openKoreksiGajiHarianModal(' + item.idx + ')">'
      + buildAvatarHtml(r.foto, r.nama)
      + '<div class="emp-head-text">'
      + '<div class="emp-card-name" title="' + escapeHtml(r.nama) + '">' + escapeHtml(r.nama || '-') + '</div>'
      + '<div class="emp-card-sub" title="' + escapeHtml(subLine) + '">' + escapeHtml(subLine) + '</div>'
      + '</div>'
      + '</div>'
      + '<div class="emp-card-info">'
      + '<div class="emp-info-row"><span class="emp-info-label">Status:</span><span style="display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;"><span class="emp-status-pill ' + statusCls + '">&#x2713; ' + escapeHtml(statusLabel) + '</span>' + korBadge + '</span></div>'
      + '<div class="emp-info-row"><span class="emp-info-label">No KTP:</span><span class="emp-info-val" title="' + escapeHtml(r.noKtp) + '">' + escapeHtml(r.noKtp || '-') + '</span></div>'
      + '<div class="emp-info-row"><span class="emp-info-label">Telepon:</span><span class="emp-info-val">' + escapeHtml(r.noTelp || '-') + '</span></div>'
      + '<div class="emp-info-row"><span class="emp-info-label">Email:</span><span class="emp-info-val" title="' + escapeHtml(r.email) + '">' + escapeHtml(r.email || '-') + '</span></div>'
      + '</div>'
      + '<div class="emp-card-actions">'
      + '<button class="emp-btn emp-btn-gaji" onclick="openKoreksiGajiHarianModal(' + item.idx + ')">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>'
      + 'Koreksi Gaji</button>'
      + '</div>'
      + '</article>';
  }).join('');
}

function onKoreksiHarianPeriodFilterChange() {
  const bulan = document.getElementById('filterKoreksiHarianBulan').value;
  const tahun = document.getElementById('filterKoreksiHarianTahun').value;
  const minggu = document.getElementById('filterKoreksiHarianMinggu').value;
  loadData({ bulan: bulan, tahun: tahun, minggu: minggu });
}

/* ==================== FOLDER DRIVE & SPREADSHEET GAJI HARIAN OTOMATIS ==================== */
const DRIVE_GAJI_CONFIG_STORAGE_KEY = 'hris_gaji_harian_drive_cfg_v1';

function getTodaySheetTitlePreview() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yy = String(now.getFullYear()).slice(-2);
  return 'Gaji Harian-' + dd + '-' + mm + '-' + yy;
}

function getActivePeriodKeyStr() {
  const p = getActivePeriodInfo();
  return [p.bulan.toLowerCase(), p.tahun.toLowerCase(), p.minggu.toLowerCase()].join('|');
}

function getActiveDriveGajiRecord() {
  const key = getActivePeriodKeyStr();
  if (!key || key === '||') return null;
  return (driveGajiHarianConfig && driveGajiHarianConfig.byPeriod && driveGajiHarianConfig.byPeriod[key]) || null;
}

function loadDriveConfigLocalCache() {
  try {
    const raw = localStorage.getItem(DRIVE_GAJI_CONFIG_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return (parsed && typeof parsed === 'object') ? parsed : null;
  } catch (e) {
    return null;
  }
}

function saveDriveConfigLocalCache(cfg) {
  try {
    localStorage.setItem(DRIVE_GAJI_CONFIG_STORAGE_KEY, JSON.stringify(cfg || {}));
  } catch (e) { /* abaikan */ }
}

function onDriveFolderInputChange() {
  const inp = document.getElementById('khDriveFolderInput');
  if (!inp) return;
  driveGajiHarianConfig.defaultFolderInput = inp.value.trim();
  saveDriveConfigLocalCache(driveGajiHarianConfig);
}

function openGoogleDriveDirect() {
  const inp = document.getElementById('khDriveFolderInput');
  const raw = (inp && inp.value || '').trim();
  let url = 'https://drive.google.com/drive/my-drive';
  if (/^https?:\/\/drive\.google\.com\//i.test(raw)) {
    url = raw;
  } else {
    const idMatch = raw.match(/\/folders\/([a-zA-Z0-9_-]{10,})/) || raw.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
    if (idMatch) {
      url = 'https://drive.google.com/drive/folders/' + idMatch[1];
    } else if (/^[a-zA-Z0-9_-]{20,}$/.test(raw) && raw.indexOf(' ') === -1) {
      url = 'https://drive.google.com/drive/folders/' + raw;
    } else {
      const rec = getActiveDriveGajiRecord();
      if (rec && rec.folderUrl) {
        url = rec.folderUrl;
      } else if (driveGajiHarianConfig && driveGajiHarianConfig.defaultFolderUrl) {
        url = driveGajiHarianConfig.defaultFolderUrl;
      }
    }
  }
  window.open(url, '_blank', 'noopener');
}

let drivePickerCurrentFolder = null;
let drivePickerFolders = [];

function setDrivePickerMsg(type, text) {
  const el = document.getElementById('dfpStatusMsg');
  if (!el) return;
  if (!text) {
    el.className = 'ea-msg';
    el.textContent = '';
    return;
  }
  el.className = 'ea-msg show ' + (type || 'info');
  el.textContent = text;
}

function openDriveFolderPickerModal() {
  const modal = document.getElementById('driveFolderPickerModal');
  if (!modal) return;
  setDrivePickerMsg('', '');
  const searchEl = document.getElementById('dfpSearchFolder');
  if (searchEl) searchEl.value = '';
  const newNameEl = document.getElementById('dfpNewFolderName');
  if (newNameEl) newNameEl.value = '';
  modal.classList.remove('hidden');
  loadDriveFolderPickerList('');
}

function closeDriveFolderPickerModal() {
  const modal = document.getElementById('driveFolderPickerModal');
  if (modal) modal.classList.add('hidden');
}

function renderDriveFolderPickerList() {
  const listEl = document.getElementById('dfpFolderList');
  if (!listEl) return;
  const kw = (document.getElementById('dfpSearchFolder') && document.getElementById('dfpSearchFolder').value || '').trim().toLowerCase();
  const filtered = (drivePickerFolders || []).filter(f => !kw || String(f.name || '').toLowerCase().indexOf(kw) !== -1);

  if (filtered.length === 0) {
    listEl.innerHTML = '<div style="padding:26px; text-align:center; color:#64748b; font-size:12.5px;">'
      + (kw ? 'Tidak ada folder yang cocok dengan pencarian.' : 'Belum ada sub-folder di lokasi ini. Anda bisa membuat folder baru di atas atau pilih folder ini.')
      + '</div>';
    return;
  }

  listEl.innerHTML = filtered.map(f =>
    '<div class="drive-folder-item">'
    + '  <div class="drive-folder-main" onclick="loadDriveFolderPickerList(\'' + escapeHtml(f.id) + '\')" title="Klik untuk membuka isi folder">'
    + '    <span style="font-size:18px;">&#x1F4C1;</span>'
    + '    <div style="min-width:0;">'
    + '      <div class="drive-folder-name">' + escapeHtml(f.name) + '</div>'
    + '      <div class="drive-folder-date">Diperbarui: ' + escapeHtml(f.updatedAt || '-') + '</div>'
    + '    </div>'
    + '  </div>'
    + '  <div class="drive-folder-actions">'
    + '    <button type="button" class="drive-mini-btn" onclick="loadDriveFolderPickerList(\'' + escapeHtml(f.id) + '\')">Buka</button>'
    + '    <button type="button" class="drive-mini-btn pick" onclick="pickDriveFolderById(\'' + escapeHtml(f.id) + '\')">&#x2713; Pilih</button>'
    + '  </div>'
    + '</div>'
  ).join('');
}

function applyDriveFolderListing(res) {
  if (!res || res.error) {
    setDrivePickerMsg('error', (res && res.error) || 'Gagal memuat daftar folder Google Drive.');
    document.getElementById('dfpFolderList').innerHTML = '<div style="padding:24px; text-align:center; color:#b91c1c; font-size:12.5px;">Gagal memuat folder. Pastikan Code.gs sudah di-deploy dan izin Google Drive disetujui.</div>';
    return;
  }
  drivePickerCurrentFolder = res.current || { id: '', name: 'My Drive', url: 'https://drive.google.com/drive/my-drive', isRoot: true, parentId: '' };
  drivePickerFolders = Array.isArray(res.folders) ? res.folders : [];

  document.getElementById('dfpCurrentPath').textContent = drivePickerCurrentFolder.name || 'My Drive';
  const upBtn = document.getElementById('dfpUpBtn');
  if (upBtn) upBtn.style.display = drivePickerCurrentFolder.isRoot ? 'none' : 'inline-flex';
  const openLink = document.getElementById('dfpOpenCurrentLink');
  if (openLink) openLink.href = drivePickerCurrentFolder.url || 'https://drive.google.com/drive/my-drive';

  renderDriveFolderPickerList();
}

function loadDriveFolderPickerList(parentFolderId) {
  const listEl = document.getElementById('dfpFolderList');
  if (listEl) {
    listEl.innerHTML = '<div style="padding:28px; text-align:center; color:#64748b; font-size:12.5px;">Memuat folder Google Drive...</div>';
  }
  setDrivePickerMsg('', '');

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(applyDriveFolderListing)
      .withFailureHandler(function (err) {
        applyDriveFolderListing({ error: err && err.message ? err.message : String(err) });
      })
      .listDriveFolders(parentFolderId || '');
    return;
  }

  const paramsObj = { api: 'driveFolders', parentId: parentFolderId || '', _t: String(Date.now()) };
  const params = new URLSearchParams(paramsObj);
  const separator = API_URL.indexOf('?') === -1 ? '?' : '&';
  fetch(API_URL + separator + params.toString(), { method: 'GET', redirect: 'follow' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .catch(function () {
      return fetchJsonp(API_URL, paramsObj);
    })
    .then(applyDriveFolderListing)
    .catch(function (err) {
      applyDriveFolderListing({ error: err && err.message ? err.message : String(err) });
    });
}

function drivePickerGoUp() {
  if (!drivePickerCurrentFolder || drivePickerCurrentFolder.isRoot) return;
  loadDriveFolderPickerList(drivePickerCurrentFolder.parentId || '');
}

function applySelectedDriveFolder(folderObj) {
  if (!folderObj) return;
  const inp = document.getElementById('khDriveFolderInput');
  const val = folderObj.url || folderObj.id || folderObj.name || '';
  if (inp) inp.value = val;
  driveGajiHarianConfig.defaultFolderInput = val;
  driveGajiHarianConfig.defaultFolderId = folderObj.id || '';
  driveGajiHarianConfig.defaultFolderName = folderObj.name || '';
  driveGajiHarianConfig.defaultFolderUrl = folderObj.url || '';
  saveDriveConfigLocalCache(driveGajiHarianConfig);
  closeDriveFolderPickerModal();
  renderKoreksiDriveStatus();
  saveSettingParentFolder(true);
}

function saveSettingParentFolder(silentConfirm) {
  const inp = document.getElementById('khDriveFolderInput');
  const folderVal = inp ? String(inp.value || '').trim() : '';
  if (!folderVal) {
    setDriveFeedback('error', 'Masukkan Link/ID Folder atau Nama Folder Induk Google Drive terlebih dahulu.');
    if (inp) inp.focus();
    return;
  }

  const btn = document.getElementById('khSaveParentFolderBtn');
  if (btn) btn.disabled = true;
  setDriveFeedback('info', 'Menyimpan Folder Induk penyimpanan ke Google Drive...');

  const onSuccess = function (res) {
    if (btn) btn.disabled = false;
    if (!res || res.error) {
      const msg = (res && res.error) ? res.error : 'Gagal menyimpan Folder Induk.';
      setDriveFeedback('error', msg);
      if (!silentConfirm) {
        showAppAlert({ type: 'error', title: 'Gagal Menyimpan Folder', text: msg });
      }
      return;
    }
    if (res.config && typeof res.config === 'object') {
      driveGajiHarianConfig = Object.assign({ defaultFolderInput: '', byPeriod: {}, laporanByMonth: {} }, res.config);
    } else if (res.folder) {
      driveGajiHarianConfig.defaultFolderInput = res.folder.url || folderVal;
      driveGajiHarianConfig.defaultFolderId = res.folder.id || '';
      driveGajiHarianConfig.defaultFolderName = res.folder.name || '';
      driveGajiHarianConfig.defaultFolderUrl = res.folder.url || '';
    }
    if (inp && driveGajiHarianConfig.defaultFolderInput) {
      inp.value = driveGajiHarianConfig.defaultFolderInput;
    }
    saveDriveConfigLocalCache(driveGajiHarianConfig);
    renderKoreksiDriveStatus();
    setDriveFeedback('success', res.message || ('Folder Induk "' + (driveGajiHarianConfig.defaultFolderName || folderVal) + '" berhasil disimpan.'));
    if (!silentConfirm) {
      showAppAlert({
        type: 'success',
        title: 'Folder Induk Disimpan!',
        text: res.message || 'Folder Induk penyimpanan Laporan Gaji berhasil disimpan.'
      });
    }
  };

  const onFailure = function (err) {
    if (btn) btn.disabled = false;
    const msg = (err && err.message) ? err.message : String(err);
    setDriveFeedback('error', msg);
    if (!silentConfirm) {
      showAppAlert({ type: 'error', title: 'Gagal Menyimpan Folder', text: msg });
    }
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .saveDriveParentFolder(folderVal);
    return;
  }

  postKaryawanApi({ action: 'saveDriveParentFolder', folderInput: folderVal })
    .then(onSuccess)
    .catch(onFailure);
}

function selectCurrentDriveFolder() {
  if (!drivePickerCurrentFolder) return;
  applySelectedDriveFolder(drivePickerCurrentFolder);
}

function pickDriveFolderById(folderId) {
  const hit = (drivePickerFolders || []).find(f => f.id === folderId);
  if (hit) applySelectedDriveFolder(hit);
}

function createNewDriveFolderFromPicker() {
  const inp = document.getElementById('dfpNewFolderName');
  const name = (inp && inp.value || '').trim();
  if (!name) {
    setDrivePickerMsg('error', 'Ketik nama folder baru terlebih dahulu.');
    if (inp) inp.focus();
    return;
  }
  const btn = document.getElementById('dfpCreateFolderBtn');
  if (btn) btn.disabled = true;
  setDrivePickerMsg('info', 'Membuat folder "' + name + '" di Google Drive...');

  const parentId = (drivePickerCurrentFolder && !drivePickerCurrentFolder.isRoot) ? drivePickerCurrentFolder.id : '';

  const onSuccess = function (res) {
    if (btn) btn.disabled = false;
    if (!res || res.error) {
      setDrivePickerMsg('error', (res && res.error) || 'Gagal membuat folder baru.');
      return;
    }
    if (inp) inp.value = '';
    if (res.listing) applyDriveFolderListing(res.listing);
    if (res.folder) {
      const targetInp = document.getElementById('khDriveFolderInput');
      if (targetInp) targetInp.value = res.folder.url || res.folder.id;
      driveGajiHarianConfig.defaultFolderInput = res.folder.url || res.folder.id;
      driveGajiHarianConfig.defaultFolderId = res.folder.id;
      driveGajiHarianConfig.defaultFolderName = res.folder.name;
      driveGajiHarianConfig.defaultFolderUrl = res.folder.url;
      saveDriveConfigLocalCache(driveGajiHarianConfig);
    }
    setDrivePickerMsg('success', res.message || 'Folder berhasil dibuat & dipilih.');
  };

  const onFailure = function (err) {
    if (btn) btn.disabled = false;
    setDrivePickerMsg('error', 'Gagal membuat folder: ' + (err && err.message ? err.message : err));
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .createDriveFolder(name, parentId);
    return;
  }

  postKaryawanApi({ action: 'createDriveFolder', folderName: name, parentFolderId: parentId })
    .then(onSuccess)
    .catch(onFailure);
}

function setDriveFeedback(type, text) {
  const el = document.getElementById('khDriveFeedback');
  if (!el) return;
  if (!text) {
    el.className = 'kh-drive-feedback';
    el.textContent = '';
    return;
  }
  el.className = 'kh-drive-feedback show ' + (type || 'info');
  el.textContent = text;
}

function getTodayLaporanSheetNamePreview() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yy = String(now.getFullYear()).slice(-2);
  return 'Laporan Gaji-' + dd + '-' + mm + '-' + yy;
}

function renderKoreksiDriveStatus() {
  const statusEl = document.getElementById('khDriveStatusArea');
  const inp = document.getElementById('khDriveFolderInput');
  if (inp && !inp.value.trim() && driveGajiHarianConfig && driveGajiHarianConfig.defaultFolderInput) {
    inp.value = driveGajiHarianConfig.defaultFolderInput;
  }
  if (!statusEl) return;

  const folderName = (driveGajiHarianConfig && driveGajiHarianConfig.defaultFolderName) || '';
  const folderUrl = (driveGajiHarianConfig && driveGajiHarianConfig.defaultFolderUrl) || '';
  const p = getActivePeriodInfo();
  const now = new Date();
  const bulanPreview = p.bulan || BULAN_INDO[now.getMonth()];
  const tahunPreview = p.tahun || String(now.getFullYear());
  const filePreview = 'Laporan Gaji Harian Bulan ' + bulanPreview + ' ' + tahunPreview;
  const sheetPreview = getTodayLaporanSheetNamePreview();

  if (folderName || folderUrl) {
    statusEl.innerHTML =
      '<span class="kh-drive-pill ready">&#x2713; Folder Induk Aktif: <strong>' + escapeHtml(folderName || 'Folder Terpilih') + '</strong></span>'
      + (folderUrl ? ('<a class="kh-drive-link" href="' + escapeHtml(folderUrl) + '" target="_blank" rel="noopener">&#x1F4C1; Buka Folder &#x2197;</a>') : '')
      + '<span class="kh-drive-pill idle">File bulan ini: <strong>' + escapeHtml(filePreview) + '</strong> &bull; Sheet: <strong>' + escapeHtml(sheetPreview) + '</strong></span>';
  } else {
    statusEl.innerHTML =
      '<span class="kh-drive-pill warn">Belum ada Folder Induk dipilih</span>'
      + '<span class="kh-drive-pill idle">File otomatis: <strong>' + escapeHtml(filePreview) + '</strong> &bull; Sheet: <strong>' + escapeHtml(sheetPreview) + '</strong></span>';
  }
  renderSettingDriveHistory();
}

function renderSettingDriveHistory() {
  const tbody = document.getElementById('settingDriveHistoryBody');
  if (!tbody) return;
  const laporanByMonth = (driveGajiHarianConfig && driveGajiHarianConfig.laporanByMonth) || {};
  const monthEntries = Object.keys(laporanByMonth).map(k => laporanByMonth[k]).filter(r => r && r.spreadsheetUrl);

  if (monthEntries.length > 0) {
    monthEntries.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
    tbody.innerHTML = monthEntries.map(rec => {
      const bulanTxt = [rec.bulan, rec.tahun].filter(Boolean).join(' ') || '-';
      const sheetsList = Array.isArray(rec.sheetNames) && rec.sheetNames.length > 0
        ? rec.sheetNames
        : (rec.latestSheetName ? [rec.latestSheetName] : []);
      const sheetBadges = sheetsList.map(sn => '<span class="kh-drive-pill idle" style="margin:2px 4px 2px 0; font-size:11px; padding:2px 8px;">' + escapeHtml(sn) + '</span>').join('');
      const openUrl = rec.latestSheetUrl || rec.spreadsheetUrl;
      return '<tr>'
        + '<td><strong>' + escapeHtml(bulanTxt) + '</strong></td>'
        + '<td>' + escapeHtml(rec.fileName || '-') + '</td>'
        + '<td>' + (sheetBadges || '-') + '</td>'
        + '<td>' + escapeHtml(rec.folderName || '-') + '</td>'
        + '<td style="font-size:11.5px; color:#64748b;">' + escapeHtml(rec.updatedAt || '-') + '</td>'
        + '<td style="text-align:right; white-space:nowrap;">'
        + '<a class="kh-drive-link" href="' + escapeHtml(openUrl) + '" target="_blank" rel="noopener" style="margin-right:6px;">&#x1F4C4; Buka Sheet &#x2197;</a>'
        + (rec.folderUrl ? ('<a class="kh-drive-link" href="' + escapeHtml(rec.folderUrl) + '" target="_blank" rel="noopener">&#x1F4C1; Folder &#x2197;</a>') : '')
        + '</td>'
        + '</tr>';
    }).join('');
    return;
  }

  const byPeriod = (driveGajiHarianConfig && driveGajiHarianConfig.byPeriod) || {};
  const legacyEntries = Object.keys(byPeriod).map(k => byPeriod[k]).filter(r => r && r.spreadsheetUrl);
  if (legacyEntries.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:22px; color:#64748b;">Belum ada spreadsheet laporan gaji yang disimpan. Buka menu <strong>Laporan Gaji Harian</strong> lalu klik <strong>Simpan Spreadsheet</strong>.</td></tr>';
    return;
  }
  legacyEntries.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  tbody.innerHTML = legacyEntries.map(rec => {
    const periodeTxt = [rec.bulan, rec.tahun, rec.minggu].filter(Boolean).join(' • ') || '-';
    return '<tr>'
      + '<td><strong>' + escapeHtml(periodeTxt) + '</strong></td>'
      + '<td>' + escapeHtml(rec.fileName || rec.sheetName || '-') + '</td>'
      + '<td><span class="kh-drive-pill idle" style="font-size:11px; padding:2px 8px;">' + escapeHtml(rec.sheetName || '-') + '</span></td>'
      + '<td>' + escapeHtml(rec.folderName || '-') + '</td>'
      + '<td style="font-size:11.5px; color:#64748b;">' + escapeHtml(rec.createdAt || '-') + '</td>'
      + '<td style="text-align:right; white-space:nowrap;">'
      + '<a class="kh-drive-link" href="' + escapeHtml(rec.spreadsheetUrl) + '" target="_blank" rel="noopener" style="margin-right:6px;">&#x1F4C4; Buka Sheet &#x2197;</a>'
      + (rec.folderUrl ? ('<a class="kh-drive-link" href="' + escapeHtml(rec.folderUrl) + '" target="_blank" rel="noopener">&#x1F4C1; Folder &#x2197;</a>') : '')
      + '</td>'
      + '</tr>';
  }).join('');
}

function onSettingPeriodFilterChange() {
  const bulanEl = document.getElementById('filterSettingBulan');
  const tahunEl = document.getElementById('filterSettingTahun');
  const mingguEl = document.getElementById('filterSettingMinggu');
  if (!bulanEl || !tahunEl || !mingguEl) return;
  loadData({ bulan: bulanEl.value, tahun: tahunEl.value, minggu: mingguEl.value });
}

function refreshSettingDriveData() {
  loadPerusahaanData(true);
  loadDriveGajiHarianConfig(true);
}

function setPerusahaanFeedback(msg, kind) {
  const el = document.getElementById('perusahaanFeedback');
  if (!el) return;
  el.className = 'company-feedback' + (kind ? (' ' + kind) : '');
  el.textContent = msg || '';
}

function switchSettingSubPage(subId) {
  const allowed = ['perusahaan', 'penyimpanan', 'tema'];
  const target = allowed.indexOf(subId) !== -1 ? subId : 'perusahaan';
  activeSettingSubPage = target;

  document.querySelectorAll('.setting-subnav-btn[data-subpage]').forEach(function (btn) {
    btn.classList.toggle('active', btn.getAttribute('data-subpage') === target);
  });
  allowed.forEach(function (id) {
    const panel = document.getElementById('setting-sub-' + id);
    if (panel) panel.classList.toggle('active', id === target);
  });

  const footerLabels = {
    perusahaan: 'Sub Halaman: Data Perusahaan (DTPerusahaan)',
    penyimpanan: 'Sub Halaman: Penyimpanan Laporan Gaji (Google Drive)',
    tema: 'Sub Halaman: Tema / Tampilan Aplikasi'
  };
  const footerLeft = document.getElementById('settingFooterLeft');
  if (footerLeft) footerLeft.textContent = footerLabels[target] || 'Setting Aplikasi';

  if (target === 'perusahaan') {
    if (!perusahaanLoaded && !perusahaanLoading) loadPerusahaanData(false);
  } else if (target === 'penyimpanan') {
    if (!driveGajiConfigLoaded && !driveGajiConfigLoading) loadDriveGajiHarianConfig(false);
    else renderKoreksiDriveStatus();
  } else if (target === 'tema') {
    if (!perusahaanLoaded && !perusahaanLoading) loadPerusahaanData(false);
    syncTemaUiControls();
  }
}

function parseAppThemeString(raw) {
  const text = String(raw || '').trim().toLowerCase();
  let mode = 'light';
  let accent = 'navy';
  if (text) {
    const parts = text.split(/[|,;/\s]+/).filter(Boolean);
    parts.forEach(function (p) {
      if (p === 'dark' || p === 'gelap') mode = 'dark';
      else if (p === 'light' || p === 'terang') mode = 'light';
      else if (Object.prototype.hasOwnProperty.call(APP_THEME_ACCENTS, p)) accent = p;
    });
  }
  return { mode: mode, accent: accent };
}

function formatAppThemeString(themeObj) {
  const t = themeObj || currentAppTheme;
  return (t.mode === 'dark' ? 'dark' : 'light') + '|' + (APP_THEME_ACCENTS[t.accent] ? t.accent : 'navy');
}

function applyAppTheme(themeStr, persistLocal) {
  const parsed = typeof themeStr === 'string'
    ? parseAppThemeString(themeStr)
    : parseAppThemeString(formatAppThemeString(themeStr));
  currentAppTheme = parsed;
  const formatted = formatAppThemeString(parsed);
  document.body.setAttribute('data-theme-mode', parsed.mode);
  document.body.setAttribute('data-theme-accent', parsed.accent);
  if (persistLocal) {
    try { localStorage.setItem(APP_THEME_STORAGE_KEY, formatted); } catch (e) { }
  }
  const temaInput = document.getElementById('perusahaanTema');
  if (temaInput && document.activeElement !== temaInput) {
    temaInput.value = formatted;
  }
  syncTemaUiControls();
  return formatted;
}

function initAppThemeOnBoot() {
  let cached = '';
  try { cached = localStorage.getItem(APP_THEME_STORAGE_KEY) || ''; } catch (e) { }
  if (cached) {
    applyAppTheme(cached, false);
  } else {
    applyAppTheme('light|navy', false);
  }
}

function syncTemaUiControls() {
  const formatted = formatAppThemeString(currentAppTheme);
  const badge = document.getElementById('settingTemaCurrentBadge');
  if (badge) badge.textContent = 'Aktif: ' + formatted;

  document.querySelectorAll('.tema-mode-card[data-theme-mode-opt]').forEach(function (el) {
    el.classList.toggle('active', el.getAttribute('data-theme-mode-opt') === currentAppTheme.mode);
  });
  document.querySelectorAll('.tema-accent-card[data-theme-accent-opt]').forEach(function (el) {
    el.classList.toggle('active', el.getAttribute('data-theme-accent-opt') === currentAppTheme.accent);
  });

  const accentCfg = APP_THEME_ACCENTS[currentAppTheme.accent] || APP_THEME_ACCENTS.navy;
  const isDark = currentAppTheme.mode === 'dark';
  const pvSide = document.getElementById('temaPvSidebar');
  const pvMain = document.getElementById('temaPvMain');
  const pvTop = document.getElementById('temaPvTop');
  const pvBtn = document.getElementById('temaPvBtn');
  if (pvSide) pvSide.style.background = 'linear-gradient(180deg, ' + accentCfg.side + ' 0%, ' + accentCfg.accent + ' 160%)';
  if (pvMain) pvMain.style.background = isDark ? '#0f172a' : '#f1f5f9';
  if (pvTop) pvTop.style.color = isDark ? '#f1f5f9' : '#0f172a';
  if (pvBtn) pvBtn.style.background = accentCfg.accent;
  ['temaPvCard1', 'temaPvCard2', 'temaPvCard3'].forEach(function (cid) {
    const c = document.getElementById(cid);
    if (!c) return;
    c.style.background = isDark ? '#1e293b' : '#ffffff';
    c.style.border = '1px solid ' + (isDark ? '#334155' : '#e2e8f0');
    c.style.color = isDark ? '#e2e8f0' : '#0f172a';
  });
}

function setTemaFeedback(msg, kind) {
  const el = document.getElementById('temaFeedback');
  if (!el) return;
  el.className = 'company-feedback' + (kind ? (' ' + kind) : '');
  el.textContent = msg || '';
}

function selectAppThemeMode(mode) {
  const next = (mode === 'dark' ? 'dark' : 'light') + '|' + currentAppTheme.accent;
  const formatted = applyAppTheme(next, true);
  syncPerusahaanLivePreview();
  setTemaFeedback('Pratinjau aktif: ' + formatted + ' (klik "Simpan Tema ke DTPerusahaan" untuk menyimpan permanen).', '');
}

function selectAppThemeAccent(accent) {
  const validAccent = APP_THEME_ACCENTS[accent] ? accent : 'navy';
  const next = currentAppTheme.mode + '|' + validAccent;
  const formatted = applyAppTheme(next, true);
  syncPerusahaanLivePreview();
  setTemaFeedback('Pratinjau aktif: ' + formatted + ' (klik "Simpan Tema ke DTPerusahaan" untuk menyimpan permanen).', '');
}

function resetAppThemeToDefault() {
  const formatted = applyAppTheme('light|navy', true);
  syncPerusahaanLivePreview();
  setTemaFeedback('Tema dikembalikan ke default (' + formatted + '). Klik "Simpan Tema ke DTPerusahaan" jika ingin menyimpan ke spreadsheet.', '');
}

function saveAppThemeToSheet() {
  const formatted = formatAppThemeString(currentAppTheme);
  const baseData = perusahaanData ? Object.assign({}, perusahaanData) : collectPerusahaanFormPayload();
  baseData.temaAplikasi = formatted;
  const accentCfg = APP_THEME_ACCENTS[currentAppTheme.accent] || APP_THEME_ACCENTS.navy;

  showAppAlert({
    type: 'confirm',
    title: 'Simpan Tema Aplikasi?',
    text: 'Apakah Anda yakin ingin menyimpan pengaturan Tema / Tampilan Aplikasi ke sheet DTPerusahaan?',
    summaryHtml:
      '<div><span>Mode Tampilan</span><strong>' + (currentAppTheme.mode === 'dark' ? 'Mode Gelap (Dark)' : 'Mode Terang (Light)') + '</strong></div>'
      + '<div><span>Palet Warna</span><strong>' + escapeHtml(accentCfg.label) + '</strong></div>'
      + '<div><span>Nilai Tema Aplikasi</span><strong>' + escapeHtml(formatted) + '</strong></div>',
    confirmText: 'Ya, Yakin Simpan',
    cancelText: 'Batal',
    onConfirm: function () {
      const btn = document.getElementById('saveTemaBtn');
      if (btn) btn.disabled = true;
      showAppAlert({
        type: 'loading',
        title: 'Menyimpan Tema Aplikasi...',
        text: 'Sedang menyimpan nilai "' + formatted + '" ke sheet DTPerusahaan.'
      });

      const onSuccess = function (res) {
        if (btn) btn.disabled = false;
        if (!res || res.error) {
          const msg = (res && res.error) ? res.error : 'Gagal menyimpan Tema Aplikasi.';
          setTemaFeedback(msg, 'err');
          appAlertLocked = false;
          showAppAlert({ type: 'error', title: 'Gagal Menyimpan', text: msg });
          return;
        }
        perusahaanLoaded = true;
        perusahaanData = res.data || baseData;
        populatePerusahaanForm(perusahaanData);
        applyAppTheme(perusahaanData.temaAplikasi || formatted, true);
        setTemaFeedback('Tema "' + formatted + '" berhasil disimpan ke sheet DTPerusahaan.', 'ok');
        appAlertLocked = false;
        showAppAlert({
          type: 'success',
          title: 'Tema Berhasil Disimpan!',
          text: 'Tema Aplikasi "' + formatted + '" telah tersimpan pada sheet DTPerusahaan.'
        });
      };

      const onFailure = function (err) {
        if (btn) btn.disabled = false;
        const msg = (err && err.message) ? err.message : String(err);
        setTemaFeedback(msg, 'err');
        appAlertLocked = false;
        showAppAlert({ type: 'error', title: 'Gagal Menyimpan', text: msg });
      };

      if (typeof google !== 'undefined' && google.script && google.script.run) {
        google.script.run
          .withSuccessHandler(onSuccess)
          .withFailureHandler(onFailure)
          .savePerusahaanData(baseData);
        return;
      }

      postKaryawanApi({ action: 'savePerusahaan', data: baseData })
        .then(onSuccess)
        .catch(onFailure);
    }
  });
}

let activeCompanyMediaUploadTarget = null;

function triggerCompanyImagePick(inputId, previewId, label, acceptMime) {
  const fileInput = document.getElementById('companyMediaFileInput');
  if (!fileInput) return;
  activeCompanyMediaUploadTarget = { inputId: inputId, previewId: previewId, label: label || 'Gambar' };
  fileInput.accept = acceptMime || 'image/*';
  fileInput.value = '';
  fileInput.click();
}

function onCompanyMediaFileSelected(event) {
  const file = event && event.target && event.target.files && event.target.files[0];
  if (!file || !activeCompanyMediaUploadTarget) return;
  const target = activeCompanyMediaUploadTarget;
  uploadCompanyImageFile(file, target.inputId, target.previewId, target.label);
}

function handleCompanyImageDragOver(event, el) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
  }
  if (el) el.classList.add('drag-over');
}

function handleCompanyImageDragLeave(event, el) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  if (el) el.classList.remove('drag-over');
}

function handleCompanyImageDrop(event, el, inputId, previewId, label) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  if (el) el.classList.remove('drag-over');
  const files = event && event.dataTransfer && event.dataTransfer.files;
  if (!files || !files.length) return;
  uploadCompanyImageFile(files[0], inputId, previewId, label || 'Gambar');
}

function uploadCompanyImageFile(file, inputId, previewId, label) {
  if (!file) return;
  if (!/^image\//i.test(file.type || '')) {
    showAppAlert({
      type: 'error',
      title: 'Format File Tidak Didukung',
      text: 'Mohon pilih file gambar (PNG, JPG, WEBP, dll).'
    });
    return;
  }
  const maxBytes = 5 * 1024 * 1024;
  if (file.size > maxBytes) {
    showAppAlert({
      type: 'error',
      title: 'Ukuran Gambar Terlalu Besar',
      text: 'Ukuran maksimal gambar adalah 5 MB. Silakan kompres gambar terlebih dahulu.'
    });
    return;
  }

  const box = document.getElementById(previewId);
  if (box) {
    box.classList.add('uploading');
    box.innerHTML = '<div class="company-dropzone-empty"><strong>Mengunggah ' + escapeHtml(label) + '...</strong><small>Menyimpan ke Google Drive</small></div>';
  }
  setPerusahaanFeedback('Mengunggah ' + label + ' (' + file.name + ') ke Google Drive...', '');

  const reader = new FileReader();
  reader.onload = function () {
    const dataUrl = String(reader.result || '');
    const commaIdx = dataUrl.indexOf(',');
    const base64Data = commaIdx !== -1 ? dataUrl.slice(commaIdx + 1) : '';
    if (!base64Data) {
      if (box) box.classList.remove('uploading');
      syncPerusahaanLivePreview();
      showAppAlert({ type: 'error', title: 'Gagal Membaca File', text: 'File gambar tidak dapat dibaca.' });
      return;
    }

    const folderInput = (driveGajiHarianConfig && (driveGajiHarianConfig.defaultFolderId || driveGajiHarianConfig.defaultFolderInput))
      || (document.getElementById('khDriveFolderInput') && document.getElementById('khDriveFolderInput').value.trim())
      || '';
    const payload = {
      base64Data: base64Data,
      mimeType: file.type || 'image/png',
      fileName: file.name || (label.toLowerCase().replace(/\s+/g, '_') + '.png'),
      fieldLabel: label,
      folderInput: folderInput
    };

    const onSuccess = function (res) {
      if (box) box.classList.remove('uploading');
      if (!res || res.error || !res.imageUrl) {
        syncPerusahaanLivePreview();
        const msg = (res && res.error) ? res.error : 'Gagal mengunggah gambar ke Google Drive.';
        setPerusahaanFeedback(msg, 'err');
        showAppAlert({ type: 'error', title: 'Gagal Mengunggah Gambar', text: msg });
        return;
      }
      const inp = document.getElementById(inputId);
      if (inp) inp.value = res.imageUrl;
      syncPerusahaanLivePreview();
      setPerusahaanFeedback(
        label + ' berhasil diunggah ke Google Drive (' + (res.fileName || file.name) + '). Klik "Simpan Data Perusahaan" untuk menyimpan ke sheet DTPerusahaan.',
        'ok'
      );
    };

    const onFailure = function (err) {
      if (box) box.classList.remove('uploading');
      syncPerusahaanLivePreview();
      const msg = (err && err.message) ? err.message : String(err);
      setPerusahaanFeedback(msg, 'err');
      showAppAlert({ type: 'error', title: 'Gagal Mengunggah Gambar', text: msg });
    };

    if (typeof google !== 'undefined' && google.script && google.script.run) {
      google.script.run
        .withSuccessHandler(onSuccess)
        .withFailureHandler(onFailure)
        .uploadPerusahaanMedia(payload);
      return;
    }

    postKaryawanApi({ action: 'uploadPerusahaanMedia', data: payload })
      .then(onSuccess)
      .catch(onFailure);
  };
  reader.onerror = function () {
    if (box) box.classList.remove('uploading');
    syncPerusahaanLivePreview();
    showAppAlert({ type: 'error', title: 'Gagal Membaca File', text: 'Tidak dapat membaca file gambar yang dipilih.' });
  };
  reader.readAsDataURL(file);
}

function renderCompanyImagePreview(previewId, rawUrl, emptyText, linkId) {
  const box = document.getElementById(previewId);
  const linkEl = linkId ? document.getElementById(linkId) : null;
  const trimmed = String(rawUrl || '').trim();
  const imgUrl = trimmed ? normalizePhotoUrl(trimmed) : '';
  if (linkEl) {
    if (trimmed && /^https?:\/\//i.test(trimmed)) {
      linkEl.href = trimmed;
      linkEl.style.display = 'inline-flex';
    } else {
      linkEl.style.display = 'none';
    }
  }
  if (!box) return;
  if (!imgUrl) {
    box.innerHTML = '<div class="company-dropzone-empty"><span>' + escapeHtml(emptyText) + '</span><small>Klik atau seret gambar ke sini</small></div>';
    return;
  }
  box.innerHTML =
    '<img src="' + escapeHtml(imgUrl) + '" alt="' + escapeHtml(emptyText) + '" referrerpolicy="no-referrer" onerror="this.parentElement.innerHTML=\'<div class=\\\'company-dropzone-empty\\\'><span>Gagal memuat gambar (cek izin link)</span><small>Klik atau seret gambar baru ke sini</small></div>\'" />'
    + '<span class="company-dropzone-hint">Klik atau seret untuk ganti</span>';
}

function syncPerusahaanLivePreview() {
  const nama = (document.getElementById('perusahaanNama') && document.getElementById('perusahaanNama').value.trim()) || 'Nama Perusahaan Belum Diisi';
  const bidang = (document.getElementById('perusahaanBidang') && document.getElementById('perusahaanBidang').value.trim()) || '-';
  const slogan = (document.getElementById('perusahaanSlogan') && document.getElementById('perusahaanSlogan').value.trim()) || '';
  const dir1 = (document.getElementById('perusahaanDirektur1') && document.getElementById('perusahaanDirektur1').value.trim()) || '';
  const dir2 = (document.getElementById('perusahaanDirektur2') && document.getElementById('perusahaanDirektur2').value.trim()) || '';
  const tema = (document.getElementById('perusahaanTema') && document.getElementById('perusahaanTema').value.trim()) || '';
  const logoRaw = (document.getElementById('perusahaanLogo') && document.getElementById('perusahaanLogo').value.trim()) || '';
  const kopRaw = (document.getElementById('perusahaanKopSurat') && document.getElementById('perusahaanKopSurat').value.trim()) || '';
  const stempelRaw = (document.getElementById('perusahaanStempel') && document.getElementById('perusahaanStempel').value.trim()) || '';
  const fotoPusatRaw = (document.getElementById('perusahaanFotoPusat') && document.getElementById('perusahaanFotoPusat').value.trim()) || '';
  const mapPusatRaw = (document.getElementById('perusahaanMapPusat') && document.getElementById('perusahaanMapPusat').value.trim()) || '';
  const fotoCabangRaw = (document.getElementById('perusahaanFotoCabang') && document.getElementById('perusahaanFotoCabang').value.trim()) || '';
  const mapCabangRaw = (document.getElementById('perusahaanMapCabang') && document.getElementById('perusahaanMapCabang').value.trim()) || '';

  const heroNama = document.getElementById('perusahaanHeroNama');
  const heroBidang = document.getElementById('perusahaanHeroBidang');
  const heroSlogan = document.getElementById('perusahaanHeroSlogan');
  const heroBadges = document.getElementById('perusahaanHeroBadges');
  const heroLogo = document.getElementById('perusahaanHeroLogo');

  if (heroNama) heroNama.textContent = nama;
  if (heroBidang) heroBidang.textContent = bidang;
  if (heroSlogan) heroSlogan.textContent = slogan ? ('"' + slogan + '"') : '';

  if (heroBadges) {
    const badges = [];
    if (dir1) badges.push('<span class="company-hero-badge">Direktur 1: ' + escapeHtml(dir1) + '</span>');
    if (dir2) badges.push('<span class="company-hero-badge">Direktur 2: ' + escapeHtml(dir2) + '</span>');
    if (tema) badges.push('<span class="company-hero-badge">Tema: ' + escapeHtml(tema) + '</span>');
    heroBadges.innerHTML = badges.join('');
  }

  if (heroLogo) {
    const logoUrl = logoRaw ? normalizePhotoUrl(logoRaw) : '';
    if (logoUrl) {
      heroLogo.innerHTML = '<img src="' + escapeHtml(logoUrl) + '" alt="Logo" referrerpolicy="no-referrer" onerror="this.parentElement.textContent=\'PT\'" />';
    } else {
      heroLogo.textContent = nama.substring(0, 2).toUpperCase() || 'PT';
    }
  }

  renderCompanyImagePreview('previewPerusahaanLogo', logoRaw, 'Belum ada gambar Logo', 'linkPerusahaanLogo');
  renderCompanyImagePreview('previewPerusahaanKop', kopRaw, 'Belum ada gambar Kop Surat', 'linkPerusahaanKop');
  renderCompanyImagePreview('previewPerusahaanStempel', stempelRaw, 'Belum ada gambar Stempel (PNG)', 'linkPerusahaanStempel');
  renderCompanyImagePreview('previewPerusahaanFotoPusat', fotoPusatRaw, 'Belum ada Foto Kantor Pusat', '');
  renderCompanyImagePreview('previewPerusahaanFotoCabang', fotoCabangRaw, 'Belum ada Foto Kantor Cabang', '');

  const linkMapPusat = document.getElementById('linkPerusahaanMapPusat');
  if (linkMapPusat) {
    if (mapPusatRaw && /^https?:\/\//i.test(mapPusatRaw)) {
      linkMapPusat.href = mapPusatRaw;
      linkMapPusat.style.display = 'inline-flex';
    } else {
      linkMapPusat.style.display = 'none';
    }
  }
  const linkMapCabang = document.getElementById('linkPerusahaanMapCabang');
  if (linkMapCabang) {
    if (mapCabangRaw && /^https?:\/\//i.test(mapCabangRaw)) {
      linkMapCabang.href = mapCabangRaw;
      linkMapCabang.style.display = 'inline-flex';
    } else {
      linkMapCabang.style.display = 'none';
    }
  }
}

function populatePerusahaanForm(data) {
  const d = data && typeof data === 'object' ? data : {};
  const mapIds = {
    perusahaanNama: d.namaPerusahaan || '',
    perusahaanBidang: d.bidangUsaha || '',
    perusahaanSlogan: d.sloganUsaha || '',
    perusahaanLogo: d.logo || '',
    perusahaanKopSurat: d.kopSurat || '',
    perusahaanStempel: d.stempel || '',
    perusahaanDirektur1: d.direktur1 || '',
    perusahaanDirektur2: d.direktur2 || '',
    perusahaanKantorPusat: d.kantorPusat || '',
    perusahaanAlamat1: d.alamat1 || '',
    perusahaanFotoPusat: d.fotoPusat || '',
    perusahaanMapPusat: d.mapPusat || '',
    perusahaanKantorCabang: d.kantorCabang || '',
    perusahaanAlamat2: d.alamat2 || '',
    perusahaanFotoCabang: d.fotoCabang || '',
    perusahaanMapCabang: d.mapCabang || '',
    perusahaanTema: d.temaAplikasi || ''
  };
  Object.keys(mapIds).forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.value = mapIds[id];
  });
  syncPerusahaanLivePreview();
}

function collectPerusahaanFormPayload() {
  const getVal = function (id) {
    const el = document.getElementById(id);
    return el ? String(el.value || '').trim() : '';
  };
  return {
    namaPerusahaan: getVal('perusahaanNama'),
    bidangUsaha: getVal('perusahaanBidang'),
    sloganUsaha: getVal('perusahaanSlogan'),
    logo: getVal('perusahaanLogo'),
    kopSurat: getVal('perusahaanKopSurat'),
    stempel: getVal('perusahaanStempel'),
    direktur1: getVal('perusahaanDirektur1'),
    direktur2: getVal('perusahaanDirektur2'),
    kantorPusat: getVal('perusahaanKantorPusat'),
    alamat1: getVal('perusahaanAlamat1'),
    fotoPusat: getVal('perusahaanFotoPusat'),
    mapPusat: getVal('perusahaanMapPusat'),
    kantorCabang: getVal('perusahaanKantorCabang'),
    alamat2: getVal('perusahaanAlamat2'),
    fotoCabang: getVal('perusahaanFotoCabang'),
    mapCabang: getVal('perusahaanMapCabang'),
    temaAplikasi: getVal('perusahaanTema')
  };
}

function loadPerusahaanData(forceReload) {
  if (!forceReload && perusahaanLoaded && perusahaanData) {
    populatePerusahaanForm(perusahaanData);
    return;
  }
  if (perusahaanLoading) return;
  perusahaanLoading = true;
  const badge = document.getElementById('settingPerusahaanBadge');
  if (badge) {
    badge.className = 'kh-drive-pill idle';
    badge.textContent = 'Memuat DTPerusahaan...';
  }
  setPerusahaanFeedback('Mengambil Data Perusahaan dari sheet DTPerusahaan...', '');

  const onSuccess = function (res) {
    perusahaanLoading = false;
    if (!res || res.error) {
      if (badge) {
        badge.className = 'kh-drive-pill warn';
        badge.textContent = 'Gagal memuat DTPerusahaan';
      }
      setPerusahaanFeedback((res && res.error) ? res.error : 'Gagal membaca sheet DTPerusahaan.', 'err');
      return;
    }
    perusahaanLoaded = true;
    perusahaanData = res.data || {};
    populatePerusahaanForm(perusahaanData);
    if (perusahaanData.temaAplikasi) {
      applyAppTheme(perusahaanData.temaAplikasi, true);
    }
    renderLaporanGajiKopSurat();
    renderLaporanGajiBulananTable();
    if (badge) {
      badge.className = 'kh-drive-pill ready';
      badge.textContent = 'Sheet: ' + (res.sheetName || 'DTPerusahaan') + ' • Tersinkron';
    }
    setPerusahaanFeedback('Data Perusahaan dimuat dari sheet "' + (res.sheetName || 'DTPerusahaan') + '" (' + (res.updatedAt || '-') + ').', 'ok');
  };

  const onFailure = function (err) {
    perusahaanLoading = false;
    if (badge) {
      badge.className = 'kh-drive-pill warn';
      badge.textContent = 'Error DTPerusahaan';
    }
    setPerusahaanFeedback((err && err.message) ? err.message : String(err), 'err');
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .getPerusahaanData();
    return;
  }

  const paramsObj = { api: 'perusahaan', _t: String(Date.now()) };
  const params = new URLSearchParams(paramsObj);
  const separator = API_URL.indexOf('?') === -1 ? '?' : '&';
  fetch(API_URL + separator + params.toString(), { method: 'GET', redirect: 'follow' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .catch(function () {
      return fetchJsonp(API_URL, paramsObj);
    })
    .then(onSuccess)
    .catch(onFailure);
}

function submitPerusahaanForm(event) {
  if (event && event.preventDefault) event.preventDefault();
  const payload = collectPerusahaanFormPayload();
  showAppAlert({
    type: 'confirm',
    title: 'Simpan Data Perusahaan?',
    text: 'Apakah Anda yakin ingin menyimpan perubahan Data Perusahaan ke sheet DTPerusahaan?',
    summaryHtml:
      '<div><span>Perusahaan</span><strong>' + escapeHtml(payload.namaPerusahaan || '-') + '</strong></div>'
      + '<div><span>Bidang Usaha</span><strong>' + escapeHtml(payload.bidangUsaha || '-') + '</strong></div>'
      + '<div><span>Direktur 1 / 2</span><strong>' + escapeHtml([payload.direktur1, payload.direktur2].filter(Boolean).join(' / ') || '-') + '</strong></div>'
      + '<div><span>Tema Aplikasi</span><strong>' + escapeHtml(payload.temaAplikasi || '-') + '</strong></div>',
    confirmText: 'Ya, Yakin Simpan',
    cancelText: 'Batal',
    onConfirm: function () {
      executeSavePerusahaanData(payload);
    }
  });
}

function executeSavePerusahaanData(payload) {
  const btn = document.getElementById('savePerusahaanBtn');
  if (btn) btn.disabled = true;
  showAppAlert({
    type: 'loading',
    title: 'Menyimpan Data Perusahaan...',
    text: 'Mohon tunggu sebentar, sedang memperbarui sheet DTPerusahaan.'
  });

  const onSuccess = function (res) {
    if (btn) btn.disabled = false;
    if (!res || res.error) {
      const msg = (res && res.error) ? res.error : 'Gagal menyimpan Data Perusahaan.';
      setPerusahaanFeedback(msg, 'err');
      appAlertLocked = false;
      showAppAlert({ type: 'error', title: 'Gagal Menyimpan', text: msg });
      return;
    }
    perusahaanLoaded = true;
    perusahaanData = res.data || payload;
    populatePerusahaanForm(perusahaanData);
    renderLaporanGajiKopSurat();
    renderLaporanGajiBulananTable();
    const badge = document.getElementById('settingPerusahaanBadge');
    if (badge) {
      badge.className = 'kh-drive-pill ready';
      badge.textContent = 'Sheet: ' + (res.sheetName || 'DTPerusahaan') + ' • Tersimpan';
    }
    setPerusahaanFeedback(res.message || 'Data Perusahaan berhasil disimpan.', 'ok');
    appAlertLocked = false;
    showAppAlert({
      type: 'success',
      title: 'Data Berhasil Diubah!',
      text: res.message || 'Data Perusahaan berhasil disimpan ke sheet DTPerusahaan.'
    });
  };

  const onFailure = function (err) {
    if (btn) btn.disabled = false;
    const msg = (err && err.message) ? err.message : String(err);
    setPerusahaanFeedback(msg, 'err');
    appAlertLocked = false;
    showAppAlert({ type: 'error', title: 'Gagal Menyimpan', text: msg });
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .savePerusahaanData(payload);
    return;
  }

  postKaryawanApi({ action: 'savePerusahaan', data: payload })
    .then(onSuccess)
    .catch(onFailure);
}

function loadDriveGajiHarianConfig(forceReload) {
  if (!driveGajiConfigLoaded) {
    const cached = loadDriveConfigLocalCache();
    if (cached) {
      driveGajiHarianConfig = Object.assign({ defaultFolderInput: '', byPeriod: {} }, cached);
    }
    renderKoreksiDriveStatus();
  }
  if (!forceReload && driveGajiConfigLoaded) return;
  driveGajiConfigLoading = true;

  const onSuccess = function (cfg) {
    driveGajiConfigLoading = false;
    driveGajiConfigLoaded = true;
    if (cfg && !cfg.error && typeof cfg === 'object') {
      driveGajiHarianConfig = Object.assign({ defaultFolderInput: '', byPeriod: {} }, cfg);
      saveDriveConfigLocalCache(driveGajiHarianConfig);
    }
    renderKoreksiDriveStatus();
    if (activePageId === 'laporan-harian') {
      loadAndRenderLaporanGajiHarian(false);
    }
  };

  const onFailure = function () {
    driveGajiConfigLoading = false;
    driveGajiConfigLoaded = true;
    renderKoreksiDriveStatus();
    if (activePageId === 'laporan-harian') {
      renderLaporanGajiHarianTable();
    }
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .getGajiHarianDriveConfig();
    return;
  }

  const paramsObj = { api: 'driveGajiHarianConfig', _t: String(Date.now()) };
  const params = new URLSearchParams(paramsObj);
  const separator = API_URL.indexOf('?') === -1 ? '?' : '&';
  fetch(API_URL + separator + params.toString(), { method: 'GET', redirect: 'follow' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .catch(function () {
      return fetchJsonp(API_URL, paramsObj);
    })
    .then(onSuccess)
    .catch(onFailure);
}

function buildInitialHarianSalaryRowsForDrive() {
  if (!karyawanData || !Array.isArray(karyawanData.rows)) return [];
  const harianList = karyawanData.rows.filter(r => String(r.status || '').toLowerCase().indexOf('harian') !== -1);
  return harianList.map(emp => {
    const matchedIdx = (currentData && Array.isArray(currentData.rows))
      ? findAttendanceRowIdxForEmployee(emp, currentData.rows)
      : -1;
    const attRow = matchedIdx !== -1 ? currentData.rows[matchedIdx] : null;
    const stats = computeEmployeeAttendanceStats(attRow, currentData);
    const salaryRow = findGajiMasterByNik(emp);
    const gajiPokok = salaryRow ? (Number(salaryRow.gajiPokok) || 0) : 0;
    const lemburPerJam = salaryRow ? (Number(salaryRow.lemburPerJam) || 0) : 0;
    const hari = stats.hariKerjaBayar;
    const lembur = stats.totalLemburJam;
    const totalGaji = Math.round((hari * gajiPokok) + (lembur * lemburPerJam));
    return {
      nik: emp.nik || '',
      nama: emp.nama || '',
      hari: hari,
      lembur: lembur,
      gajiPokok: gajiPokok,
      lemburPerJam: lemburPerJam,
      potongan: 0,
      pemasukan: 0,
      totalGaji: totalGaji
    };
  });
}

function createKoreksiDriveSpreadsheet() {
  if (!karyawanData || !Array.isArray(karyawanData.rows)) {
    setDriveFeedback('error', 'Data karyawan harian belum selesai dimuat. Tunggu sebentar lalu coba lagi.');
    return;
  }
  if (!currentData || !Array.isArray(currentData.rows)) {
    setDriveFeedback('error', 'Data absensi mingguan belum selesai dimuat. Tunggu sebentar lalu coba lagi.');
    return;
  }
  if (!gajiHarianMasterData) {
    setDriveFeedback('info', 'Memuat tarif GJKaryHarian terlebih dahulu...');
    loadGajiHarianMaster(true, function (master) {
      if (!master) {
        setDriveFeedback('error', 'Gagal memuat tarif GJKaryHarian. Pastikan Code.gs sudah di-deploy dan akses spreadsheet tersedia.');
        return;
      }
      createKoreksiDriveSpreadsheet();
    });
    return;
  }

  const folderInput = (document.getElementById('khDriveFolderInput') && document.getElementById('khDriveFolderInput').value || '').trim();
  const period = getActivePeriodInfo();
  const initialRows = buildInitialHarianSalaryRowsForDrive();

  if (initialRows.length === 0) {
    setDriveFeedback('error', 'Tidak ada data karyawan harian yang dapat disimpan.');
    return;
  }

  const btn = document.getElementById('khCreateDriveBtn');
  if (btn) btn.disabled = true;
  setDriveFeedback('info', 'Membuat folder & spreadsheet "' + getTodaySheetTitlePreview() + '" di Google Drive serta mengisi ' + initialRows.length + ' data asli karyawan harian...');

  const payload = {
    folderInput: folderInput,
    bulan: period.bulan,
    tahun: period.tahun,
    minggu: period.minggu,
    rows: initialRows
  };

  const onSuccess = function (res) {
    if (btn) btn.disabled = false;
    if (!res || res.error) {
      setDriveFeedback('error', (res && res.error) || 'Gagal membuat spreadsheet di Google Drive.');
      return;
    }
    if (res.config) {
      driveGajiHarianConfig = Object.assign({ defaultFolderInput: folderInput, byPeriod: {} }, res.config);
      saveDriveConfigLocalCache(driveGajiHarianConfig);
    }
    renderKoreksiDriveStatus();
    setDriveFeedback('success', res.message || 'Spreadsheet Gaji Harian berhasil dibuat dan diisi data asli.');
  };

  const onFailure = function (err) {
    if (btn) btn.disabled = false;
    setDriveFeedback('error', 'Gagal membuat spreadsheet Drive: ' + (err && err.message ? err.message : err));
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .createGajiHarianDriveSpreadsheet(payload);
    return;
  }

  postKaryawanApi({ action: 'createGajiHarianDriveSheet', data: payload })
    .then(onSuccess)
    .catch(onFailure);
}

/* ==================== MODUL LAPORAN GAJI HARIAN (CETAK RESMI) ==================== */
function formatPlainRupiah(amount) {
  const n = Math.round(Number(amount) || 0);
  if (n === 0) return '';
  const sign = n < 0 ? '-' : '';
  return sign + Math.abs(n).toLocaleString('id-ID');
}

function formatLaporanPerDateText() {
  const monthMap = {
    jan: 'Januari', feb: 'Februari', mar: 'Maret', apr: 'April',
    mei: 'Mei', may: 'Mei', jun: 'Juni', jul: 'Juli',
    agu: 'Agustus', aug: 'Agustus', agt: 'Agustus', sep: 'September',
    okt: 'Oktober', oct: 'Oktober', nov: 'November', des: 'Desember', dec: 'Desember'
  };
  const sub = String((currentData && currentData.subtitle) || '');
  const mFullRange = sub.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})\s*-\s*(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (mFullRange) {
    const d1 = String(mFullRange[1]).padStart(2, '0');
    const mon1 = (monthMap[mFullRange[2].slice(0, 3).toLowerCase()] || mFullRange[2]).toUpperCase();
    const y1 = mFullRange[3];
    const d2 = String(mFullRange[4]).padStart(2, '0');
    const mon2 = (monthMap[mFullRange[5].slice(0, 3).toLowerCase()] || mFullRange[5]).toUpperCase();
    const y2 = mFullRange[6];
    return 'LAPORAN GAJI KARYAWAN PERIODE ' + d1 + ' ' + mon1 + ' ' + y1 + ' - ' + d2 + ' ' + mon2 + ' ' + y2;
  }
  const mRange = sub.match(/-\s*(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (mRange) {
    const dd = String(mRange[1]).padStart(2, '0');
    const monKey = mRange[2].slice(0, 3).toLowerCase();
    const monFull = (monthMap[monKey] || mRange[2]).toUpperCase();
    return 'LAPORAN GAJI KARYAWAN PERIODE ' + dd + ' ' + monFull + ' ' + mRange[3];
  }
  const p = getActivePeriodInfo();
  if (p.bulan && p.tahun) {
    return 'LAPORAN GAJI KARYAWAN PERIODE ' + String(p.bulan).toUpperCase() + ' ' + p.tahun + (p.minggu ? (' (' + String(p.minggu).toUpperCase() + ')') : '');
  }
  const now = new Date();
  return 'LAPORAN GAJI KARYAWAN PERIODE ' + String(now.getDate()).padStart(2, '0') + ' ' + BULAN_INDO[now.getMonth()].toUpperCase() + ' ' + now.getFullYear();
}

function buildComputedLaporanHarianRows() {
  if (!karyawanData || !Array.isArray(karyawanData.rows)) return [];
  const harianList = karyawanData.rows.filter(r => String(r.status || '').toLowerCase().indexOf('harian') !== -1);
  return harianList.map(emp => {
    const matchedIdx = (currentData && Array.isArray(currentData.rows))
      ? findAttendanceRowIdxForEmployee(emp, currentData.rows)
      : -1;
    const attRow = matchedIdx !== -1 ? currentData.rows[matchedIdx] : null;
    const stats = computeEmployeeAttendanceStats(attRow, currentData);
    const salaryRow = findGajiMasterByNik(emp);
    const savedKor = getSavedKoreksiGajiForEmployee(emp);
    const khKey = buildKoreksiKey(emp.nik, getActivePeriodInfo());
    const khAtt = resolveKoreksiAttendanceValues('harian', khKey, savedKor, stats);

    const basic = salaryRow ? Math.round(Number(salaryRow.gajiPokok) || 0) : 0;
    const lemburPerJam = salaryRow ? Math.round(Number(salaryRow.lemburPerJam) || Math.round(basic / 7)) : 0;
    const hari = savedKor ? (Number(savedKor.hariKoreksi) || 0) : stats.hariKerjaBayar;
    const lembur = savedKor ? (Number(savedKor.lemburKoreksi) || 0) : stats.totalLemburJam;
    const pemasukan = savedKor ? ((Number(savedKor.masukFee) || 0) + (Number(savedKor.masukBonus) || 0) + (Number(savedKor.masukLainnya) || 0)) : 0;
    const potongan = savedKor ? ((Number(savedKor.potBonPinjam) || 0) + (Number(savedKor.potDenda) || 0) + (Number(savedKor.potSumbangan) || 0) + (Number(savedKor.potLainnya) || 0)) : 0;
    const totalGaji = Math.round((hari * basic) + (lembur * lemburPerJam) + pemasukan - potongan);

    const rawNoKtp = String(emp.noKtp || '').trim();
    const displayNoKtp = rawNoKtp === '-' ? '' : rawNoKtp;
    return {
      idNik: String(emp.nik || '').trim(),
      nik: emp.nik || '',
      noKtp: displayNoKtp,
      nama: emp.nama || '',
      hari: hari,
      lembur: lembur,
      izin: khAtt.izinInit,
      sakit: khAtt.sakitInit,
      alpa: khAtt.alpaInit,
      terlambat: khAtt.terlambatInit,
      basic: basic,
      lemburPerJam: lemburPerJam,
      pemasukan: pemasukan,
      potongan: potongan,
      totalGaji: totalGaji
    };
  });
}

function loadAndRenderLaporanGajiHarian(forceReloadDrive) {
  renderLaporanGajiHarianTable();
  const rec = getActiveDriveGajiRecord();
  if (!rec || !rec.spreadsheetId) return;

  const cacheKey = rec.spreadsheetId + '|' + (rec.sheetName || '');
  if (!forceReloadDrive && laporanDriveReportCache[cacheKey]) {
    renderLaporanGajiHarianTable();
    return;
  }
  if (laporanDriveReportLoadingKey === cacheKey) return;
  laporanDriveReportLoadingKey = cacheKey;

  const onSuccess = function (res) {
    laporanDriveReportLoadingKey = '';
    if (res && !res.error && Array.isArray(res.rows)) {
      laporanDriveReportCache[cacheKey] = res;
    }
    renderLaporanGajiHarianTable();
  };
  const onFailure = function () {
    laporanDriveReportLoadingKey = '';
    renderLaporanGajiHarianTable();
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .getDriveGajiHarianReport(rec.spreadsheetId, rec.sheetName || '');
    return;
  }

  const paramsObj = { api: 'driveGajiReport', ssId: rec.spreadsheetId, sheetName: rec.sheetName || '', _t: String(Date.now()) };
  const params = new URLSearchParams(paramsObj);
  const separator = API_URL.indexOf('?') === -1 ? '?' : '&';
  fetch(API_URL + separator + params.toString(), { method: 'GET', redirect: 'follow' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .catch(function () {
      return fetchJsonp(API_URL, paramsObj);
    })
    .then(onSuccess)
    .catch(onFailure);
}

function renderLaporanGajiKopSuratFallback(targetId) {
  const wrap = document.getElementById(targetId || 'lghKopSuratWrap');
  if (!wrap) return;
  const d = perusahaanData && typeof perusahaanData === 'object' ? perusahaanData : {};
  const nama = String(d.namaPerusahaan || '').trim();
  const bidang = String(d.bidangUsaha || '').trim();
  const alamat = String(d.alamat1 || d.kantorPusat || '').trim();
  const slogan = String(d.sloganUsaha || '').trim();
  const logoUrl = d.logo ? normalizePhotoUrl(d.logo) : '';

  if (!nama && !bidang && !alamat && !logoUrl) {
    wrap.innerHTML = '';
    wrap.style.display = 'none';
    return;
  }

  wrap.innerHTML =
    '<div class="lgh-kop-fallback">'
    + (logoUrl ? ('<img class="lgh-kop-fallback-logo" src="' + escapeHtml(logoUrl) + '" alt="Logo" referrerpolicy="no-referrer" onerror="this.style.display=\'none\'" />') : '')
    + '<div class="lgh-kop-fallback-text">'
    + (nama ? ('<h2>' + escapeHtml(nama) + '</h2>') : '')
    + (bidang ? ('<div class="kop-bidang">' + escapeHtml(bidang) + '</div>') : '')
    + (alamat ? ('<div class="kop-alamat">' + escapeHtml(alamat) + '</div>') : '')
    + (slogan ? ('<div class="kop-alamat" style="font-style:italic;">' + escapeHtml(slogan) + '</div>') : '')
    + '</div>'
    + '</div>';
  wrap.style.display = 'block';
}

function renderLaporanGajiKopSuratToElement(targetId) {
  const wrap = document.getElementById(targetId);
  if (!wrap) return;
  const d = perusahaanData && typeof perusahaanData === 'object' ? perusahaanData : null;
  if (!d) {
    wrap.innerHTML = '';
    wrap.style.display = 'none';
    return;
  }
  const kopRaw = String(d.kopSurat || '').trim();
  const kopUrl = kopRaw ? normalizePhotoUrl(kopRaw) : '';
  if (kopUrl) {
    wrap.innerHTML =
      '<img class="lgh-kop-img" src="' + escapeHtml(kopUrl) + '" alt="Kop Surat" referrerpolicy="no-referrer" onerror="renderLaporanGajiKopSuratFallback(\'' + targetId + '\')" />';
    wrap.style.display = 'block';
  } else {
    renderLaporanGajiKopSuratFallback(targetId);
  }
}

const STEMPEL_DEFAULT_STATE = { x: 0, y: 0, rot: 0, size: 88 };
let interactiveStempelEventsBound = false;

function getStempelStorageKey(scopeKey) {
  return 'hris_stempel_transform_' + (scopeKey || 'lgb') + '_v1';
}

function loadStempelTransformState(scopeKey) {
  try {
    const raw = localStorage.getItem(getStempelStorageKey(scopeKey));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          x: Number.isFinite(Number(parsed.x)) ? Number(parsed.x) : 0,
          y: Number.isFinite(Number(parsed.y)) ? Number(parsed.y) : 0,
          rot: Number.isFinite(Number(parsed.rot)) ? Number(parsed.rot) : 0,
          size: Number.isFinite(Number(parsed.size)) ? Math.max(44, Math.min(200, Number(parsed.size))) : STEMPEL_DEFAULT_STATE.size
        };
      }
    }
  } catch (e) { }
  return Object.assign({}, STEMPEL_DEFAULT_STATE);
}

function saveStempelTransformState(scopeKey, state) {
  try {
    localStorage.setItem(getStempelStorageKey(scopeKey), JSON.stringify({
      x: Math.round(Number(state.x) || 0),
      y: Math.round(Number(state.y) || 0),
      rot: Math.round(Number(state.rot) || 0),
      size: Math.round(Math.max(44, Math.min(200, Number(state.size) || STEMPEL_DEFAULT_STATE.size)))
    }));
  } catch (e) { }
}

function applyStempelTransformToEl(el, state) {
  if (!el || !state) return;
  const x = Math.round(Number(state.x) || 0);
  const y = Math.round(Number(state.y) || 0);
  const rot = Math.round(Number(state.rot) || 0);
  const size = Math.round(Math.max(44, Math.min(200, Number(state.size) || STEMPEL_DEFAULT_STATE.size)));
  el.style.setProperty('--stempel-x', x + 'px');
  el.style.setProperty('--stempel-y', y + 'px');
  el.style.setProperty('--stempel-rot', rot + 'deg');
  el.style.setProperty('--stempel-size', size + 'px');
  el.dataset.stempelX = String(x);
  el.dataset.stempelY = String(y);
  el.dataset.stempelRot = String(rot);
  el.dataset.stempelSize = String(size);
  const badge = el.querySelector('.lgh-stempel-badge');
  if (badge) {
    badge.textContent = rot + '\u00B0';
  }
}

function readStempelStateFromEl(el) {
  if (!el) return Object.assign({}, STEMPEL_DEFAULT_STATE);
  return {
    x: Number(el.dataset.stempelX) || 0,
    y: Number(el.dataset.stempelY) || 0,
    rot: Number(el.dataset.stempelRot) || 0,
    size: Number(el.dataset.stempelSize) || STEMPEL_DEFAULT_STATE.size
  };
}

function deselectAllInteractiveStempels(exceptEl) {
  document.querySelectorAll('.lgh-sign-stempel-wrap.is-selected').forEach(function (node) {
    if (node !== exceptEl) node.classList.remove('is-selected');
  });
}

function ensureInteractiveStempelEvents() {
  if (interactiveStempelEventsBound) return;
  interactiveStempelEventsBound = true;

  document.addEventListener('pointerdown', function (e) {
    const stempelWrap = e.target && e.target.closest ? e.target.closest('.lgh-sign-stempel-wrap') : null;
    if (!stempelWrap) {
      deselectAllInteractiveStempels(null);
      return;
    }

    deselectAllInteractiveStempels(stempelWrap);
    stempelWrap.classList.add('is-selected');

    const scopeKey = stempelWrap.dataset.stempelScope || 'lgb';
    const resetBtn = e.target.closest('.lgh-stempel-reset');
    if (resetBtn) {
      e.preventDefault();
      e.stopPropagation();
      const defState = Object.assign({}, STEMPEL_DEFAULT_STATE);
      applyStempelTransformToEl(stempelWrap, defState);
      saveStempelTransformState(scopeKey, defState);
      return;
    }

    const rotateBtn = e.target.closest('.lgh-stempel-rotate');
    const resizeBtn = e.target.closest('.lgh-stempel-resize');
    const mode = rotateBtn ? 'rotate' : (resizeBtn ? 'resize' : 'move');

    e.preventDefault();
    e.stopPropagation();

    const startState = readStempelStateFromEl(stempelWrap);
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const rect = stempelWrap.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const startAngle = Math.atan2(startClientY - centerY, startClientX - centerX) * (180 / Math.PI);
    const startDist = Math.max(14, Math.hypot(startClientX - centerX, startClientY - centerY));
    const badge = stempelWrap.querySelector('.lgh-stempel-badge');
    let didDrag = false;
    let currentState = Object.assign({}, startState);

    if (mode === 'move') stempelWrap.classList.add('is-dragging');
    if (mode === 'rotate') stempelWrap.classList.add('is-rotating');
    if (mode === 'resize') stempelWrap.classList.add('is-resizing');

    const captureTarget = e.target;
    if (captureTarget && typeof captureTarget.setPointerCapture === 'function') {
      try { captureTarget.setPointerCapture(e.pointerId); } catch (err) { }
    }

    const onPointerMove = function (ev) {
      const dx = ev.clientX - startClientX;
      const dy = ev.clientY - startClientY;
      if (!didDrag && Math.hypot(dx, dy) > 3) {
        didDrag = true;
      }

      if (mode === 'move') {
        currentState = {
          x: Math.round(startState.x + dx),
          y: Math.round(startState.y + dy),
          rot: startState.rot,
          size: startState.size
        };
        applyStempelTransformToEl(stempelWrap, currentState);
      } else if (mode === 'rotate') {
        const curAngle = Math.atan2(ev.clientY - centerY, ev.clientX - centerX) * (180 / Math.PI);
        let nextRot = startState.rot + (curAngle - startAngle);
        if (ev.shiftKey) {
          nextRot = Math.round(nextRot / 15) * 15;
        } else {
          nextRot = Math.round(nextRot);
        }
        nextRot = ((nextRot % 360) + 360) % 360;
        if (nextRot > 180) nextRot -= 360;
        currentState = {
          x: startState.x,
          y: startState.y,
          rot: nextRot,
          size: startState.size
        };
        applyStempelTransformToEl(stempelWrap, currentState);
        if (badge) badge.textContent = nextRot + '\u00B0';
      } else if (mode === 'resize') {
        const curDist = Math.hypot(ev.clientX - centerX, ev.clientY - centerY);
        const nextSize = Math.round(Math.max(44, Math.min(200, startState.size * (curDist / startDist))));
        const dw = nextSize - startState.size;
        currentState = {
          x: Math.round(startState.x + dw / 2),
          y: startState.y,
          rot: startState.rot,
          size: nextSize
        };
        applyStempelTransformToEl(stempelWrap, currentState);
        if (badge) badge.textContent = nextSize + 'px';
      }
    };

    const onPointerUp = function () {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      stempelWrap.classList.remove('is-dragging', 'is-rotating', 'is-resizing');

      if (mode === 'rotate' && !didDrag) {
        let nextRot = (Math.round(startState.rot / 15) * 15) + 15;
        nextRot = ((nextRot % 360) + 360) % 360;
        if (nextRot > 180) nextRot -= 360;
        currentState = {
          x: startState.x,
          y: startState.y,
          rot: nextRot,
          size: startState.size
        };
        applyStempelTransformToEl(stempelWrap, currentState);
      }

      saveStempelTransformState(scopeKey, currentState);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
  });
}

function buildInteractiveStempelHtml(scopeKey, stempelUrl) {
  if (!stempelUrl) return '';
  ensureInteractiveStempelEvents();
  const st = loadStempelTransformState(scopeKey);
  const styleAttr =
    '--stempel-x:' + st.x + 'px;'
    + '--stempel-y:' + st.y + 'px;'
    + '--stempel-rot:' + st.rot + 'deg;'
    + '--stempel-size:' + st.size + 'px;';

  return (
    '<div class="lgh-sign-stempel-wrap"'
    + ' data-stempel-scope="' + escapeHtml(scopeKey || 'lgb') + '"'
    + ' data-stempel-x="' + st.x + '"'
    + ' data-stempel-y="' + st.y + '"'
    + ' data-stempel-rot="' + st.rot + '"'
    + ' data-stempel-size="' + st.size + '"'
    + ' style="' + styleAttr + '"'
    + ' title="Tahan &amp; geser untuk memindahkan stempel. Klik/geser ikon putar di pojok kanan atas untuk memutar.">'
    + '<img class="lgh-sign-stempel-img" src="' + escapeHtml(stempelUrl) + '" alt="Stempel Perusahaan" draggable="false" referrerpolicy="no-referrer" onerror="this.parentElement.style.display=\'none\'" />'
    + '<button type="button" class="lgh-stempel-handle lgh-stempel-rotate" title="Tahan &amp; geser untuk putar bebas, atau klik untuk putar +15\u00B0" aria-label="Putar Stempel">&#x21BB;</button>'
    + '<button type="button" class="lgh-stempel-handle lgh-stempel-resize" title="Tahan &amp; geser untuk ubah ukuran stempel" aria-label="Ubah Ukuran Stempel">&#x2922;</button>'
    + '<button type="button" class="lgh-stempel-handle lgh-stempel-reset" title="Reset posisi, putaran &amp; ukuran stempel" aria-label="Reset Stempel">&#x21BA;</button>'
    + '<span class="lgh-stempel-badge">' + st.rot + '\u00B0</span>'
    + '</div>'
  );
}

function getCompanyStempelUrl() {
  const d = perusahaanData && typeof perusahaanData === 'object' ? perusahaanData : null;
  const fromData = d ? String(d.stempel || '').trim() : '';
  const inp = document.getElementById('perusahaanStempel');
  const fromInput = inp ? String(inp.value || '').trim() : '';
  const raw = fromData || fromInput;
  return raw ? normalizePhotoUrl(raw) : '';
}

function renderLaporanGajiKopSurat() {
  renderLaporanGajiKopSuratToElement('lghKopSuratWrap');
  renderLaporanGajiKopSuratToElement('lgbKopSuratWrap');
  initLaporanSigners();
  if (typeof renderLaporanBulananSignatures === 'function') {
    renderLaporanBulananSignatures();
  }
}

const LGH_SIGNERS_STORAGE_KEY = 'hris_lgh_signers_v1';
let lghSignersInitialized = false;

function initLaporanSigners() {
  const inpMengetahui = document.getElementById('lghInputMengetahui');
  const inpMenyetujui = document.getElementById('lghInputMenyetujui');
  const inpDirKeuangan = document.getElementById('lghInputDirKeuangan');
  const datalist = document.getElementById('lghSignerSuggestions');

  const d = perusahaanData && typeof perusahaanData === 'object' ? perusahaanData : {};
  const dir1 = String(d.direktur1 || '').trim();
  const dir2 = String(d.direktur2 || '').trim();
  const defaultDirKeu = 'Rafiq Algadri';

  if (datalist) {
    const names = [];
    [dir1, dir2, defaultDirKeu].forEach(function (nm) {
      if (nm && names.indexOf(nm) === -1) names.push(nm);
    });
    datalist.innerHTML = names.map(function (nm) {
      return '<option value="' + escapeHtml(nm) + '"></option>';
    }).join('');
  }

  if (!lghSignersInitialized && inpMengetahui && inpMenyetujui && inpDirKeuangan) {
    let saved = null;
    try {
      const raw = localStorage.getItem(LGH_SIGNERS_STORAGE_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch (e) { }

    if (saved && typeof saved === 'object') {
      inpMengetahui.value = String(saved.mengetahui || '');
      inpMenyetujui.value = String(saved.menyetujui || '');
      inpDirKeuangan.value = Object.prototype.hasOwnProperty.call(saved, 'dirKeuangan')
        ? String(saved.dirKeuangan || '')
        : defaultDirKeu;
      lghSignersInitialized = true;
    } else if (dir1 || dir2) {
      inpMengetahui.value = dir2 || '';
      inpMenyetujui.value = dir1 || '';
      inpDirKeuangan.value = defaultDirKeu;
      lghSignersInitialized = true;
    } else {
      inpDirKeuangan.value = defaultDirKeu;
    }
  }

  renderLaporanGajiSignatures();
}

function onLaporanSignerInput() {
  lghSignersInitialized = true;
  const inpMengetahui = document.getElementById('lghInputMengetahui');
  const inpMenyetujui = document.getElementById('lghInputMenyetujui');
  const inpDirKeuangan = document.getElementById('lghInputDirKeuangan');
  const mengetahui = inpMengetahui ? String(inpMengetahui.value || '').trim() : '';
  const menyetujui = inpMenyetujui ? String(inpMenyetujui.value || '').trim() : '';
  const dirKeuangan = inpDirKeuangan ? String(inpDirKeuangan.value || '').trim() : '';
  try {
    localStorage.setItem(LGH_SIGNERS_STORAGE_KEY, JSON.stringify({
      mengetahui: mengetahui,
      menyetujui: menyetujui,
      dirKeuangan: dirKeuangan
    }));
  } catch (e) { }
  renderLaporanGajiSignatures();
}

function renderLaporanGajiSignatures() {
  const wrap = document.getElementById('lghSignWrap');
  if (!wrap) return;
  const inpMengetahui = document.getElementById('lghInputMengetahui');
  const inpMenyetujui = document.getElementById('lghInputMenyetujui');
  const inpDirKeuangan = document.getElementById('lghInputDirKeuangan');
  const mengetahui = inpMengetahui ? String(inpMengetahui.value || '').trim() : '';
  const menyetujui = inpMenyetujui ? String(inpMenyetujui.value || '').trim() : '';
  const dirKeuangan = inpDirKeuangan ? String(inpDirKeuangan.value || '').trim() : '';

  if (!mengetahui && !menyetujui && !dirKeuangan) {
    wrap.innerHTML = '';
    wrap.style.display = 'none';
    return;
  }

  const stempelUrl = getCompanyStempelUrl();
  const stempelHtml = buildInteractiveStempelHtml('lgh', stempelUrl);

  wrap.innerHTML =
    '<div class="lgh-sign-box">'
    + '<div class="lgh-sign-title">Keuangan,</div>'
    + '<div class="lgh-sign-space"></div>'
    + '<div class="lgh-sign-name' + (dirKeuangan ? '' : ' placeholder') + '">' + escapeHtml(dirKeuangan || '( ........................ )') + '</div>'
    + '</div>'
    + '<div class="lgh-sign-box">'
    + '<div class="lgh-sign-title">Mengetahui,</div>'
    + '<div class="lgh-sign-space"></div>'
    + '<div class="lgh-sign-name' + (mengetahui ? '' : ' placeholder') + '">' + escapeHtml(mengetahui || '( ........................ )') + '</div>'
    + '</div>'
    + '<div class="lgh-sign-box lgh-sign-box-approve">'
    + '<div class="lgh-sign-approve-inner">'
    + stempelHtml
    + '<div class="lgh-sign-title">Menyetujui,</div>'
    + '<div class="lgh-sign-space"></div>'
    + '<div class="lgh-sign-name' + (menyetujui ? '' : ' placeholder') + '">' + escapeHtml(menyetujui || '( ........................ )') + '</div>'
    + '</div>'
    + '</div>';
  wrap.style.display = 'grid';
}

let lastRenderedLaporanRows = [];
let lghSavedSpreadsheetKey = '';

function getLghCurrentPeriodKey() {
  const period = getActivePeriodInfo();
  const now = new Date();
  const bulan = period.bulan || (document.getElementById('filterLaporanHarianBulan') && document.getElementById('filterLaporanHarianBulan').value) || BULAN_INDO[now.getMonth()];
  const tahun = period.tahun || (document.getElementById('filterLaporanHarianTahun') && document.getElementById('filterLaporanHarianTahun').value) || String(now.getFullYear());
  const minggu = period.minggu || (document.getElementById('filterLaporanHarianMinggu') && document.getElementById('filterLaporanHarianMinggu').value) || '';
  return [String(bulan).trim().toLowerCase(), String(tahun).trim().toLowerCase(), String(minggu).trim().toLowerCase()].join('|');
}

function updateLaporanHarianPrintBtnVisibility() {
  const printBtn = document.getElementById('lghPrintBtn');
  if (!printBtn) return;
  const hasRows = Array.isArray(lastRenderedLaporanRows) && lastRenderedLaporanRows.length > 0;
  const isSaved = Boolean(lghSavedSpreadsheetKey && lghSavedSpreadsheetKey === getLghCurrentPeriodKey() && hasRows);
  printBtn.style.display = isSaved ? '' : 'none';
}

function renderLaporanGajiHarianTable() {
  const tbody = document.getElementById('lghTableBody');
  const tfoot = document.getElementById('lghTableFoot');
  const periodEl = document.getElementById('lghPeriodLabel');
  if (!tbody || !tfoot) return;

  renderLaporanGajiKopSurat();
  initLaporanSigners();
  if (periodEl) periodEl.textContent = formatLaporanPerDateText();

  const rec = getActiveDriveGajiRecord();
  const cacheKey = (rec && rec.spreadsheetId) ? (rec.spreadsheetId + '|' + (rec.sheetName || '')) : '';
  const driveReport = cacheKey ? laporanDriveReportCache[cacheKey] : null;

  let rows = [];
  let sourceLabel = 'Rekap Absen + GJKaryHarian + Koreksi';
  const computedHarianRows = buildComputedLaporanHarianRows();
  if (driveReport && Array.isArray(driveReport.rows) && driveReport.rows.length > 0) {
    const computedByNik = {};
    const computedByNama = {};
    computedHarianRows.forEach(function (cr) {
      const nk = String((cr && cr.nik) || '').trim().toLowerCase();
      const nm = String((cr && cr.nama) || '').trim().toLowerCase().replace(/\s+/g, ' ');
      if (nk) computedByNik[nk] = cr;
      if (nm) computedByNama[nm] = cr;
    });
    rows = driveReport.rows.map(function (dr) {
      const nk = String((dr && dr.nik) || '').trim().toLowerCase();
      const nm = String((dr && dr.nama) || '').trim().toLowerCase().replace(/\s+/g, ' ');
      const matched = (nk && computedByNik[nk]) || (nm && computedByNama[nm]) || null;
      const salMaster = findGajiMasterByNik(matched || dr);
      const hariVal = Number(dr && dr.hari) || 0;
      const lemburVal = Number(dr && dr.lembur) || 0;
      const pemasukanVal = Number(dr && dr.pemasukan) || 0;
      const potonganVal = Number(dr && dr.potongan) || 0;
      const liveBasic = salMaster
        ? Math.round(Number(salMaster.gajiPokok) || 0)
        : (matched ? Math.round(Number(matched.basic) || 0) : Math.round(Number(dr && dr.basic) || 0));
      const liveLemburPerJam = salMaster
        ? Math.round(Number(salMaster.lemburPerJam) || Math.round(liveBasic / 7))
        : (matched ? Math.round(Number(matched.lemburPerJam) || Math.round(liveBasic / 7)) : Math.round(liveBasic / 7));
      const liveTotalGaji = (salMaster || matched)
        ? Math.round((hariVal * liveBasic) + (lemburVal * liveLemburPerJam) + pemasukanVal - potonganVal)
        : Math.round(Number(dr && dr.totalGaji) || 0);

      return Object.assign({}, dr, {
        idNik: matched ? matched.idNik : String((dr && (dr.idNik || dr.nik)) || '').trim(),
        noKtp: matched ? matched.noKtp : String((dr && dr.noKtp) || '').trim(),
        izin: matched ? matched.izin : (Number(dr && dr.izin) || 0),
        sakit: matched ? matched.sakit : (Number(dr && dr.sakit) || 0),
        alpa: matched ? matched.alpa : (Number(dr && dr.alpa) || 0),
        terlambat: matched ? matched.terlambat : (Number(dr && dr.terlambat) || 0),
        basic: liveBasic,
        lemburPerJam: liveLemburPerJam,
        totalGaji: liveTotalGaji
      });
    });
    sourceLabel = 'Sheet Drive: ' + (driveReport.sheetName || (rec && rec.sheetName) || '-');
  } else {
    rows = computedHarianRows;
    if (rec && rec.sheetName) {
      sourceLabel = 'Sinkron Sheet Drive: ' + rec.sheetName;
    }
  }

  const sortMode = (document.getElementById('filterLaporanHarianSort') && document.getElementById('filterLaporanHarianSort').value) || 'default';
  if (sortMode === 'az' || sortMode === 'za') {
    rows.sort(function (a, b) {
      const na = String((a && a.nama) || '').trim();
      const nb = String((b && b.nama) || '').trim();
      const cmp = na.localeCompare(nb, 'id', { sensitivity: 'base' });
      return sortMode === 'za' ? -cmp : cmp;
    });
  }

  if (rows.length === 0) {
    lastRenderedLaporanRows = [];
    tbody.innerHTML = '<tr><td colspan="8" style="text-align:center; padding:28px; color:#64748b;">Memuat data laporan gaji karyawan harian...</td></tr>';
    tfoot.innerHTML = '';
    const cntEl = document.getElementById('laporanHarianCounter');
    const srcEl = document.getElementById('laporanHarianSource');
    const totEl = document.getElementById('laporanHarianTotalFooter');
    if (cntEl) cntEl.textContent = 'Total: 0 karyawan harian';
    if (srcEl) srcEl.textContent = 'Sumber: ' + sourceLabel;
    if (totEl) totEl.textContent = 'Grand Total: Rp 0';
    updateLaporanHarianPrintBtnVisibility();
    return;
  }

  lastRenderedLaporanRows = rows.slice();

  let sumPemasukan = 0;
  let sumPotongan = 0;
  let grandTotal = 0;

  const bodyRowsHtml = rows.map((r, idx) => {
    const hari = Number(r.hari) || 0;
    const lembur = Number(r.lembur) || 0;
    const basic = Number(r.basic) || 0;
    const pemasukan = Number(r.pemasukan) || 0;
    const potongan = Number(r.potongan) || 0;
    const totalGaji = Math.round(Number(r.totalGaji) || 0);

    sumPemasukan += pemasukan;
    sumPotongan += potongan;
    grandTotal += totalGaji;

    return '<tr class="lgh-data-row">'
      + '<td class="c-no">' + (idx + 1) + '</td>'
      + '<td class="c-nama">' + escapeHtml(String(r.nama || '-').toUpperCase()) + '</td>'
      + '<td class="c-center">' + (hari > 0 ? escapeHtml(formatNumIndo(hari)) : '') + '</td>'
      + '<td class="c-center">' + (lembur > 0 ? escapeHtml(formatNumIndo(lembur)) : '') + '</td>'
      + '<td class="c-num">' + (basic > 0 ? escapeHtml(formatPlainRupiah(basic)) : '') + '</td>'
      + '<td class="c-num">' + (pemasukan > 0 ? escapeHtml(formatPlainRupiah(pemasukan)) : '') + '</td>'
      + '<td class="c-num">' + (potongan > 0 ? escapeHtml(formatPlainRupiah(potongan)) : '') + '</td>'
      + '<td class="c-num">' + (totalGaji !== 0 ? escapeHtml(formatPlainRupiah(totalGaji)) : '-') + '</td>'
      + '</tr>';
  }).join('');

  tbody.innerHTML = bodyRowsHtml;

  tfoot.innerHTML = ''
    + '<tr>'
    + '<td></td>'
    + '<td></td>'
    + '<td></td>'
    + '<td></td>'
    + '<td></td>'
    + '<td class="c-num">' + (sumPemasukan > 0 ? escapeHtml(formatPlainRupiah(sumPemasukan)) : '') + '</td>'
    + '<td class="c-num">' + (sumPotongan > 0 ? escapeHtml(formatPlainRupiah(sumPotongan)) : '') + '</td>'
    + '<td class="c-num">' + escapeHtml(formatPlainRupiah(grandTotal) || '0') + '</td>'
    + '</tr>';

  const cntEl = document.getElementById('laporanHarianCounter');
  const srcEl = document.getElementById('laporanHarianSource');
  const totEl = document.getElementById('laporanHarianTotalFooter');
  if (cntEl) cntEl.textContent = 'Total: ' + rows.length + ' karyawan harian';
  if (srcEl) srcEl.textContent = 'Sumber: ' + sourceLabel;
  if (totEl) totEl.textContent = 'Grand Total: ' + formatRupiah(grandTotal);
  updateLaporanHarianPrintBtnVisibility();
}

function onLaporanHarianPeriodFilterChange() {
  updateLaporanHarianPrintBtnVisibility();
  const bulan = document.getElementById('filterLaporanHarianBulan').value;
  const tahun = document.getElementById('filterLaporanHarianTahun').value;
  const minggu = document.getElementById('filterLaporanHarianMinggu').value;
  loadData({ bulan: bulan, tahun: tahun, minggu: minggu });
}

function refreshLaporanHarianData() {
  lghSavedSpreadsheetKey = '';
  updateLaporanHarianPrintBtnVisibility();
  const bulanEl = document.getElementById('filterLaporanHarianBulan');
  const tahunEl = document.getElementById('filterLaporanHarianTahun');
  const mingguEl = document.getElementById('filterLaporanHarianMinggu');
  const filterParams = (bulanEl && bulanEl.value)
    ? { bulan: bulanEl.value, tahun: tahunEl.value, minggu: mingguEl.value }
    : null;
  laporanDriveReportCache = {};
  loadPerusahaanData(true);
  loadKaryawanData(false);
  loadGajiHarianMaster(true);
  loadKoreksiGajiHarian(true);
  loadDriveGajiHarianConfig(true);
  loadData(filterParams);
}

function printLaporanGajiHarian() {
  if (!lghSavedSpreadsheetKey || lghSavedSpreadsheetKey !== getLghCurrentPeriodKey()) {
    showAppAlert({
      type: 'error',
      title: 'Belum Disimpan ke Spreadsheet',
      text: 'Silakan simpan Laporan Gaji Harian ke Spreadsheet terlebih dahulu sebelum mencetak.'
    });
    return;
  }
  let styleEl = document.getElementById('lghPrintPageStyle');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'lghPrintPageStyle';
    styleEl.textContent = '@media print { @page { size: A4 portrait; margin: 10mm 12mm; } }';
    document.head.appendChild(styleEl);
  }
  document.body.classList.add('printing-laporan-harian');
  const cleanup = function () {
    document.body.classList.remove('printing-laporan-harian');
    const s = document.getElementById('lghPrintPageStyle');
    if (s && s.parentNode) s.parentNode.removeChild(s);
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  window.print();
  setTimeout(cleanup, 1500);
}

function saveLaporanGajiToSpreadsheet() {
  if (!Array.isArray(lastRenderedLaporanRows) || lastRenderedLaporanRows.length === 0) {
    showAppAlert({
      type: 'error',
      title: 'Data Laporan Kosong',
      text: 'Belum ada data laporan gaji harian untuk disimpan. Tunggu data selesai dimuat atau klik Refresh.'
    });
    return;
  }

  const period = getActivePeriodInfo();
  const titleText = formatLaporanPerDateText();
  const sortEl = document.getElementById('filterLaporanHarianSort');
  const sortLabel = sortEl && sortEl.options[sortEl.selectedIndex] ? sortEl.options[sortEl.selectedIndex].text : 'Asli (Default)';
  const dirKeuangan = (document.getElementById('lghInputDirKeuangan') && document.getElementById('lghInputDirKeuangan').value.trim()) || '';
  const mengetahui = (document.getElementById('lghInputMengetahui') && document.getElementById('lghInputMengetahui').value.trim()) || '';
  const menyetujui = (document.getElementById('lghInputMenyetujui') && document.getElementById('lghInputMenyetujui').value.trim()) || '';

  const folderInput = (driveGajiHarianConfig && (driveGajiHarianConfig.defaultFolderId || driveGajiHarianConfig.defaultFolderInput))
    || (document.getElementById('khDriveFolderInput') && document.getElementById('khDriveFolderInput').value.trim())
    || '';
  const folderDisplay = (driveGajiHarianConfig && driveGajiHarianConfig.defaultFolderName)
    || (folderInput ? folderInput : 'Folder Default (Gaji Karyawan Harian)');
  const now = new Date();
  const targetBulan = period.bulan || BULAN_INDO[now.getMonth()];
  const targetTahun = period.tahun || String(now.getFullYear());
  const monthlyFilePreview = 'Laporan Gaji Harian Bulan ' + targetBulan + ' ' + targetTahun;
  const sheetNamePreview = getTodayLaporanSheetNamePreview();

  const payload = {
    folderInput: folderInput,
    bulan: targetBulan,
    tahun: targetTahun,
    minggu: period.minggu || '',
    titleText: titleText,
    rows: lastRenderedLaporanRows,
    signers: {
      dirKeuangan: dirKeuangan,
      mengetahui: mengetahui,
      menyetujui: menyetujui
    },
    perusahaan: perusahaanData || {}
  };

  showAppAlert({
    type: 'confirm',
    title: 'Simpan Laporan ke Spreadsheet?',
    text: 'Jika Spreadsheet bulan ini belum ada di Folder Induk, sistem akan membuatnya otomatis. Jika sudah ada, sistem akan menambahkan sheet baru sesuai tanggal hari ini.',
    summaryHtml:
      '<div><span>Folder Induk</span><strong>' + escapeHtml(folderDisplay) + '</strong></div>'
      + '<div><span>File Bulanan</span><strong>' + escapeHtml(monthlyFilePreview) + '</strong></div>'
      + '<div><span>Nama Sheet</span><strong>' + escapeHtml(sheetNamePreview) + '</strong></div>'
      + '<div><span>Jumlah Karyawan</span><strong>' + escapeHtml(String(lastRenderedLaporanRows.length)) + ' orang (' + escapeHtml(sortLabel) + ')</strong></div>',
    confirmText: 'Ya, Simpan ke Drive',
    cancelText: 'Batal',
    onConfirm: function () {
      executeSaveLaporanGajiToSpreadsheet(payload);
    }
  });
}

function executeSaveLaporanGajiToSpreadsheet(payload) {
  const btn = document.getElementById('lghSaveSheetBtn');
  if (btn) btn.disabled = true;
  showAppAlert({
    type: 'loading',
    title: 'Menyimpan ke Google Drive...',
    text: 'Mengecek Spreadsheet bulan ' + (payload.bulan || '') + ' ' + (payload.tahun || '') + ' di Folder Induk dan menyimpan sheet baru...'
  });

  const onSuccess = function (res) {
    if (btn) btn.disabled = false;
    if (!res || res.error) {
      const msg = (res && res.error) ? res.error : 'Gagal menyimpan laporan ke Spreadsheet.';
      appAlertLocked = false;
      showAppAlert({ type: 'error', title: 'Gagal Menyimpan', text: msg });
      return;
    }
    if (res.config && typeof res.config === 'object') {
      driveGajiHarianConfig = Object.assign({ defaultFolderInput: '', byPeriod: {}, laporanByMonth: {} }, res.config);
      saveDriveConfigLocalCache(driveGajiHarianConfig);
      renderKoreksiDriveStatus();
    }
    lghSavedSpreadsheetKey = [
      String(payload.bulan || '').trim().toLowerCase(),
      String(payload.tahun || '').trim().toLowerCase(),
      String(payload.minggu || '').trim().toLowerCase()
    ].join('|');
    updateLaporanHarianPrintBtnVisibility();
    appAlertLocked = false;
    const statusTitle = res.isNewSpreadsheet
      ? 'Spreadsheet Bulanan Baru Dibuat!'
      : (res.isNewSheet ? 'Sheet Baru Berhasil Ditambahkan!' : 'Sheet Laporan Berhasil Diperbarui!');
    const sheetsCount = Array.isArray(res.sheetNames) ? res.sheetNames.length : 1;
    showAppAlert({
      type: 'success',
      title: statusTitle,
      text: res.message || 'Laporan Gaji Harian berhasil disimpan ke Google Drive.',
      summaryHtml:
        '<div><span>Nama File</span><strong>' + escapeHtml(res.fileName || '-') + '</strong></div>'
        + '<div><span>Sheet Disimpan</span><strong>' + escapeHtml(res.sheetName || '-') + ' (' + sheetsCount + ' sheet di file ini)</strong></div>'
        + '<div><span>Folder Induk</span><strong>' + escapeHtml(res.folderName || '-') + '</strong></div>'
        + '<div style="justify-content:center; gap:8px; padding-top:4px;">'
        + (res.spreadsheetUrl ? ('<a class="kh-drive-link" href="' + escapeHtml(res.spreadsheetUrl) + '" target="_blank" rel="noopener">&#x1F4C4; Buka Sheet &#x2197;</a>') : '')
        + (res.folderUrl ? ('<a class="kh-drive-link" href="' + escapeHtml(res.folderUrl) + '" target="_blank" rel="noopener">&#x1F4C1; Buka Folder &#x2197;</a>') : '')
        + '</div>'
    });
  };

  const onFailure = function (err) {
    if (btn) btn.disabled = false;
    const msg = (err && err.message) ? err.message : String(err);
    appAlertLocked = false;
    showAppAlert({ type: 'error', title: 'Gagal Menyimpan', text: msg });
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .saveLaporanGajiHarianSpreadsheet(payload);
    return;
  }

  postKaryawanApi({ action: 'saveLaporanGajiSpreadsheet', data: payload })
    .then(onSuccess)
    .catch(onFailure);
}

/* ==================== GAJI KARYAWAN BULANAN (GJKaryBulanan) ==================== */
let activeGajiBulananViewEmpIdx = null;
let activeGajiBulananEditEmpIdx = null;

function syncGajiBulananPeriodFilters() {
  const bulanSel = document.getElementById('filterGajiBulananBulan');
  const tahunSel = document.getElementById('filterGajiBulananTahun');
  if (!bulanSel || !tahunSel) return;

  if (bulananData && bulananData.filters) {
    populateSelect('filterGajiBulananBulan', bulananData.filters.bulan.options, bulananData.filters.bulan.value);
    populateSelect('filterGajiBulananTahun', bulananData.filters.tahun.options, bulananData.filters.tahun.value);
  } else if (bulanSel.options.length === 0) {
    const now = new Date();
    const curBulan = BULAN_INDO[now.getMonth()];
    const curTahun = String(now.getFullYear());
    populateSelect('filterGajiBulananBulan', BULAN_INDO.slice(), curBulan);
    populateSelect('filterGajiBulananTahun', [String(now.getFullYear() - 1), curTahun, String(now.getFullYear() + 1)], curTahun);
  }
}

function onGajiBulananPeriodFilterChange() {
  const bulan = (document.getElementById('filterGajiBulananBulan') && document.getElementById('filterGajiBulananBulan').value) || '';
  const tahun = (document.getElementById('filterGajiBulananTahun') && document.getElementById('filterGajiBulananTahun').value) || '';
  loadBulananData({ bulan: bulan, tahun: tahun });
}

function refreshGajiBulananData() {
  const bulanEl = document.getElementById('filterGajiBulananBulan');
  const tahunEl = document.getElementById('filterGajiBulananTahun');
  const filterParams = (bulanEl && bulanEl.value)
    ? { bulan: bulanEl.value, tahun: tahunEl.value }
    : null;
  loadKaryawanData(false);
  loadGajiBulananMaster(true);
  loadBulananData(filterParams);
}

function renderGajiBulananGrid() {
  const grid = document.getElementById('gajiBulananGrid');
  if (!grid) return;

  if (!karyawanData || !Array.isArray(karyawanData.rows)) {
    grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:36px; color:#64748b;">Memuat data karyawan bulanan...</div>';
    return;
  }

  const bagianFilter = ((document.getElementById('filterGajiBulananBagian') && document.getElementById('filterGajiBulananBagian').value) || '').trim().toLowerCase();
  const keyword = ((document.getElementById('searchGajiBulanan') && document.getElementById('searchGajiBulanan').value) || '').trim().toLowerCase();

  const bulananRows = karyawanData.rows
    .map(function (row, idx) { return { row: row, idx: idx }; })
    .filter(function (item) { return isActiveBulananEmployee(item.row); });

  const filtered = bulananRows.filter(function (item) {
    const r = item.row;
    if (bagianFilter && String(r.bagian || '').toLowerCase() !== bagianFilter) return false;
    if (keyword) {
      const hay = [r.nik, r.nama, r.bagian, r.status, r.noKtp, r.noTelp, r.email, r.alamat].join(' ').toLowerCase();
      if (hay.indexOf(keyword) === -1) return false;
    }
    return true;
  });

  const cntEl = document.getElementById('gajiBulananCounter');
  const brkEl = document.getElementById('gajiBulananBreakdown');
  if (cntEl) cntEl.textContent = 'Menampilkan ' + filtered.length + ' dari ' + bulananRows.length + ' karyawan bulanan';
  if (brkEl) brkEl.textContent = 'Khusus Karyawan Bulanan: ' + bulananRows.length + ' \u2022 Sheet: GJKaryBulanan';

  if (filtered.length === 0) {
    grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:40px; color:#64748b; background:#fff; border:1px solid #e2e8f0; border-radius:12px;">Tidak ada data karyawan bulanan yang sesuai filter.</div>';
    return;
  }

  const canEditGajiBulanan = hasMenuAccess('gaji-bulanan-edit');
  grid.innerHTML = filtered.map(function (item) {
    const r = item.row;
    const statusLabel = r.status || 'BULANAN';
    const statusCls = getStatusPillClass(r.status);
    const subLine = 'NIK: ' + (r.nik || '-') + ' \u2022 ' + (r.bagian || '-');

    const gajiBtnHtml = canEditGajiBulanan
      ? '<button class="emp-btn emp-btn-gaji" onclick="openGajiBulananEditModal(' + item.idx + ')">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 18V6"/></svg>'
      + 'Gaji</button>'
      : '';

    return '<article class="emp-card">'
      + '<div class="emp-card-head" style="cursor:pointer;" title="Klik untuk melihat profil &amp; data gaji bulanan" onclick="openGajiBulananViewModal(' + item.idx + ')">'
      + buildAvatarHtml(r.foto, r.nama)
      + '<div class="emp-head-text">'
      + '<div class="emp-card-name" title="' + escapeHtml(r.nama) + '">' + escapeHtml(r.nama || '-') + '</div>'
      + '<div class="emp-card-sub" title="' + escapeHtml(subLine) + '">' + escapeHtml(subLine) + '</div>'
      + '</div>'
      + '</div>'
      + '<div class="emp-card-info">'
      + '<div class="emp-info-row"><span class="emp-info-label">Status:</span><span class="emp-status-pill ' + statusCls + '">&#x2713; ' + escapeHtml(statusLabel) + '</span></div>'
      + '<div class="emp-info-row"><span class="emp-info-label">No KTP:</span><span class="emp-info-val" title="' + escapeHtml(r.noKtp) + '">' + escapeHtml(r.noKtp || '-') + '</span></div>'
      + '<div class="emp-info-row"><span class="emp-info-label">Telepon:</span><span class="emp-info-val">' + escapeHtml(r.noTelp || '-') + '</span></div>'
      + '<div class="emp-info-row"><span class="emp-info-label">Email:</span><span class="emp-info-val" title="' + escapeHtml(r.email) + '">' + escapeHtml(r.email || '-') + '</span></div>'
      + '</div>'
      + '<div class="emp-card-actions">'
      + '<button class="emp-btn emp-btn-view" onclick="openGajiBulananViewModal(' + item.idx + ')">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>'
      + 'Lihat</button>'
      + gajiBtnHtml
      + '</div>'
      + '</article>';
  }).join('');
}

function openGajiBulananViewModal(karyawanIdx) {
  if (!karyawanData || !karyawanData.rows[karyawanIdx]) return;
  activeGajiBulananViewEmpIdx = karyawanIdx;
  const r = karyawanData.rows[karyawanIdx];

  document.getElementById('gbvModalTitle').textContent = 'PROFIL & DATA GAJI — ' + (r.nama || '-');
  document.getElementById('gbvModalNik').textContent = 'NIK: ' + (r.nik || '-');
  document.getElementById('gbvModalBagian').textContent = r.bagian || '-';
  document.getElementById('gajiBulananViewModal').classList.remove('hidden');

  if (!gajiBulananMasterData && !gajiBulananMasterLoading) {
    document.getElementById('gbvModalBody').innerHTML =
      '<div style="text-align:center; padding:38px 16px; color:#64748b;">'
      + '<div class="spinner" style="margin:0 auto 12px;"></div>'
      + '<div style="font-weight:600; color:#334155;">Memuat data master gaji bulanan dari sheet GJKaryBulanan...</div>'
      + '</div>';
    loadGajiBulananMaster(false, function () {
      renderGajiBulananViewModal();
    });
  } else {
    renderGajiBulananViewModal();
  }
}

function renderGajiBulananViewModal() {
  if (activeGajiBulananViewEmpIdx === null || !karyawanData || !karyawanData.rows[activeGajiBulananViewEmpIdx]) return;
  const r = karyawanData.rows[activeGajiBulananViewEmpIdx];
  const statusCls = getStatusPillClass(r.status);
  const ttl = [r.tempatLahir, r.tglLahir].filter(Boolean).join(', ') || '-';
  const sal = findGajiBulananMasterForEmployee(r);

  let salaryHtml = '';
  if (sal) {
    const gp = Math.round(Number(sal.gajiPokok) || 0);
    const tp = Math.round(Number(sal.tunjProyek) || 0);
    const tt = Math.round(Number(sal.tunjTransport) || 0);
    const tpen = Math.round(Number(sal.tunjPensiun) || 0);
    const um = Math.round(Number(sal.uangMakan) || 0);
    const lmb = Math.round(Number(sal.lembur) || 0);
    const ins = Math.round(Number(sal.insentiveProyek) || 0);
    const gk = gp + tp + tt + tpen + um + ins;

    const kop = Math.round(Number(sal.koperasi) || 0);
    const sumb = Math.round(Number(sal.sumbangan) || 0);
    const btk = Math.round(Number(sal.bpjsTk) || 0);
    const bkes = Math.round(Number(sal.bpjsKes) || 0);
    const bon = Math.round(Number(sal.bonPinjaman) || 0);
    const potL = Math.round(Number(sal.potLain) || 0);
    const totPot = kop + sumb + btk + bkes + bon + potL;
    const gb = gk - totPot;

    salaryHtml = ''
      + '<div class="kb-info-box" style="margin-bottom:10px;">'
      + '  <div class="kb-info-head"><span class="kb-info-title">Data Gaji Master (Kolom C &ndash; J)</span><span class="kb-info-sub-badge">Gaji Kotor: ' + escapeHtml(formatRpDot(gk)) + '</span></div>'
      + '  <div class="kb-info-grid">'
      + '    <div class="kb-info-item"><span class="kb-info-label">Gaji Pokok</span><span class="kb-info-val">' + escapeHtml(formatRpDot(gp)) + '</span></div>'
      + '    <div class="kb-info-item"><span class="kb-info-label">Tunj. Proyek</span><span class="kb-info-val">' + escapeHtml(formatRpDot(tp)) + '</span></div>'
      + '    <div class="kb-info-item"><span class="kb-info-label">Tunj. Transport</span><span class="kb-info-val">' + escapeHtml(formatRpDot(tt)) + '</span></div>'
      + '    <div class="kb-info-item"><span class="kb-info-label">Tunj. Pensiun</span><span class="kb-info-val">' + escapeHtml(formatRpDot(tpen)) + '</span></div>'
      + '    <div class="kb-info-item"><span class="kb-info-label">Uang Makan</span><span class="kb-info-val">' + escapeHtml(formatRpDot(um)) + '</span></div>'
      + '    <div class="kb-info-item"><span class="kb-info-label">Lembur PerJam</span><span class="kb-info-val">' + escapeHtml(formatRpDot(lmb)) + '</span></div>'
      + '    <div class="kb-info-item"><span class="kb-info-label">Insentive Proyek</span><span class="kb-info-val">' + escapeHtml(formatRpDot(ins)) + '</span></div>'
      + '  </div>'
      + '</div>'
      + '<div class="kb-info-box" style="margin-bottom:10px;">'
      + '  <div class="kb-info-head"><span class="kb-info-title" style="color:#991b1b;">Data Potongan (Kolom K &ndash; Q)</span><span class="kb-info-sub-badge" style="background:#fee2e2; color:#b91c1c;">Potongan: ' + escapeHtml(formatRpDot(totPot)) + '</span></div>'
      + '  <div class="kb-info-grid">'
      + '    <div class="kb-info-item"><span class="kb-info-label">Koperasi</span><span class="kb-info-val">' + escapeHtml(formatRpDot(kop)) + '</span></div>'
      + '    <div class="kb-info-item"><span class="kb-info-label">Sumbangan</span><span class="kb-info-val">' + escapeHtml(formatRpDot(sumb)) + '</span></div>'
      + '    <div class="kb-info-item"><span class="kb-info-label">BPJS Tenaga Kerja</span><span class="kb-info-val">' + escapeHtml(formatRpDot(btk)) + '</span></div>'
      + '    <div class="kb-info-item"><span class="kb-info-label">BPJS Kesehatan</span><span class="kb-info-val">' + escapeHtml(formatRpDot(bkes)) + '</span></div>'
      + '    <div class="kb-info-item"><span class="kb-info-label">Bon Pinjam</span><span class="kb-info-val">' + escapeHtml(formatRpDot(bon)) + '</span></div>'
      + '    <div class="kb-info-item"><span class="kb-info-label">Potongan Lainnya</span><span class="kb-info-val">' + escapeHtml(formatRpDot(potL)) + '</span></div>'
      + '  </div>'
      + '</div>'
      + '<div style="display:flex; justify-content:space-between; align-items:center; padding:12px 16px; border-radius:10px; background:#0f172a; color:#f8fafc;">'
      + '  <div><div style="font-size:12px; font-weight:700;">Estimasi Total Gaji Bersih</div><div style="font-size:11px; color:#94a3b8;">Gaji Kotor ' + escapeHtml(formatRpDot(gk)) + ' - Total Potongan ' + escapeHtml(formatRpDot(totPot)) + '</div></div>'
      + '  <div style="font-size:19px; font-weight:800; color:#38bdf8;">' + escapeHtml(formatRpDot(gb)) + '</div>'
      + '</div>';
  } else {
    salaryHtml = '<div style="padding:12px 14px; border-radius:10px; background:#fffbeb; border:1px solid #fde68a; color:#92400e; font-size:12.5px;">'
      + 'Data gaji bulanan untuk NIK <strong>' + escapeHtml(r.nik || '-') + '</strong> belum ditemukan di sheet <strong>GJKaryBulanan</strong>. Klik tombol <strong>Gaji</strong> untuk mengaturnya.'
      + '</div>';
  }

  document.getElementById('gbvModalBody').innerHTML = ''
    + '<div class="emp-detail-hero">'
    + buildAvatarHtml(r.foto, r.nama)
    + '<div>'
    + '<div style="font-size:18px; font-weight:700; color:#0f172a;">' + escapeHtml(r.nama || '-') + '</div>'
    + '<div style="font-size:13px; color:#64748b; margin-top:2px;">NIK: ' + escapeHtml(r.nik || '-') + ' &bull; ' + escapeHtml(r.bagian || '-') + '</div>'
    + '<div style="margin-top:8px;"><span class="emp-status-pill ' + statusCls + '">&#x2713; ' + escapeHtml(r.status || 'BULANAN') + '</span></div>'
    + '</div>'
    + '</div>'
    + '<div>'
    + '<div class="ghv-sec-label"><span>Data Gaji Master Bulanan</span><span style="font-weight:600; color:#64748b; text-transform:none;">Sheet: GJKaryBulanan</span></div>'
    + salaryHtml
    + '</div>'
    + '<div>'
    + '<div class="ghv-sec-label"><span>Biodata Karyawan</span><span style="font-weight:600; color:#64748b; text-transform:none;">Sheet: DataKaryawan</span></div>'
    + '<div class="emp-detail-grid">'
    + '<div class="emp-detail-item"><div class="lbl">No KTP</div><div class="val">' + escapeHtml(r.noKtp || '-') + '</div></div>'
    + '<div class="emp-detail-item"><div class="lbl">No Telepon</div><div class="val">' + escapeHtml(r.noTelp || '-') + '</div></div>'
    + '<div class="emp-detail-item"><div class="lbl">Email</div><div class="val">' + escapeHtml(r.email || '-') + '</div></div>'
    + '<div class="emp-detail-item"><div class="lbl">Tanggal Masuk</div><div class="val">' + escapeHtml(r.tglMasuk || '-') + '</div></div>'
    + '<div class="emp-detail-item full-span"><div class="lbl">Tempat, Tanggal Lahir</div><div class="val">' + escapeHtml(ttl) + '</div></div>'
    + '<div class="emp-detail-item full-span"><div class="lbl">Alamat</div><div class="val">' + escapeHtml(r.alamat || '-') + '</div></div>'
    + '</div>'
    + '</div>';
}

function closeGajiBulananViewModal() {
  const el = document.getElementById('gajiBulananViewModal');
  if (el) el.classList.add('hidden');
  activeGajiBulananViewEmpIdx = null;
}

function setGajiBulananEditMsg(type, text) {
  const el = document.getElementById('gbeStatusMsg');
  if (!el) return;
  if (!text) {
    el.className = 'ghe-msg';
    el.textContent = '';
    return;
  }
  el.className = 'ghe-msg show ' + (type || 'warn');
  el.textContent = text;
}

function updateGajiBulananEditSummary() {
  const gp = parseRpInputDigits(document.getElementById('gbeGajiPokok') && document.getElementById('gbeGajiPokok').value);
  const tp = parseRpInputDigits(document.getElementById('gbeTunjProyek') && document.getElementById('gbeTunjProyek').value);
  const tt = parseRpInputDigits(document.getElementById('gbeTunjTransport') && document.getElementById('gbeTunjTransport').value);
  const tpen = parseRpInputDigits(document.getElementById('gbeTunjPensiun') && document.getElementById('gbeTunjPensiun').value);
  const um = parseRpInputDigits(document.getElementById('gbeUangMakan') && document.getElementById('gbeUangMakan').value);
  const ins = parseRpInputDigits(document.getElementById('gbeInsentiveProyek') && document.getElementById('gbeInsentiveProyek').value);
  const totalGajiKotor = gp + tp + tt + tpen + um + ins;

  const kop = parseRpInputDigits(document.getElementById('gbeKoperasi') && document.getElementById('gbeKoperasi').value);
  const sumb = parseRpInputDigits(document.getElementById('gbeSumbangan') && document.getElementById('gbeSumbangan').value);
  const btk = parseRpInputDigits(document.getElementById('gbeBpjsTk') && document.getElementById('gbeBpjsTk').value);
  const bkes = parseRpInputDigits(document.getElementById('gbeBpjsKes') && document.getElementById('gbeBpjsKes').value);
  const bon = parseRpInputDigits(document.getElementById('gbeBonPinjam') && document.getElementById('gbeBonPinjam').value);
  const potL = parseRpInputDigits(document.getElementById('gbePotLain') && document.getElementById('gbePotLain').value);
  const totalPotongan = kop + sumb + btk + bkes + bon + potL;
  const gajiBersih = totalGajiKotor - totalPotongan;

  const gkEl = document.getElementById('gbeTotalGajiKotor');
  const potEl = document.getElementById('gbeTotalPotongan');
  const subEl = document.getElementById('gbeSummarySub');
  const valEl = document.getElementById('gbeSummaryVal');

  if (gkEl) gkEl.value = formatRpDot(totalGajiKotor);
  if (potEl) potEl.value = formatRpDot(totalPotongan);
  if (subEl) subEl.textContent = 'Gaji Kotor ' + formatRpDot(totalGajiKotor) + ' - Total Potongan ' + formatRpDot(totalPotongan);
  if (valEl) valEl.textContent = (gajiBersih < 0 ? '-' : '') + formatRpDot(Math.abs(gajiBersih));
}

function onGajiBulananFieldInput(inp) {
  if (!inp) return;
  const num = parseRpInputDigits(inp.value);
  inp.value = formatRpDot(num);
  updateGajiBulananEditSummary();
}

function onGajiBulananEnterNav(event, currentInp) {
  const key = event.key;
  if ((event.ctrlKey || event.metaKey) && (key === 'Enter' || key === 's' || key === 'S')) {
    event.preventDefault();
    event.stopPropagation();
    submitGajiBulananEditForm(event);
    return;
  }
  if (key !== 'Enter' && key !== 'ArrowDown' && key !== 'ArrowUp') return;
  event.preventDefault();
  const inputs = Array.from(document.querySelectorAll('#gajiBulananEditForm .gbe-nav-input'));
  const curIdx = inputs.indexOf(currentInp);
  if (curIdx === -1) return;

  const goPrev = key === 'ArrowUp' || (key === 'Enter' && event.shiftKey);
  if (goPrev) {
    if (curIdx > 0) {
      inputs[curIdx - 1].focus();
      inputs[curIdx - 1].select();
      if (typeof inputs[curIdx - 1].scrollIntoView === 'function') {
        inputs[curIdx - 1].scrollIntoView({ block: 'nearest' });
      }
    }
    return;
  }

  if (curIdx < inputs.length - 1) {
    inputs[curIdx + 1].focus();
    inputs[curIdx + 1].select();
    if (typeof inputs[curIdx + 1].scrollIntoView === 'function') {
      inputs[curIdx + 1].scrollIntoView({ block: 'nearest' });
    }
  } else if (key === 'Enter') {
    submitGajiBulananEditForm(event);
  }
}

function openGajiBulananEditModal(karyawanIdx) {
  if (!hasMenuAccess('gaji-bulanan-edit')) return;
  if (!karyawanData || !karyawanData.rows[karyawanIdx]) return;
  activeGajiBulananEditEmpIdx = karyawanIdx;
  const emp = karyawanData.rows[karyawanIdx];

  document.getElementById('gbeModalTitle').textContent = 'Edit Gaji Master \u2014 ' + (emp.nama || '-');
  document.getElementById('gbeNik').value = emp.nik || '-';
  document.getElementById('gbeNama').value = emp.nama || '-';
  document.getElementById('gbeBagian').value = emp.bagian || '-';
  setGajiBulananEditMsg('', '');

  document.getElementById('gajiBulananEditModal').classList.remove('hidden');

  if (!gajiBulananMasterData && !gajiBulananMasterLoading) {
    setGajiBulananEditMsg('warn', 'Memuat data master gaji dari sheet GJKaryBulanan...');
    loadGajiBulananMaster(false, function () {
      renderGajiBulananEditModal();
    });
  } else {
    renderGajiBulananEditModal();
  }
}

function renderGajiBulananEditModal() {
  if (activeGajiBulananEditEmpIdx === null || !karyawanData || !karyawanData.rows[activeGajiBulananEditEmpIdx]) return;
  const emp = karyawanData.rows[activeGajiBulananEditEmpIdx];
  const sal = findGajiBulananMasterForEmployee(emp);

  document.getElementById('gbeRowNumber').value = sal && sal.rowNumber ? String(sal.rowNumber) : '';
  document.getElementById('gbeGajiPokok').value = formatRpDot(sal ? sal.gajiPokok : 0);
  document.getElementById('gbeTunjProyek').value = formatRpDot(sal ? sal.tunjProyek : 0);
  document.getElementById('gbeTunjTransport').value = formatRpDot(sal ? sal.tunjTransport : 0);
  document.getElementById('gbeTunjPensiun').value = formatRpDot(sal ? sal.tunjPensiun : 0);
  document.getElementById('gbeUangMakan').value = formatRpDot(sal ? sal.uangMakan : 0);
  document.getElementById('gbeLembur').value = formatRpDot(sal ? sal.lembur : 0);
  document.getElementById('gbeInsentiveProyek').value = formatRpDot(sal ? sal.insentiveProyek : 0);

  document.getElementById('gbeKoperasi').value = formatRpDot(sal ? sal.koperasi : 0);
  document.getElementById('gbeSumbangan').value = formatRpDot(sal ? sal.sumbangan : 0);
  document.getElementById('gbeBpjsTk').value = formatRpDot(sal ? sal.bpjsTk : 0);
  document.getElementById('gbeBpjsKes').value = formatRpDot(sal ? sal.bpjsKes : 0);
  document.getElementById('gbeBonPinjam').value = formatRpDot(sal ? sal.bonPinjaman : 0);
  document.getElementById('gbePotLain').value = formatRpDot(sal ? sal.potLain : 0);

  updateGajiBulananEditSummary();

  if (gajiBulananMasterError) {
    setGajiBulananEditMsg('err', gajiBulananMasterError);
  } else if (!sal) {
    setGajiBulananEditMsg('warn', 'NIK "' + (emp.nik || '-') + '" belum ada di sheet GJKaryBulanan. Menyimpan form ini akan menambahkan baris baru otomatis.');
  } else {
    setGajiBulananEditMsg('', '');
  }

  setTimeout(function () {
    const gpInp = document.getElementById('gbeGajiPokok');
    if (gpInp) {
      gpInp.focus();
      gpInp.select();
    }
  }, 60);
}

function closeGajiBulananEditModal() {
  const el = document.getElementById('gajiBulananEditModal');
  if (el) el.classList.add('hidden');
  activeGajiBulananEditEmpIdx = null;
  setGajiBulananEditMsg('', '');
}

function submitGajiBulananEditForm(event) {
  if (event && event.preventDefault) event.preventDefault();
  if (activeGajiBulananEditEmpIdx === null || !karyawanData || !karyawanData.rows[activeGajiBulananEditEmpIdx]) return;
  const emp = karyawanData.rows[activeGajiBulananEditEmpIdx];
  const payload = {
    rowNumber: document.getElementById('gbeRowNumber').value || null,
    nik: emp.nik || '',
    nama: emp.nama || '',
    gajiPokok: parseRpInputDigits(document.getElementById('gbeGajiPokok').value),
    tunjProyek: parseRpInputDigits(document.getElementById('gbeTunjProyek').value),
    tunjTransport: parseRpInputDigits(document.getElementById('gbeTunjTransport').value),
    tunjPensiun: parseRpInputDigits(document.getElementById('gbeTunjPensiun').value),
    uangMakan: parseRpInputDigits(document.getElementById('gbeUangMakan').value),
    lembur: parseRpInputDigits(document.getElementById('gbeLembur').value),
    insentiveProyek: parseRpInputDigits(document.getElementById('gbeInsentiveProyek').value),
    koperasi: parseRpInputDigits(document.getElementById('gbeKoperasi').value),
    sumbangan: parseRpInputDigits(document.getElementById('gbeSumbangan').value),
    bpjsTk: parseRpInputDigits(document.getElementById('gbeBpjsTk').value),
    bpjsKes: parseRpInputDigits(document.getElementById('gbeBpjsKes').value),
    bonPinjaman: parseRpInputDigits(document.getElementById('gbeBonPinjam').value),
    potLain: parseRpInputDigits(document.getElementById('gbePotLain').value)
  };

  const saveBtn = document.getElementById('gbeSaveBtn');
  if (saveBtn) saveBtn.disabled = true;
  setGajiBulananEditMsg('warn', 'Menyimpan perubahan gaji master ke sheet GJKaryBulanan...');

  const onSuccess = function (res) {
    if (saveBtn) saveBtn.disabled = false;
    if (!res || res.error) {
      setGajiBulananEditMsg('err', (res && res.error) || 'Gagal menyimpan perubahan gaji bulanan.');
      return;
    }
    if (res.data) {
      gajiBulananMasterData = res.data;
      gajiBulananMasterError = '';
      if (res.data.direksi && Array.isArray(res.data.direksi.rows)) {
        gajiDireksiMasterData = res.data.direksi;
        gajiDireksiMasterError = '';
      }
    }
    renderGajiBulananGrid();
    renderKoreksiBulananGrid();
    renderLaporanGajiBulananTable();
    closeGajiBulananEditModal();
    showAppAlert({
      type: 'success',
      title: 'Gaji Master Bulanan Disimpan!',
      text: res.message || 'Perubahan gaji master bulanan berhasil disimpan ke sheet GJKaryBulanan.'
    });
  };

  const onFailure = function (err) {
    if (saveBtn) saveBtn.disabled = false;
    setGajiBulananEditMsg('err', 'Gagal menyimpan: ' + (err && err.message ? err.message : err));
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .updateGajiBulananMaster(payload);
    return;
  }

  postKaryawanApi({ action: 'updateGajiBulananMaster', data: payload })
    .then(onSuccess)
    .catch(onFailure);
}

/* ==================== KOREKSI GAJI BULANAN (Karyawan Bulanan) ==================== */
function getActiveBulananPeriodInfo() {
  const now = new Date();
  const bEl = document.getElementById('filterKoreksiBulananBulan');
  const tEl = document.getElementById('filterKoreksiBulananTahun');
  const lbBEl = document.getElementById('filterLaporanBulananBulan');
  const lbTEl = document.getElementById('filterLaporanBulananTahun');
  const bulan = (bulananData && bulananData.filters && bulananData.filters.bulan && bulananData.filters.bulan.value)
    || (bEl && bEl.value)
    || (lbBEl && lbBEl.value)
    || BULAN_INDO[now.getMonth()];
  const tahun = (bulananData && bulananData.filters && bulananData.filters.tahun && bulananData.filters.tahun.value)
    || (tEl && tEl.value)
    || (lbTEl && lbTEl.value)
    || String(now.getFullYear());
  return { bulan: bulan, tahun: tahun };
}

function buildKoreksiBulananKey(nik, period) {
  const p = period || getActiveBulananPeriodInfo();
  return [
    String(nik || '').trim().toLowerCase(),
    String(p.bulan || '').trim().toLowerCase(),
    String(p.tahun || '').trim().toLowerCase()
  ].join('|');
}

function getSavedKoreksiGajiBulananForEmployee(emp, explicitPeriod) {
  if (!emp || !emp.nik) return null;
  const key = buildKoreksiBulananKey(emp.nik, explicitPeriod || getActiveBulananPeriodInfo());
  return koreksiGajiBulananMap[key] || null;
}

function findGajiBulananMasterForEmployee(emp) {
  if (!emp || !gajiBulananMasterData) return null;
  const empNik = normalizeTextKey(emp.nik);
  const rawKtp = String(emp.noKtp || '').trim();
  const empKtp = (rawKtp && rawKtp !== '-') ? normalizeTextKey(rawKtp) : '';
  const empNama = normalizeTextKey(emp.nama);
  if (empNik && gajiBulananMasterData.byNik && gajiBulananMasterData.byNik[empNik]) {
    return gajiBulananMasterData.byNik[empNik];
  }
  if (empKtp && gajiBulananMasterData.byNik && gajiBulananMasterData.byNik[empKtp]) {
    return gajiBulananMasterData.byNik[empKtp];
  }
  if (empNama && gajiBulananMasterData.byNama && gajiBulananMasterData.byNama[empNama]) {
    return gajiBulananMasterData.byNama[empNama];
  }
  if (Array.isArray(gajiBulananMasterData.rows)) {
    const hit = gajiBulananMasterData.rows.find(function (r) {
      const rNik = normalizeTextKey(r.nik);
      return (empNik && rNik === empNik)
        || (empKtp && rNik === empKtp)
        || (empNama && normalizeTextKey(r.nama) === empNama);
    });
    if (hit) return hit;
  }
  return null;
}

function syncKoreksiBulananPeriodFilters() {
  const bulanSel = document.getElementById('filterKoreksiBulananBulan');
  const tahunSel = document.getElementById('filterKoreksiBulananTahun');
  if (!bulanSel || !tahunSel) return;

  if (bulananData && bulananData.filters) {
    populateSelect('filterKoreksiBulananBulan', bulananData.filters.bulan.options, bulananData.filters.bulan.value);
    populateSelect('filterKoreksiBulananTahun', bulananData.filters.tahun.options, bulananData.filters.tahun.value);
  } else if (bulanSel.options.length === 0) {
    const now = new Date();
    const curBulan = BULAN_INDO[now.getMonth()];
    const curTahun = String(now.getFullYear());
    populateSelect('filterKoreksiBulananBulan', BULAN_INDO.slice(), curBulan);
    populateSelect('filterKoreksiBulananTahun', [String(now.getFullYear() - 1), curTahun, String(now.getFullYear() + 1)], curTahun);
  }
}

function loadKoreksiGajiBulanan(forceReload, onDone) {
  if (!forceReload && koreksiGajiBulananLoaded) {
    if (typeof onDone === 'function') onDone(koreksiGajiBulananMap);
    return;
  }
  koreksiGajiBulananLoading = true;
  const onSuccess = function (res) {
    koreksiGajiBulananLoading = false;
    if (res && !res.error && res.byKey) {
      koreksiGajiBulananMap = res.byKey;
      koreksiGajiBulananLoaded = true;
    }
    renderKoreksiBulananGrid();
    renderLaporanGajiBulananTable();
    if (activeKoreksiBulananEmpIdx !== null) renderKoreksiGajiBulananModal();
    if (typeof onDone === 'function') onDone(koreksiGajiBulananMap);
  };

  const onFailure = function () {
    koreksiGajiBulananLoading = false;
    if (activeKoreksiBulananEmpIdx !== null) renderKoreksiGajiBulananModal();
    if (typeof onDone === 'function') onDone(null);
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .getKoreksiGajiBulananList();
    return;
  }

  const paramsObj = { api: 'koreksiGajiBulanan', _t: String(Date.now()) };
  const params = new URLSearchParams(paramsObj);
  const separator = API_URL.indexOf('?') === -1 ? '?' : '&';
  fetch(API_URL + separator + params.toString(), { method: 'GET', redirect: 'follow' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .catch(function () {
      return fetchJsonp(API_URL, paramsObj);
    })
    .then(onSuccess)
    .catch(onFailure);
}

function isActiveBulananEmployee(emp) {
  if (!emp) return false;
  const st = String(emp.status || '').toLowerCase();
  if (st.indexOf('bulanan') === -1) return false;
  if (st.indexOf('non') !== -1 || st.indexOf('tidak aktif') !== -1 || st.indexOf('resign') !== -1 || st.indexOf('keluar') !== -1) return false;
  return true;
}

function renderKoreksiBulananGrid() {
  const grid = document.getElementById('koreksiBulananGrid');
  if (!grid) return;

  if (!karyawanData || !Array.isArray(karyawanData.rows)) {
    grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:36px; color:#64748b;">Memuat data karyawan bulanan...</div>';
    return;
  }

  const bagianFilter = ((document.getElementById('filterKoreksiBulananBagian') && document.getElementById('filterKoreksiBulananBagian').value) || '').trim().toLowerCase();
  const keyword = ((document.getElementById('searchKoreksiBulanan') && document.getElementById('searchKoreksiBulanan').value) || '').trim().toLowerCase();

  const bulananRows = karyawanData.rows
    .map(function (row, idx) { return { row: row, idx: idx }; })
    .filter(function (item) {
      return isActiveBulananEmployee(item.row);
    });

  const filtered = bulananRows.filter(function (item) {
    const r = item.row;
    if (bagianFilter && String(r.bagian || '').toLowerCase() !== bagianFilter) return false;
    if (keyword) {
      const hay = [r.nik, r.nama, r.bagian, r.status, r.noKtp, r.noTelp, r.email, r.alamat].join(' ').toLowerCase();
      if (hay.indexOf(keyword) === -1) return false;
    }
    return true;
  });

  const cntEl = document.getElementById('koreksiBulananCounter');
  const brkEl = document.getElementById('koreksiBulananBreakdown');
  if (cntEl) cntEl.textContent = 'Menampilkan ' + filtered.length + ' dari ' + bulananRows.length + ' karyawan bulanan';
  if (brkEl) brkEl.textContent = 'Khusus Karyawan Bulanan: ' + bulananRows.length + ' \u2022 Klik Koreksi Gaji untuk menyesuaikan komponen gaji bulanan';

  if (filtered.length === 0) {
    grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:40px; color:#64748b; background:#fff; border:1px solid #e2e8f0; border-radius:12px;">Tidak ada data karyawan bulanan yang sesuai filter.</div>';
    return;
  }

  grid.innerHTML = filtered.map(function (item) {
    const r = item.row;
    const statusLabel = r.status || 'BULANAN';
    const statusCls = getStatusPillClass(r.status);
    const subLine = 'NIK: ' + (r.nik || '-') + ' \u2022 ' + (r.bagian || '-');
    const savedKor = getSavedKoreksiGajiBulananForEmployee(r);
    const korBadge = savedKor
      ? '<span class="koreksi-pill" title="Jam Lembur: ' + escapeHtml(formatNumIndo(savedKor.jamLemburKoreksi)) + ', Hari Meal: ' + escapeHtml(formatNumIndo(savedKor.hariMealKoreksi)) + ', Gaji Bersih: ' + escapeHtml(formatRupiah(savedKor.gajiBersih)) + '">&#x270E; Terkoreksi</span>'
      : '';

    return '<article class="emp-card">'
      + '<div class="emp-card-head" style="cursor:pointer;" title="Klik untuk koreksi gaji bulanan" onclick="openKoreksiGajiBulananModal(' + item.idx + ')">'
      + buildAvatarHtml(r.foto, r.nama)
      + '<div class="emp-head-text">'
      + '<div class="emp-card-name" title="' + escapeHtml(r.nama) + '">' + escapeHtml(r.nama || '-') + '</div>'
      + '<div class="emp-card-sub" title="' + escapeHtml(subLine) + '">' + escapeHtml(subLine) + '</div>'
      + '</div>'
      + '</div>'
      + '<div class="emp-card-info">'
      + '<div class="emp-info-row"><span class="emp-info-label">Status:</span><span style="display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;"><span class="emp-status-pill ' + statusCls + '">&#x2713; ' + escapeHtml(statusLabel) + '</span>' + korBadge + '</span></div>'
      + '<div class="emp-info-row"><span class="emp-info-label">No KTP:</span><span class="emp-info-val" title="' + escapeHtml(r.noKtp) + '">' + escapeHtml(r.noKtp || '-') + '</span></div>'
      + '<div class="emp-info-row"><span class="emp-info-label">Telepon:</span><span class="emp-info-val">' + escapeHtml(r.noTelp || '-') + '</span></div>'
      + '<div class="emp-info-row"><span class="emp-info-label">Email:</span><span class="emp-info-val" title="' + escapeHtml(r.email) + '">' + escapeHtml(r.email || '-') + '</span></div>'
      + '</div>'
      + '<div class="emp-card-actions">'
      + '<button class="emp-btn emp-btn-gaji" onclick="openKoreksiGajiBulananModal(' + item.idx + ')">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>'
      + 'Koreksi Gaji</button>'
      + '</div>'
      + '</article>';
  }).join('');
}

function openKoreksiGajiBulananModal(karyawanIdx) {
  if (!karyawanData || !karyawanData.rows || !karyawanData.rows[karyawanIdx]) return;
  activeKoreksiBulananEmpIdx = karyawanIdx;
  const emp = karyawanData.rows[karyawanIdx];

  document.getElementById('kbModalTitle').textContent = 'KOREKSI GAJI BULANAN — ' + (emp.nama || '-');
  document.getElementById('kbModalNik').textContent = 'NIK: ' + (emp.nik || '-');
  document.getElementById('kbModalBagian').textContent = emp.bagian || '-';
  const period = getActiveBulananPeriodInfo();
  document.getElementById('kbModalPeriod').textContent = (bulananData && bulananData.subtitle) || ('Periode: ' + period.bulan + ' ' + period.tahun);
  document.getElementById('koreksiGajiBulananModal').classList.remove('hidden');

  let waiting = false;
  if (!bulananData || !Array.isArray(bulananData.rows)) {
    pendingKoreksiBulananEmpIdx = karyawanIdx;
    waiting = true;
    loadBulananData();
  }
  if (!gajiBulananMasterData && !gajiBulananMasterLoading) {
    waiting = true;
    loadGajiBulananMaster(false);
  }
  if (!koreksiGajiBulananLoaded && !koreksiGajiBulananLoading) {
    waiting = true;
    loadKoreksiGajiBulanan(false);
  }

  if (waiting) {
    document.getElementById('kbModalBody').innerHTML =
      '<div style="text-align:center; padding:42px 16px; color:#64748b;">'
      + '<div class="spinner" style="margin:0 auto 12px;"></div>'
      + '<div style="font-weight:600; color:#334155;">Memuat data rekap absensi bulanan (DtAbsen), master GJKaryBulanan &amp; riwayat koreksi...</div>'
      + '</div>';
  } else {
    renderKoreksiGajiBulananModal();
  }
}

function renderKoreksiGajiBulananModal() {
  if (activeKoreksiBulananEmpIdx === null || !karyawanData || !karyawanData.rows[activeKoreksiBulananEmpIdx]) return;
  const emp = karyawanData.rows[activeKoreksiBulananEmpIdx];
  const period = getActiveBulananPeriodInfo();

  document.getElementById('kbModalNik').textContent = 'NIK: ' + (emp.nik || '-');
  document.getElementById('kbModalBagian').textContent = emp.bagian || '-';
  document.getElementById('kbModalPeriod').textContent = (bulananData && bulananData.subtitle) || ('Periode: ' + period.bulan + ' ' + period.tahun);

  if (!bulananData || !Array.isArray(bulananData.rows) || gajiBulananMasterLoading) {
    document.getElementById('kbModalBody').innerHTML =
      '<div style="text-align:center; padding:42px 16px; color:#64748b;">'
      + '<div class="spinner" style="margin:0 auto 12px;"></div>'
      + '<div style="font-weight:600; color:#334155;">Menyiapkan form koreksi gaji bulanan...</div>'
      + '</div>';
    return;
  }

  const matchedIdx = findAttendanceRowIdxForEmployee(emp, bulananData.rows);
  const attRow = matchedIdx !== -1 ? bulananData.rows[matchedIdx] : null;
  const stats = computeEmployeeAttendanceStats(attRow, bulananData);
  const salRow = findGajiBulananMasterForEmployee(emp);
  const savedKor = getSavedKoreksiGajiBulananForEmployee(emp, period);

  const empBagianResolved = String(emp.bagian || (salRow && salRow.bagian) || (attRow && attRow.bagian) || '').trim();
  const isSecurity = isSecurityBagian(empBagianResolved);
  const jamLemburAsli = Math.round((Number(stats.totalLemburJam) || 0) * 100) / 100;
  const hariMealAsli = isSecurity ? 0 : (Number(stats.hadirHari) || 0);

  const gajiPokokAsli = salRow ? Math.round(Number(salRow.gajiPokok) || 0) : 0;
  const tunjProyekAsli = salRow ? Math.round(Number(salRow.tunjProyek) || 0) : 0;
  const tunjTransportAsli = salRow ? Math.round(Number(salRow.tunjTransport) || 0) : 0;
  const tunjPensiunAsli = salRow ? Math.round(Number(salRow.tunjPensiun) || 0) : 0;
  const tarifMealPerHari = TARIF_MEAL_BULANAN_PER_HARI;
  const uangMakanAsli = calcUangMakanBulanan(hariMealAsli);
  const insentiveProyekAsli = salRow ? Math.round(Number(salRow.insentiveProyek) || 0) : 0;
  const lemburAsli = calcLemburBulananNominal(gajiPokokAsli, jamLemburAsli);

  const koperasiAsli = salRow ? Math.round(Number(salRow.koperasi) || 0) : 0;
  const sumbanganAsli = salRow ? Math.round(Number(salRow.sumbangan) || 0) : 0;
  const bpjsTkAsli = salRow ? Math.round(Number(salRow.bpjsTk) || 0) : 0;
  const bpjsKesAsli = salRow ? Math.round(Number(salRow.bpjsKes) || 0) : 0;
  const bonPinjamanAsli = salRow ? Math.round(Number(salRow.bonPinjaman) || 0) : 0;
  const potLainAsli = salRow ? Math.round(Number(salRow.potLain) || 0) : 0;

  const gajiKotorAsli = gajiPokokAsli + tunjProyekAsli + tunjTransportAsli + tunjPensiunAsli + uangMakanAsli + lemburAsli + insentiveProyekAsli;
  const totPotonganAsli = koperasiAsli + sumbanganAsli + bpjsTkAsli + bpjsKesAsli + bonPinjamanAsli + potLainAsli;
  const gajiBersihAsli = gajiKotorAsli - totPotonganAsli;

  const kbKey = buildKoreksiBulananKey(emp.nik, period);
  const kbAtt = resolveKoreksiAttendanceValues('bulanan', kbKey, savedKor, stats);

  const isCustomDateRange = isCustomBulananDateRangeActive();
  const korEditedJamLembur = Boolean(
    savedKor && Math.abs((Number(savedKor.jamLemburKoreksi) || 0) - (Number(savedKor.jamLemburAsli) || 0)) > 0.0001
  );
  const korEditedHariMeal = Boolean(
    savedKor && Math.abs((Number(savedKor.hariMealKoreksi) || 0) - (Number(savedKor.hariMealAsli) || 0)) > 0.0001
  );

  const jamLemburInit = (savedKor && !isCustomDateRange && korEditedJamLembur) ? (Number(savedKor.jamLemburKoreksi) || 0) : jamLemburAsli;
  const hariMealInit = isSecurity ? 0 : ((savedKor && !isCustomDateRange && korEditedHariMeal) ? (Number(savedKor.hariMealKoreksi) || 0) : hariMealAsli);
  const uangMakanInit = calcUangMakanBulanan(hariMealInit);
  const masukFeeInit = savedKor ? Math.round(Number(savedKor.masukFee) || 0) : 0;
  const masukBonusInit = savedKor ? Math.round(Number(savedKor.masukBonus) || 0) : 0;
  const savedMasukLemburVal = savedKor ? Math.round(Number(savedKor.masukLembur !== undefined ? savedKor.masukLembur : savedKor.lembur) || 0) : 0;
  const savedGpAtSave = savedKor ? Math.round(Number(savedKor.gajiPokok) || gajiPokokAsli) : gajiPokokAsli;
  const savedJlAtSave = savedKor ? (Number(korEditedJamLembur ? savedKor.jamLemburKoreksi : savedKor.jamLemburAsli) || 0) : 0;
  const savedLemburFormulaAtSave = savedKor ? calcLemburBulananNominal(savedGpAtSave, savedJlAtSave) : 0;
  const korEditedLemburNominal = Boolean(savedKor && savedMasukLemburVal > 0 && Math.abs(savedMasukLemburVal - savedLemburFormulaAtSave) > 2);
  const masukLemburInit = (!isCustomDateRange && korEditedLemburNominal) ? savedMasukLemburVal : calcLemburBulananNominal(gajiPokokAsli, jamLemburInit);
  const masukLainnyaInit = savedKor ? Math.round(Number(savedKor.masukLainnya) || 0) : 0;

  const koperasiInit = savedKor ? Math.round(Number(savedKor.koperasi) || 0) : koperasiAsli;
  const sumbanganInit = savedKor ? Math.round(Number(savedKor.sumbangan) || 0) : sumbanganAsli;
  const bpjsTkInit = savedKor ? Math.round(Number(savedKor.bpjsTk) || 0) : bpjsTkAsli;
  const bpjsKesInit = savedKor ? Math.round(Number(savedKor.bpjsKes) || 0) : bpjsKesAsli;
  const bonPinjamanInit = savedKor ? Math.round(Number(savedKor.bonPinjaman) || 0) : bonPinjamanAsli;
  const potLainInit = savedKor ? Math.round(Number(savedKor.potLain) || 0) : potLainAsli;

  activeKoreksiBulananCtx = {
    emp: emp,
    period: period,
    key: kbKey,
    isSecurity: isSecurity,
    jamLemburAsli: jamLemburAsli,
    hariMealAsli: hariMealAsli,
    izinAsli: kbAtt.izinAsli,
    sakitAsli: kbAtt.sakitAsli,
    alpaAsli: kbAtt.alpaAsli,
    terlambatAsli: kbAtt.terlambatAsli,
    tarifMealPerHari: tarifMealPerHari,
    gajiPokokAsli: gajiPokokAsli,
    tunjProyekAsli: tunjProyekAsli,
    tunjTransportAsli: tunjTransportAsli,
    tunjPensiunAsli: tunjPensiunAsli,
    uangMakanAsli: uangMakanAsli,
    uangMakanCurrent: uangMakanInit,
    insentiveProyekAsli: insentiveProyekAsli,
    gajiKotorAsli: gajiKotorAsli,
    totPotonganAsli: totPotonganAsli,
    gajiBersihAsli: gajiBersihAsli,
    hasSaved: !!savedKor
  };

  const statusCls = getStatusPillClass(emp.status);
  let noticesHtml = '';
  if (gajiBulananMasterError) {
    noticesHtml += '<div class="gaji-slip-notice warn"><span>&#x26A0;</span><div><strong>Master GJKaryBulanan belum terbaca:</strong> ' + escapeHtml(gajiBulananMasterError) + '</div></div>';
  } else if (!salRow) {
    noticesHtml += '<div class="gaji-slip-notice warn"><span>&#x26A0;</span><div>NIK <strong>' + escapeHtml(emp.nik || '-') + '</strong> belum ditemukan pada data gaji bulanan (nilai awal Rp 0).</div></div>';
  }

  document.getElementById('kbModalBody').innerHTML = ''
    + '<div class="gaji-slip-hero">'
    + '  <div class="gaji-slip-hero-left">'
    + buildAvatarHtml(emp.foto, emp.nama)
    + '    <div>'
    + '      <div style="font-size:17px; font-weight:800; color:#0f172a;">' + escapeHtml(emp.nama || '-') + '</div>'
    + '      <div style="font-size:12.5px; color:#475569; margin-top:2px;">NIK: <strong>' + escapeHtml(emp.nik || '-') + '</strong> &bull; ' + escapeHtml(emp.bagian || '-') + '</div>'
    + '      <div style="margin-top:6px; display:flex; align-items:center; gap:6px; flex-wrap:wrap;">'
    + '        <span class="emp-status-pill ' + statusCls + '">&#x2713; ' + escapeHtml(emp.status || 'Bulanan') + '</span>'
    + (savedKor ? '<span class="koreksi-pill">&#x270E; Terkoreksi' + (savedKor.updatedInfo ? (' &bull; ' + escapeHtml(savedKor.updatedInfo)) : '') + '</span>' : '')
    + '      </div>'
    + '    </div>'
    + '  </div>'
    + '  <div class="gaji-slip-total-box">'
    + '    <div class="gaji-slip-total-label">Gaji Bersih Setelah Koreksi</div>'
    + '    <div id="kbLiveTotalVal" class="gaji-slip-total-val">Rp 0</div>'
    + '    <div id="kbLiveDiffBadge" class="kh-diff-badge zero">Selisih: Rp 0</div>'
    + '  </div>'
    + '</div>'
    + noticesHtml
    + '<div id="kbFormStatusMsg" class="ea-msg"></div>'
    + '<div class="koreksi-wide-layout">'
    + '  <div class="koreksi-col-left">'
    + '    <div class="kh-edit-box">'
    + '      <div class="kh-edit-header">'
    + '        <span class="kh-edit-title">&#x270E; Koreksi Absensi Bulanan</span>'
    + '        <span class="kh-edit-lock-note">Jam Lembur, Hari Meal, Izin, Sakit, Alpa &amp; Terlambat</span>'
    + '      </div>'
    + '      <div class="kh-edit-grid">'
    + '        <div class="kh-input-card">'
    + '          <label for="kbEditJamLembur"><span>Jam Lembur</span><span style="font-size:11px; color:#2563eb;">Dapat Dikoreksi</span></label>'
    + '          <div class="kh-input-row">'
    + '            <input id="kbEditJamLembur" type="number" step="any" min="0" required value="' + escapeHtml(String(jamLemburInit)) + '" oninput="onKoreksiBulananJamLemburInput()" onchange="onKoreksiBulananJamLemburInput()" />'
    + '            <span class="kh-input-unit">Jam</span>'
    + '          </div>'
    + '          <div class="kh-input-meta"><span>Asli: <strong>' + escapeHtml(formatNumIndo(jamLemburAsli)) + ' Jam</strong></span><span>Rumus: <strong>(GP / 26) / 8 &times; Jam</strong></span></div>'
    + '        </div>'
    + '        <div class="kh-input-card">'
    + '          <label for="kbEditHariMeal"><span>Hari Meal</span><span style="font-size:11px; color:' + (isSecurity ? '#64748b' : '#2563eb') + ';">' + (isSecurity ? 'Khusus Security (Kosong)' : 'Dapat Dikoreksi') + '</span></label>'
    + '          <div class="kh-input-row">'
    + '            <input id="kbEditHariMeal" type="number" step="any" min="0" required value="' + escapeHtml(String(hariMealInit)) + '"' + (isSecurity ? ' readonly style="background:#f1f5f9; color:#64748b;"' : '') + ' oninput="onKoreksiBulananHariMealInput()" onchange="onKoreksiBulananHariMealInput()" />'
    + '            <span class="kh-input-unit">Hari</span>'
    + '          </div>'
    + '          <div class="kh-input-meta"><span>' + (isSecurity ? 'Bagian Security: <strong>Tanpa Hari Meal</strong>' : ('Asli: <strong>' + escapeHtml(formatNumIndo(hariMealAsli)) + ' Hari</strong>')) + '</span><span>Rumus: <strong>Hari Meal &times; Rp 27.500</strong></span></div>'
    + '        </div>'
    + buildKoreksiAttendanceInputCardsHtml('kb', stats, kbAtt)
    + '      </div>'
    + '      <div class="kh-edit-readonly-note">&#x1F512; <strong>Data Asli DtAbsen Aman:</strong> Nilai koreksi hanya diterapkan pada Lembar &amp; Spreadsheet Laporan Gaji Bulanan, tidak mengubah data asli di database <strong>DtAbsen</strong>.</div>'
    + '    </div>'
    + '    <div class="kb-info-box">'
    + '      <div class="kb-info-head">'
    + '        <span class="kb-info-title">&#x2139; Keterangan Komponen Gaji</span>'
    + '        <span id="kbInfoSubtotalGaji" class="kb-info-sub-badge">Subtotal Gaji Tetap: Rp 0</span>'
    + '      </div>'
    + '      <div class="kb-info-grid">'
    + '        <div class="kb-info-item"><span class="kb-info-label">Gaji Pokok</span><span class="kb-info-val">' + escapeHtml(formatRupiah(gajiPokokAsli)) + '</span></div>'
    + '        <div class="kb-info-item"><span class="kb-info-label">Tunj. Proyek</span><span class="kb-info-val">' + escapeHtml(formatRupiah(tunjProyekAsli)) + '</span></div>'
    + '        <div class="kb-info-item"><span class="kb-info-label">Tunj. Transport</span><span class="kb-info-val">' + escapeHtml(formatRupiah(tunjTransportAsli)) + '</span></div>'
    + '        <div class="kb-info-item"><span class="kb-info-label">Tunj. Pensiun</span><span class="kb-info-val">' + escapeHtml(formatRupiah(tunjPensiunAsli)) + '</span></div>'
    + '        <div class="kb-info-item"><span class="kb-info-label">Uang Makan</span><span id="kbInfoUangMakan" class="kb-info-val">' + escapeHtml(formatRupiah(uangMakanInit)) + '</span></div>'
    + '        <div class="kb-info-item"><span class="kb-info-label">Insentive Proyek</span><span class="kb-info-val">' + escapeHtml(formatRupiah(insentiveProyekAsli)) + '</span></div>'
    + '      </div>'
    + '    </div>'
    + '  </div>'
    + '  <div class="koreksi-col-right">'
    + '    <div class="kh-adj-grid">'
    + '      <div class="kh-adj-card masuk">'
    + '        <div class="kh-adj-head">'
    + '          <span class="kh-adj-title">&#x2795; Pemasukan</span>'
    + '          <span class="kh-adj-badge">Menambah Gaji (+)</span>'
    + '        </div>'
    + '        <div class="kh-adj-row"><label for="kbMasukFee">1. Fee Pekerjaan</label><div class="kh-rp-wrap"><span class="kh-rp-prefix">Rp</span><input id="kbMasukFee" type="number" step="any" min="0" value="' + escapeHtml(String(masukFeeInit)) + '" oninput="recalcKoreksiGajiBulananPreview()" onchange="recalcKoreksiGajiBulananPreview()" /></div></div>'
    + '        <div class="kh-adj-row"><label for="kbMasukBonus">2. Bonus</label><div class="kh-rp-wrap"><span class="kh-rp-prefix">Rp</span><input id="kbMasukBonus" type="number" step="any" min="0" value="' + escapeHtml(String(masukBonusInit)) + '" oninput="recalcKoreksiGajiBulananPreview()" onchange="recalcKoreksiGajiBulananPreview()" /></div></div>'
    + '        <div class="kh-adj-row"><label for="kbMasukLembur">3. Lembur</label><div class="kh-rp-wrap"><span class="kh-rp-prefix">Rp</span><input id="kbMasukLembur" type="number" step="any" min="0" value="' + escapeHtml(String(masukLemburInit)) + '" oninput="recalcKoreksiGajiBulananPreview()" onchange="recalcKoreksiGajiBulananPreview()" /></div></div>'
    + '        <div class="kh-adj-row"><label for="kbMasukLainnya">4. Lainnya</label><div class="kh-rp-wrap"><span class="kh-rp-prefix">Rp</span><input id="kbMasukLainnya" type="number" step="any" min="0" value="' + escapeHtml(String(masukLainnyaInit)) + '" oninput="recalcKoreksiGajiBulananPreview()" onchange="recalcKoreksiGajiBulananPreview()" /></div></div>'
    + '        <div class="kh-adj-total"><span>Total Pemasukan</span><span id="kbSubTotalPemasukan">+Rp 0</span></div>'
    + '      </div>'
    + '      <div class="kh-adj-card potongan">'
    + '        <div class="kh-adj-head">'
    + '          <span class="kh-adj-title">&#x2796; Komponen Potongan (-)</span>'
    + '          <span class="kh-adj-badge">Mengurangi Gaji (-)</span>'
    + '        </div>'
    + '        <div class="kh-adj-row"><label for="kbKoperasi">Koperasi</label><div class="kh-rp-wrap"><span class="kh-rp-prefix">Rp</span><input id="kbKoperasi" type="number" step="any" min="0" value="' + escapeHtml(String(koperasiInit)) + '" oninput="recalcKoreksiGajiBulananPreview()" onchange="recalcKoreksiGajiBulananPreview()" /></div></div>'
    + '        <div class="kh-adj-row"><label for="kbSumbangan">Sumbangan</label><div class="kh-rp-wrap"><span class="kh-rp-prefix">Rp</span><input id="kbSumbangan" type="number" step="any" min="0" value="' + escapeHtml(String(sumbanganInit)) + '" oninput="recalcKoreksiGajiBulananPreview()" onchange="recalcKoreksiGajiBulananPreview()" /></div></div>'
    + '        <div class="kh-adj-row"><label for="kbBpjsTk">BPJS (TK)</label><div class="kh-rp-wrap"><span class="kh-rp-prefix">Rp</span><input id="kbBpjsTk" type="number" step="any" min="0" value="' + escapeHtml(String(bpjsTkInit)) + '" oninput="recalcKoreksiGajiBulananPreview()" onchange="recalcKoreksiGajiBulananPreview()" /></div></div>'
    + '        <div class="kh-adj-row"><label for="kbBpjsKes">BPJS (KES)</label><div class="kh-rp-wrap"><span class="kh-rp-prefix">Rp</span><input id="kbBpjsKes" type="number" step="any" min="0" value="' + escapeHtml(String(bpjsKesInit)) + '" oninput="recalcKoreksiGajiBulananPreview()" onchange="recalcKoreksiGajiBulananPreview()" /></div></div>'
    + '        <div class="kh-adj-row"><label for="kbBonPinjaman">Bon/Pinjaman</label><div class="kh-rp-wrap"><span class="kh-rp-prefix">Rp</span><input id="kbBonPinjaman" type="number" step="any" min="0" value="' + escapeHtml(String(bonPinjamanInit)) + '" oninput="recalcKoreksiGajiBulananPreview()" onchange="recalcKoreksiGajiBulananPreview()" /></div></div>'
    + '        <div class="kh-adj-row"><label for="kbPotLain">Pot. Lain</label><div class="kh-rp-wrap"><span class="kh-rp-prefix">Rp</span><input id="kbPotLain" type="number" step="any" min="0" value="' + escapeHtml(String(potLainInit)) + '" oninput="recalcKoreksiGajiBulananPreview()" onchange="recalcKoreksiGajiBulananPreview()" /></div></div>'
    + '        <div class="kh-adj-total"><span>Total Potongan</span><span id="kbSubTotalPotongan">-Rp 0</span></div>'
    + '      </div>'
    + '    </div>'
    + '    <div class="gaji-slip-table-wrap">'
    + '      <table class="gaji-slip-table">'
    + '        <thead><tr><th>Ringkasan Perbandingan</th><th class="num">Data Asli</th><th class="num">Setelah Koreksi</th></tr></thead>'
    + '        <tbody>'
    + '          <tr><td><strong>Komponen Gaji</strong></td><td class="num">' + escapeHtml(formatRupiah(gajiKotorAsli)) + '</td><td class="num"><strong id="kbTableGajiTetap">Rp 0</strong></td></tr>'
    + '          <tr><td><strong style="color:#065f46;">Pemasukan Tambahan (+)</strong></td><td class="num">Rp 0</td><td class="num" style="color:#047857;"><strong id="kbTablePemasukan">+Rp 0</strong></td></tr>'
    + '          <tr><td><strong>Total Gaji Kotor</strong></td><td class="num">' + escapeHtml(formatRupiah(gajiKotorAsli)) + '</td><td class="num"><strong id="kbTableGajiKotor">Rp 0</strong></td></tr>'
    + '          <tr><td><strong style="color:#b91c1c;">Total Potongan (-)</strong></td><td class="num" style="color:#b91c1c;">-' + escapeHtml(formatRupiah(totPotonganAsli)) + '</td><td class="num" style="color:#b91c1c;"><strong id="kbTableTotPotongan">-Rp 0</strong></td></tr>'
    + '        </tbody>'
    + '        <tfoot><tr><td>GAJI BERSIH</td><td class="num">' + escapeHtml(formatRupiah(gajiBersihAsli)) + '</td><td class="num" id="kbTableGajiBersih">Rp 0</td></tr></tfoot>'
    + '      </table>'
    + '    </div>'
    + '  </div>'
    + '</div>';

  const resetBtn = document.getElementById('kbResetBtn');
  if (resetBtn) resetBtn.style.display = savedKor ? 'inline-flex' : 'none';
  recalcKoreksiGajiBulananPreview();
}

const TARIF_MEAL_BULANAN_PER_HARI = 27500;

function isSecurityBagian(bagianText) {
  const s = String(bagianText || '').trim().toLowerCase();
  if (!s) return false;
  return /\bsecurity\b/.test(s);
}

function calcUangMakanBulanan(hariMeal) {
  const hm = Math.max(0, Number(hariMeal) || 0);
  if (hm <= 0) return 0;
  return Math.round(hm * TARIF_MEAL_BULANAN_PER_HARI);
}

function calcLemburBulananNominal(gajiPokok, jamLembur) {
  const gp = Math.max(0, Number(gajiPokok) || 0);
  const jl = Math.max(0, Number(jamLembur) || 0);
  if (gp <= 0 || jl <= 0) return 0;
  return Math.round(((gp / 26) / 8) * jl);
}

function onKoreksiBulananJamLemburInput() {
  if (activeKoreksiBulananCtx) {
    const jlEl = document.getElementById('kbEditJamLembur');
    const lemburEl = document.getElementById('kbMasukLembur');
    const jl = jlEl ? Math.max(0, Number(jlEl.value) || 0) : 0;
    if (lemburEl) {
      lemburEl.value = String(calcLemburBulananNominal(activeKoreksiBulananCtx.gajiPokokAsli, jl));
    }
  }
  recalcKoreksiGajiBulananPreview();
}

function onKoreksiBulananHariMealInput() {
  if (activeKoreksiBulananCtx) {
    const hmEl = document.getElementById('kbEditHariMeal');
    if (activeKoreksiBulananCtx.isSecurity && hmEl) {
      hmEl.value = '0';
    }
    const hm = activeKoreksiBulananCtx.isSecurity ? 0 : (hmEl ? Math.max(0, Number(hmEl.value) || 0) : 0);
    activeKoreksiBulananCtx.uangMakanCurrent = calcUangMakanBulanan(hm);
  }
  recalcKoreksiGajiBulananPreview();
}

function readKoreksiBulananFormValues() {
  const ctx = activeKoreksiBulananCtx || {};
  const getNum = function (id) {
    const el = document.getElementById(id);
    return el ? Math.max(0, Number(el.value) || 0) : 0;
  };
  const jamLemburKoreksi = getNum('kbEditJamLembur');
  const hariMealKoreksi = ctx.isSecurity ? 0 : getNum('kbEditHariMeal');
  const izinKoreksi = getNum('kbEditIzin');
  const sakitKoreksi = getNum('kbEditSakit');
  const alpaKoreksi = getNum('kbEditAlpa');
  const terlambatKoreksi = readKoreksiTerlambatMenitInputs('kb');
  const gajiPokok = Math.round(Number(ctx.gajiPokokAsli) || 0);
  const tunjProyek = Math.round(Number(ctx.tunjProyekAsli) || 0);
  const tunjTransport = Math.round(Number(ctx.tunjTransportAsli) || 0);
  const tunjPensiun = Math.round(Number(ctx.tunjPensiunAsli) || 0);
  const uangMakan = calcUangMakanBulanan(hariMealKoreksi);
  const insentiveProyek = Math.round(Number(ctx.insentiveProyekAsli) || 0);
  const subtotalGajiTetap = gajiPokok + tunjProyek + tunjTransport + tunjPensiun + uangMakan + insentiveProyek;

  const masukFee = Math.round(getNum('kbMasukFee'));
  const masukBonus = Math.round(getNum('kbMasukBonus'));
  const masukLembur = Math.round(getNum('kbMasukLembur'));
  const masukLainnya = Math.round(getNum('kbMasukLainnya'));
  const totalPemasukan = masukFee + masukBonus + masukLembur + masukLainnya;

  const gajiKotor = subtotalGajiTetap + totalPemasukan;

  const koperasi = Math.round(getNum('kbKoperasi'));
  const sumbangan = Math.round(getNum('kbSumbangan'));
  const bpjsTk = Math.round(getNum('kbBpjsTk'));
  const bpjsKes = Math.round(getNum('kbBpjsKes'));
  const bonPinjaman = Math.round(getNum('kbBonPinjaman'));
  const potLain = Math.round(getNum('kbPotLain'));
  const totPotongan = koperasi + sumbangan + bpjsTk + bpjsKes + bonPinjaman + potLain;
  const gajiBersih = gajiKotor - totPotongan;

  return {
    jamLemburKoreksi: jamLemburKoreksi,
    hariMealKoreksi: hariMealKoreksi,
    izinKoreksi: izinKoreksi,
    sakitKoreksi: sakitKoreksi,
    alpaKoreksi: alpaKoreksi,
    terlambatKoreksi: terlambatKoreksi,
    gajiPokok: gajiPokok,
    tunjProyek: tunjProyek,
    tunjTransport: tunjTransport,
    tunjPensiun: tunjPensiun,
    uangMakan: uangMakan,
    lembur: masukLembur,
    insentiveProyek: insentiveProyek,
    subtotalGajiTetap: subtotalGajiTetap,
    masukFee: masukFee,
    masukBonus: masukBonus,
    masukLembur: masukLembur,
    masukLainnya: masukLainnya,
    totalPemasukan: totalPemasukan,
    gajiKotor: gajiKotor,
    koperasi: koperasi,
    sumbangan: sumbangan,
    bpjsTk: bpjsTk,
    bpjsKes: bpjsKes,
    bonPinjaman: bonPinjaman,
    potLain: potLain,
    totPotongan: totPotongan,
    gajiBersih: gajiBersih
  };
}

function recalcKoreksiGajiBulananPreview() {
  if (!activeKoreksiBulananCtx) return;
  const v = readKoreksiBulananFormValues();
  const diff = v.gajiBersih - activeKoreksiBulananCtx.gajiBersihAsli;

  const totalEl = document.getElementById('kbLiveTotalVal');
  const diffEl = document.getElementById('kbLiveDiffBadge');
  const infoUmEl = document.getElementById('kbInfoUangMakan');
  const infoSubEl = document.getElementById('kbInfoSubtotalGaji');
  const masukEl = document.getElementById('kbSubTotalPemasukan');
  const potEl = document.getElementById('kbSubTotalPotongan');
  const tTetapEl = document.getElementById('kbTableGajiTetap');
  const tMasukEl = document.getElementById('kbTablePemasukan');
  const tGkEl = document.getElementById('kbTableGajiKotor');
  const tPotEl = document.getElementById('kbTableTotPotongan');
  const tGbEl = document.getElementById('kbTableGajiBersih');

  if (totalEl) totalEl.textContent = formatRupiah(v.gajiBersih);
  if (infoUmEl) infoUmEl.textContent = formatRupiah(v.uangMakan);
  if (infoSubEl) infoSubEl.textContent = 'Subtotal Gaji Tetap: ' + formatRupiah(v.subtotalGajiTetap);
  if (masukEl) masukEl.textContent = '+' + formatRupiah(v.totalPemasukan);
  if (potEl) potEl.textContent = '-' + formatRupiah(v.totPotongan);
  if (tTetapEl) tTetapEl.textContent = formatRupiah(v.subtotalGajiTetap);
  if (tMasukEl) tMasukEl.textContent = '+' + formatRupiah(v.totalPemasukan);
  if (tGkEl) tGkEl.textContent = formatRupiah(v.gajiKotor);
  if (tPotEl) tPotEl.textContent = '-' + formatRupiah(v.totPotongan);
  if (tGbEl) tGbEl.textContent = formatRupiah(v.gajiBersih);

  if (diffEl) {
    if (diff > 0) {
      diffEl.className = 'kh-diff-badge pos';
      diffEl.textContent = 'Selisih: +' + formatRupiah(diff);
    } else if (diff < 0) {
      diffEl.className = 'kh-diff-badge neg';
      diffEl.textContent = 'Selisih: -' + formatRupiah(Math.abs(diff));
    } else {
      diffEl.className = 'kh-diff-badge zero';
      diffEl.textContent = 'Selisih: Rp 0';
    }
  }
}

function setKoreksiBulananFormMsg(type, text) {
  const el = document.getElementById('kbFormStatusMsg');
  if (!el) return;
  if (!text) {
    el.className = 'ea-msg';
    el.textContent = '';
    return;
  }
  el.className = 'ea-msg ' + type;
  el.textContent = text;
}

function submitKoreksiGajiBulananForm(event) {
  if (event && event.preventDefault) event.preventDefault();
  if (!activeKoreksiBulananCtx) return;
  const ctx = activeKoreksiBulananCtx;
  const vals = readKoreksiBulananFormValues();

  const payload = Object.assign({
    nik: ctx.emp.nik,
    nama: ctx.emp.nama,
    bagian: ctx.emp.bagian,
    bulan: ctx.period.bulan,
    tahun: ctx.period.tahun,
    jamLemburAsli: ctx.jamLemburAsli,
    hariMealAsli: ctx.hariMealAsli,
    izinAsli: ctx.izinAsli,
    sakitAsli: ctx.sakitAsli,
    alpaAsli: ctx.alpaAsli,
    terlambatAsli: ctx.terlambatAsli,
    updatedBy: currentUser ? (currentUser.nama || currentUser.username || '') : ''
  }, vals);

  showAppAlert({
    type: 'confirm',
    title: 'Simpan Koreksi Gaji Bulanan?',
    text: 'Perubahan ini akan disimpan ke sheet KoreksiGajiBulanan dan langsung diterapkan pada Laporan Gaji Bulanan.',
    summaryHtml:
      '<div><span>Karyawan</span><strong>' + escapeHtml(ctx.emp.nama || '-') + ' (' + escapeHtml(ctx.emp.nik || '-') + ')</strong></div>'
      + '<div><span>Periode</span><strong>' + escapeHtml(ctx.period.bulan + ' ' + ctx.period.tahun) + '</strong></div>'
      + '<div><span>Jam Lembur / Hari Meal</span><strong>' + escapeHtml(formatNumIndo(vals.jamLemburKoreksi) + ' Jam / ' + formatNumIndo(vals.hariMealKoreksi) + ' Hari') + '</strong></div>'
      + '<div><span>Uang Makan (Hari Meal &times; 27.500)</span><strong>' + escapeHtml(formatRupiah(vals.uangMakan)) + '</strong></div>'
      + '<div><span>Izin / Sakit / Alpa</span><strong>' + escapeHtml(formatNumIndo(vals.izinKoreksi) + ' / ' + formatNumIndo(vals.sakitKoreksi) + ' / ' + formatNumIndo(vals.alpaKoreksi) + ' Hari') + '</strong></div>'
      + '<div><span>Terlambat</span><strong>' + escapeHtml(formatDurasiMenitIndo(vals.terlambatKoreksi) + ' (' + formatNumIndo(vals.terlambatKoreksi) + ' mnt)') + '</strong></div>'
      + '<div><span>Pemasukan (+) / Potongan (-)</span><strong>' + escapeHtml('+' + formatRupiah(vals.totalPemasukan) + ' / -' + formatRupiah(vals.totPotongan)) + '</strong></div>'
      + '<div><span>Gaji Bersih Baru</span><strong>' + escapeHtml(formatRupiah(vals.gajiBersih)) + '</strong></div>',
    confirmText: 'Ya, Simpan Koreksi',
    cancelText: 'Batal',
    onConfirm: function () {
      executeSaveKoreksiGajiBulanan(payload);
    }
  });
}

function executeSaveKoreksiGajiBulanan(payload) {
  const btn = document.getElementById('kbSaveBtn');
  if (btn) btn.disabled = true;
  showAppAlert({
    type: 'loading',
    title: 'Menyimpan Koreksi Gaji Bulanan...',
    text: 'Menyimpan perubahan ke sheet KoreksiGajiBulanan...'
  });

  const onSuccess = function (res) {
    if (btn) btn.disabled = false;
    if (!res || res.error) {
      const msg = (res && res.error) ? res.error : 'Gagal menyimpan koreksi gaji bulanan.';
      appAlertLocked = false;
      showAppAlert({ type: 'error', title: 'Gagal Menyimpan', text: msg });
      setKoreksiBulananFormMsg('err', msg);
      return;
    }
    if (res.data && res.data.byKey) {
      koreksiGajiBulananMap = res.data.byKey;
      koreksiGajiBulananLoaded = true;
    }
    const kbSaveKey = buildKoreksiBulananKey(payload.nik, { bulan: payload.bulan, tahun: payload.tahun });
    saveKoreksiAttCacheEntry('bulanan', kbSaveKey, payload);
    renderKoreksiBulananGrid();
    renderLaporanGajiBulananTable();
    closeKoreksiGajiBulananModal();
    appAlertLocked = false;
    showAppAlert({
      type: 'success',
      title: 'Koreksi Gaji Bulanan Tersimpan!',
      text: res.message || 'Koreksi gaji bulanan berhasil disimpan.'
    });
  };

  const onFailure = function (err) {
    if (btn) btn.disabled = false;
    const msg = (err && err.message) ? err.message : String(err);
    appAlertLocked = false;
    showAppAlert({ type: 'error', title: 'Gagal Menyimpan', text: msg });
    setKoreksiBulananFormMsg('err', msg);
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .saveKoreksiGajiBulanan(payload);
    return;
  }

  postKaryawanApi({ action: 'saveKoreksiGajiBulanan', data: payload })
    .then(onSuccess)
    .catch(onFailure);
}

function resetKoreksiGajiBulananToOriginal() {
  if (!activeKoreksiBulananCtx) return;
  const ctx = activeKoreksiBulananCtx;
  showAppAlert({
    type: 'confirm',
    title: 'Reset ke Data Asli?',
    text: 'Hapus data koreksi gaji bulanan untuk ' + (ctx.emp.nama || '-') + ' (' + ctx.period.bulan + ' ' + ctx.period.tahun + ') dan kembalikan ke data asli GJKaryBulanan & DtAbsen?',
    confirmText: 'Ya, Reset',
    cancelText: 'Batal',
    onConfirm: function () {
      showAppAlert({
        type: 'loading',
        title: 'Mereset Koreksi...',
        text: 'Menghapus catatan koreksi dari sheet KoreksiGajiBulanan...'
      });
      const onSuccess = function (res) {
        if (!res || res.error) {
          appAlertLocked = false;
          showAppAlert({ type: 'error', title: 'Gagal Reset', text: (res && res.error) || 'Gagal menghapus koreksi.' });
          return;
        }
        if (res.data && res.data.byKey) {
          koreksiGajiBulananMap = res.data.byKey;
          koreksiGajiBulananLoaded = true;
        }
        deleteKoreksiAttCacheEntry('bulanan', ctx.key);
        renderKoreksiBulananGrid();
        renderLaporanGajiBulananTable();
        renderKoreksiGajiBulananModal();
        appAlertLocked = false;
        showAppAlert({
          type: 'success',
          title: 'Berhasil Direset!',
          text: res.message || 'Koreksi berhasil dihapus dan dikembalikan ke data asli.'
        });
      };

      const onFailure = function (err) {
        appAlertLocked = false;
        showAppAlert({ type: 'error', title: 'Gagal Reset', text: (err && err.message) ? err.message : String(err) });
      };

      if (typeof google !== 'undefined' && google.script && google.script.run) {
        google.script.run
          .withSuccessHandler(onSuccess)
          .withFailureHandler(onFailure)
          .deleteKoreksiGajiBulanan(ctx.key);
        return;
      }

      postKaryawanApi({ action: 'deleteKoreksiGajiBulanan', key: ctx.key })
        .then(onSuccess)
        .catch(onFailure);
    }
  });
}

function closeKoreksiGajiBulananModal() {
  activeKoreksiBulananEmpIdx = null;
  pendingKoreksiBulananEmpIdx = null;
  activeKoreksiBulananCtx = null;
  const el = document.getElementById('koreksiGajiBulananModal');
  if (el) el.classList.add('hidden');
}

function onKoreksiBulananPeriodFilterChange() {
  const bulan = (document.getElementById('filterKoreksiBulananBulan') && document.getElementById('filterKoreksiBulananBulan').value) || '';
  const tahun = (document.getElementById('filterKoreksiBulananTahun') && document.getElementById('filterKoreksiBulananTahun').value) || '';
  loadBulananData({ bulan: bulan, tahun: tahun });
}

function refreshKoreksiBulananData() {
  const bulanEl = document.getElementById('filterKoreksiBulananBulan');
  const tahunEl = document.getElementById('filterKoreksiBulananTahun');
  const filterParams = (bulanEl && bulanEl.value)
    ? { bulan: bulanEl.value, tahun: tahunEl.value }
    : null;
  loadKaryawanData(false);
  loadGajiBulananMaster(true);
  loadKoreksiGajiBulanan(true);
  loadBulananData(filterParams);
}

/* ==================== LAPORAN GAJI BULANAN (GJDireksi + GJKaryBulanan + DtAbsen) ==================== */
function loadGajiDireksiMaster(forceReload, onDone) {
  if (!forceReload && gajiDireksiMasterData) {
    if (typeof onDone === 'function') onDone(gajiDireksiMasterData);
    return;
  }
  gajiDireksiMasterLoading = true;
  gajiDireksiMasterError = '';
  renderLaporanGajiBulananTable();

  const onSuccess = function (res) {
    gajiDireksiMasterLoading = false;
    if (!res || res.error) {
      gajiDireksiMasterError = (res && res.error) || 'Gagal memuat sheet GJDireksi.';
    } else {
      gajiDireksiMasterData = res;
      gajiDireksiMasterError = '';
    }
    renderLaporanGajiBulananTable();
    if (typeof onDone === 'function') onDone(gajiDireksiMasterData);
  };

  const onFailure = function (err) {
    gajiDireksiMasterLoading = false;
    gajiDireksiMasterError = 'Gagal memuat sheet GJDireksi: ' + (err && err.message ? err.message : err);
    renderLaporanGajiBulananTable();
    if (typeof onDone === 'function') onDone(null);
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .getGajiDireksiMaster();
    return;
  }

  const paramsObj = { api: 'gajiDireksi', _t: String(Date.now()) };
  const params = new URLSearchParams(paramsObj);
  const separator = API_URL.indexOf('?') === -1 ? '?' : '&';
  fetch(API_URL + separator + params.toString(), { method: 'GET', redirect: 'follow' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .catch(function () {
      return fetchJsonp(API_URL, paramsObj);
    })
    .then(onSuccess)
    .catch(onFailure);
}

function loadGajiBulananMaster(forceReload, onDone) {
  if (!forceReload && gajiBulananMasterData) {
    if (typeof onDone === 'function') onDone(gajiBulananMasterData);
    return;
  }
  gajiBulananMasterLoading = true;
  gajiBulananMasterError = '';
  renderLaporanGajiBulananTable();

  const onSuccess = function (res) {
    gajiBulananMasterLoading = false;
    if (!res || res.error) {
      gajiBulananMasterError = (res && res.error) || 'Gagal memuat sheet GJKaryBulanan.';
    } else {
      gajiBulananMasterData = res;
      gajiBulananMasterError = '';
      if (res.direksi && Array.isArray(res.direksi.rows)) {
        gajiDireksiMasterData = res.direksi;
        gajiDireksiMasterError = '';
        gajiDireksiMasterLoading = false;
      } else if (res.direksiError) {
        gajiDireksiMasterError = res.direksiError;
        gajiDireksiMasterLoading = false;
      } else if (forceReload || !gajiDireksiMasterData) {
        loadGajiDireksiMaster(forceReload);
      }
    }
    renderGajiBulananGrid();
    if (activeGajiBulananViewEmpIdx !== null) renderGajiBulananViewModal();
    if (activeGajiBulananEditEmpIdx !== null) renderGajiBulananEditModal();
    renderKoreksiBulananGrid();
    if (activeKoreksiBulananEmpIdx !== null) renderKoreksiGajiBulananModal();
    renderLaporanGajiBulananTable();
    if (typeof onDone === 'function') onDone(gajiBulananMasterData);
  };

  const onFailure = function (err) {
    gajiBulananMasterLoading = false;
    gajiBulananMasterError = 'Gagal memuat sheet GJKaryBulanan: ' + (err && err.message ? err.message : err);
    renderGajiBulananGrid();
    if (activeGajiBulananViewEmpIdx !== null) renderGajiBulananViewModal();
    if (activeGajiBulananEditEmpIdx !== null) renderGajiBulananEditModal();
    renderKoreksiBulananGrid();
    if (activeKoreksiBulananEmpIdx !== null) renderKoreksiGajiBulananModal();
    renderLaporanGajiBulananTable();
    if (typeof onDone === 'function') onDone(null);
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .getGajiBulananMaster();
    return;
  }

  const paramsObj = { api: 'gajiBulanan', _t: String(Date.now()) };
  const params = new URLSearchParams(paramsObj);
  const separator = API_URL.indexOf('?') === -1 ? '?' : '&';
  fetch(API_URL + separator + params.toString(), { method: 'GET', redirect: 'follow' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .catch(function () {
      return fetchJsonp(API_URL, paramsObj);
    })
    .then(onSuccess)
    .catch(onFailure);
}

function getDefaultTanggalPembayaranYmd() {
  const now = new Date();
  return String(now.getFullYear()) + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
}

function formatTanggalPembayaranIndo(ymdStr, fallbackBulan, fallbackTahun) {
  const m = String(ymdStr || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) {
    const dayNum = parseInt(m[3], 10);
    const moIdx = parseInt(m[2], 10) - 1;
    const yr = m[1];
    if (moIdx >= 0 && moIdx < 12) {
      return String(dayNum) + ' ' + BULAN_INDO[moIdx] + ' ' + yr;
    }
  }
  const now = new Date();
  return String(now.getDate()) + ' ' + (BULAN_INDO[now.getMonth()] || fallbackBulan) + ' ' + String(now.getFullYear() || fallbackTahun);
}

function syncLaporanBulananPeriodFiltersFromBulananData() {
  const bulanSel = document.getElementById('filterLaporanBulananBulan');
  const tahunSel = document.getElementById('filterLaporanBulananTahun');
  const startDateEl = document.getElementById('filterLaporanBulananStartDate');
  const endDateEl = document.getElementById('filterLaporanBulananEndDate');
  const tglInp = document.getElementById('lgbTanggalPembayaran');
  if (!bulanSel || !tahunSel) return;

  let activeBulan = '';
  let activeTahun = '';

  const extractYmdFromDayTitle = function (title) {
    const m = String(title || '').match(/(\d{2})-(\d{2})-(\d{4})/);
    return m ? (m[3] + '-' + m[2] + '-' + m[1]) : '';
  };

  if (bulananData && bulananData.filters) {
    populateSelect('filterLaporanBulananBulan', bulananData.filters.bulan.options, bulananData.filters.bulan.value);
    populateSelect('filterLaporanBulananTahun', bulananData.filters.tahun.options, bulananData.filters.tahun.value);
    activeBulan = bulananData.filters.bulan.value || '';
    activeTahun = bulananData.filters.tahun.value || '';

    const startDateVal = (bulananData.filters && bulananData.filters.startDate)
      || (Array.isArray(bulananData.dayGroups) && bulananData.dayGroups.length > 0 ? extractYmdFromDayTitle(bulananData.dayGroups[0].title) : '');
    const endDateVal = (bulananData.filters && bulananData.filters.endDate)
      || (Array.isArray(bulananData.dayGroups) && bulananData.dayGroups.length > 0 ? extractYmdFromDayTitle(bulananData.dayGroups[bulananData.dayGroups.length - 1].title) : '');
    if (startDateEl && startDateVal) startDateEl.value = startDateVal;
    if (endDateEl && endDateVal) endDateEl.value = endDateVal;
  } else if (bulanSel.options.length === 0) {
    const now = new Date();
    activeBulan = BULAN_INDO[now.getMonth()];
    activeTahun = String(now.getFullYear());
    populateSelect('filterLaporanBulananBulan', BULAN_INDO.slice(), activeBulan);
    populateSelect('filterLaporanBulananTahun', [String(now.getFullYear() - 1), activeTahun, String(now.getFullYear() + 1)], activeTahun);
  } else {
    activeBulan = bulanSel.value;
    activeTahun = tahunSel.value;
  }

  if (startDateEl && !startDateEl.value && endDateEl && !endDateEl.value && activeBulan && activeTahun) {
    const mIdx = BULAN_INDO.findIndex(function (b) { return b.toLowerCase() === String(activeBulan).toLowerCase(); });
    const yrNum = parseInt(activeTahun, 10);
    if (mIdx >= 0 && !isNaN(yrNum)) {
      const mm = String(mIdx + 1).padStart(2, '0');
      const lastDay = new Date(yrNum, mIdx + 1, 0).getDate();
      startDateEl.value = yrNum + '-' + mm + '-01';
      endDateEl.value = yrNum + '-' + mm + '-' + String(lastDay).padStart(2, '0');
    }
  }

  if (tglInp && (!lgbTanggalPembayaranManual || !tglInp.value)) {
    tglInp.value = getDefaultTanggalPembayaranYmd(activeBulan, activeTahun);
  }
}

function onLaporanBulananTanggalChange() {
  lgbTanggalPembayaranManual = true;
  renderLaporanGajiBulananTable();
}

function formatLgbCurrencyCell(val) {
  const n = Math.round(Number(val) || 0);
  if (n === 0) return '-';
  const absFormatted = formatPlainRupiah(Math.abs(n)) || '0';
  return n < 0 ? ('-' + absFormatted) : absFormatted;
}

function formatLgbAttCell(val) {
  const n = Number(val) || 0;
  if (!n || n <= 0) return '';
  const rounded = Math.round(n * 100) / 100;
  return formatNumIndo(rounded);
}

function isCustomBulananDateRangeActive() {
  if (!bulananData || !bulananData.filters) return false;
  const startVal = String(bulananData.filters.startDate || '').trim();
  const endVal = String(bulananData.filters.endDate || '').trim();
  const bulanVal = String((bulananData.filters.bulan && bulananData.filters.bulan.value) || '').trim();
  const tahunVal = String((bulananData.filters.tahun && bulananData.filters.tahun.value) || '').trim();
  if (!startVal || !endVal || !bulanVal || !tahunVal) return false;
  const mIdx = BULAN_INDO.findIndex(function (b) { return b.toLowerCase() === bulanVal.toLowerCase(); });
  const yrNum = parseInt(tahunVal, 10);
  if (mIdx < 0 || isNaN(yrNum)) return false;
  const mm = String(mIdx + 1).padStart(2, '0');
  const lastDay = new Date(yrNum, mIdx + 1, 0).getDate();
  const fullStart = yrNum + '-' + mm + '-01';
  const fullEnd = yrNum + '-' + mm + '-' + String(lastDay).padStart(2, '0');
  return startVal !== fullStart || endVal !== fullEnd;
}

function buildComputedLaporanBulananRows() {
  const hasKaryawan = !!(karyawanData && Array.isArray(karyawanData.rows));
  const hasDireksi = !!(gajiDireksiMasterData && Array.isArray(gajiDireksiMasterData.rows) && gajiDireksiMasterData.rows.length > 0);
  if ((!hasKaryawan || !gajiBulananMasterData) && !hasDireksi) {
    return { items: [], bagianList: [], employeeCount: 0, direksiCount: 0, bulananCount: 0, totals: null };
  }

  const makanMode = 'auto';
  const makanHint = (gajiBulananMasterData && gajiBulananMasterData.uangMakanModeHint) || 'auto';
  const bagianFilter = '';
  const sortMode = (document.getElementById('filterLaporanBulananSort') && document.getElementById('filterLaporanBulananSort').value) || 'default';

  // 1. Data Gaji Direksi dari sheet GJDireksi (ditempatkan paling atas sebelum bagian lainnya)
  const direksiSourceRows = (gajiDireksiMasterData && Array.isArray(gajiDireksiMasterData.rows))
    ? gajiDireksiMasterData.rows
    : [];
  const direksiNikSet = {};
  const direksiNamaSet = {};

  const enrichedDireksi = direksiSourceRows
    .filter(function (d) {
      return d && (String(d.nik || '').trim() !== '' || String(d.nama || '').trim() !== '');
    })
    .map(function (d) {
      const rawNik = String(d.nik || '').trim();
      const nik = rawNik === '-' ? '' : rawNik;
      const nama = String(d.nama || '').trim();
      const rawBagian = String(d.bagian || 'DIREKSI').trim() || 'DIREKSI';
      const bagian = rawBagian.toLowerCase() === 'direksi' ? 'DIREKSI' : rawBagian;

      if (nik) direksiNikSet[nik.toLowerCase()] = true;
      if (nama) direksiNamaSet[nama.toLowerCase().replace(/\s+/g, ' ')] = true;

      const gajiPokok = Math.round(Number(d.gajiPokok) || 0);
      const tunjProyek = Math.round(Number(d.tunjProyek) || 0);
      const tunjTransport = Math.round(Number(d.tunjTransport) || 0);
      const tunjPensiun = Math.round(Number(d.tunjPensiun) || 0);
      const uangMakan = Math.round(Number(d.uangMakan) || 0);
      const lembur = Math.round(Number(d.lembur) || 0);
      const insentiveProyek = Math.round(Number(d.insentiveProyek) || 0);
      const calcKotor = gajiPokok + tunjProyek + tunjTransport + tunjPensiun + uangMakan + lembur + insentiveProyek;
      const gajiKotor = calcKotor !== 0 ? calcKotor : Math.round(Number(d.gajiKotor) || 0);

      const koperasi = Math.round(Number(d.koperasi) || 0);
      const sumbangan = Math.round(Number(d.sumbangan) || 0);
      const bpjsTk = Math.round(Number(d.bpjsTk) || 0);
      const bpjsKes = Math.round(Number(d.bpjsKes) || 0);
      const bonPinjaman = Math.round(Number(d.bonPinjaman) || 0);
      const potLain = Math.round(Number(d.potLain) || 0);
      const calcPot = koperasi + sumbangan + bpjsTk + bpjsKes + bonPinjaman + potLain;
      const totPotongan = calcPot !== 0 ? calcPot : Math.round(Number(d.totPotongan) || 0);
      const gajiBersih = (calcKotor !== 0 || calcPot !== 0 || !d.gajiBersih)
        ? (gajiKotor - totPotongan)
        : Math.round(Number(d.gajiBersih) || 0);

      let direksiIdNik = '';
      let direksiNoKtp = nik;
      if (hasKaryawan) {
        const nikLow = nik.toLowerCase();
        const namaLow = nama.toLowerCase().replace(/\s+/g, ' ');
        const matchedEmp = karyawanData.rows.find(function (k) {
          if (!k) return false;
          const kNik = String(k.nik || '').trim().toLowerCase();
          const kKtp = String(k.noKtp || '').trim().toLowerCase();
          const kNama = String(k.nama || '').trim().toLowerCase().replace(/\s+/g, ' ');
          return (nikLow && (kNik === nikLow || (kKtp && kKtp !== '-' && kKtp === nikLow))) || (namaLow && kNama === namaLow);
        });
        if (matchedEmp) {
          direksiIdNik = String(matchedEmp.nik || '').trim();
          const empKtp = String(matchedEmp.noKtp || '').trim();
          if (empKtp && empKtp !== '-') direksiNoKtp = empKtp;
        }
      }

      return {
        idNik: direksiIdNik,
        nik: nik,
        noKtp: direksiNoKtp,
        nama: nama,
        bagian: bagian,
        isDireksi: true,
        jamLembur: 0,
        hariMeal: 0,
        izin: 0,
        sakit: 0,
        alpa: 0,
        terlambat: 0,
        gajiPokok: gajiPokok,
        tunjProyek: tunjProyek,
        tunjTransport: tunjTransport,
        tunjPensiun: tunjPensiun,
        uangMakan: uangMakan,
        lembur: lembur,
        insentiveProyek: insentiveProyek,
        gajiKotor: gajiKotor,
        koperasi: koperasi,
        sumbangan: sumbangan,
        bpjsTk: bpjsTk,
        bpjsKes: bpjsKes,
        bonPinjaman: bonPinjaman,
        potLain: potLain,
        totPotongan: totPotongan,
        gajiBersih: gajiBersih
      };
    });

  // 2. Sumber daftar karyawan bulanan: sheet DataKaryawan (khusus karyawan Bulanan aktif, cegah duplikasi dengan GJDireksi)
  const activeBulananEmployees = (hasKaryawan && gajiBulananMasterData)
    ? karyawanData.rows.filter(isActiveBulananEmployee).filter(function (emp) {
      const nikLower = String((emp && emp.nik) || '').trim().toLowerCase();
      const ktpLower = String((emp && emp.noKtp) || '').trim().toLowerCase();
      const namaNorm = String((emp && emp.nama) || '').trim().toLowerCase().replace(/\s+/g, ' ');
      const bagLower = String((emp && emp.bagian) || '').trim().toLowerCase();
      if (nikLower && direksiNikSet[nikLower]) return false;
      if (ktpLower && ktpLower !== '-' && direksiNikSet[ktpLower]) return false;
      if (namaNorm && direksiNamaSet[namaNorm] && (!nikLower || bagLower.indexOf('direk') !== -1)) return false;
      return true;
    })
    : [];

  const enrichedBulanan = activeBulananEmployees.map(function (emp) {
    // ID NIK (emp.nik) tetap digunakan sebagai acuan pencocokan data ke GJKaryBulanan, DtAbsen, dan KoreksiGajiBulanan
    const empRef = {
      nik: String(emp.nik || '').trim(),
      noKtp: String(emp.noKtp || '').trim(),
      nama: String(emp.nama || '').trim()
    };
    // Tampilan kolom NIK pada laporan untuk karyawan (bukan Direksi) diambil dari No KTP pada DataKaryawan
    const rawNoKtp = String(emp.noKtp || '').trim();
    const displayNikKtp = rawNoKtp === '-' ? '' : rawNoKtp;
    const sal = findGajiBulananMasterForEmployee(empRef) || {};

    // Ambil Jam Lembur, Hari Meal & Rekap Kehadiran otomatis dari Rekap Absen Bulanan (DtAbsen)
    let jamLembur = 0;
    let hariMeal = 0;
    let attBagian = '';
    let empStats = null;
    if (bulananData && Array.isArray(bulananData.rows)) {
      const attIdx = findAttendanceRowIdxForEmployee(empRef, bulananData.rows);
      if (attIdx !== -1) {
        const attRow = bulananData.rows[attIdx];
        attBagian = attRow.bagian || '';
        empStats = computeEmployeeAttendanceStats(attRow, bulananData);
        jamLembur = Math.round((Number(empStats.totalLemburJam) || 0) * 100) / 100;
        hariMeal = Number(empStats.hadirHari) || 0;
      }
    }

    const bagian = String(emp.bagian || sal.bagian || attBagian || '').trim();
    const isSecurity = isSecurityBagian(bagian);
    if (isSecurity) {
      hariMeal = 0;
    }
    const savedKor = getSavedKoreksiGajiBulananForEmployee(empRef);
    const kbKey = buildKoreksiBulananKey(empRef.nik, getActiveBulananPeriodInfo());
    const kbAtt = resolveKoreksiAttendanceValues('bulanan', kbKey, savedKor, empStats);
    const isCustomDateRange = isCustomBulananDateRangeActive();

    const hariMealAsli = hariMeal;
    const korEditedJamLembur = Boolean(
      savedKor && Math.abs((Number(savedKor.jamLemburKoreksi) || 0) - (Number(savedKor.jamLemburAsli) || 0)) > 0.0001
    );
    const korEditedHariMeal = Boolean(
      !isSecurity && savedKor && Math.abs((Number(savedKor.hariMealKoreksi) || 0) - (Number(savedKor.hariMealAsli) || 0)) > 0.0001
    );
    if (savedKor && !isCustomDateRange) {
      if (korEditedJamLembur) {
        jamLembur = Math.round((Number(savedKor.jamLemburKoreksi) || 0) * 100) / 100;
      }
      if (korEditedHariMeal) {
        hariMeal = Number(savedKor.hariMealKoreksi) || 0;
      }
    }
    if (isSecurity) {
      hariMeal = 0;
    }

    // Komponen Gaji tetap (Gaji Pokok, Tunj. Proyek, Tunj. Transport, Tunj. Pensiun, Insentive Proyek)
    // selalu diambil langsung dari Database Gaji Karyawan (GJKaryBulanan)
    const gajiPokok = Math.round(Number(sal.gajiPokok) || 0);
    const tunjProyek = Math.round(Number(sal.tunjProyek) || 0);
    const tunjTransport = Math.round(Number(sal.tunjTransport) || 0);
    const tunjPensiun = Math.round(Number(sal.tunjPensiun) || 0);

    // Kolom Uang Makan (Rp): rumus otomatis Hari Meal x 27.500
    const uangMakan = calcUangMakanBulanan(hariMeal);

    // Kolom Lembur (Rp): rumus otomatis (Gaji Pokok / 26) / 8 * Jam Lembur (mengikuti Gaji Pokok terbaru di database)
    const lemburAuto = calcLemburBulananNominal(gajiPokok, jamLembur);
    const savedLemburVal = savedKor ? Math.round(Number(savedKor.masukLembur !== undefined ? savedKor.masukLembur : savedKor.lembur) || 0) : 0;
    const savedGpAtSave = savedKor ? Math.round(Number(savedKor.gajiPokok) || gajiPokok) : gajiPokok;
    const savedJlAtSave = savedKor ? (Number(korEditedJamLembur ? savedKor.jamLemburKoreksi : savedKor.jamLemburAsli) || 0) : 0;
    const savedLemburFormulaAtSave = savedKor ? calcLemburBulananNominal(savedGpAtSave, savedJlAtSave) : 0;
    const korEditedLemburNominal = Boolean(savedKor && savedLemburVal > 0 && Math.abs(savedLemburVal - savedLemburFormulaAtSave) > 2);
    const lembur = (!isCustomDateRange && korEditedLemburNominal) ? savedLemburVal : lemburAuto;
    const extraPemasukan = (savedKor && !isCustomDateRange)
      ? (Math.round(Number(savedKor.masukFee) || 0) + Math.round(Number(savedKor.masukBonus) || 0) + Math.round(Number(savedKor.masukLainnya) || 0))
      : 0;
    const insentiveProyek = Math.round(Number(sal.insentiveProyek) || 0) + extraPemasukan;
    const gajiKotor = gajiPokok + tunjProyek + tunjTransport + tunjPensiun + uangMakan + lembur + insentiveProyek;

    const koperasi = savedKor ? Math.round(Number(savedKor.koperasi) || 0) : Math.round(Number(sal.koperasi) || 0);
    const sumbangan = savedKor ? Math.round(Number(savedKor.sumbangan) || 0) : Math.round(Number(sal.sumbangan) || 0);
    const bpjsTk = savedKor ? Math.round(Number(savedKor.bpjsTk) || 0) : Math.round(Number(sal.bpjsTk) || 0);
    const bpjsKes = savedKor ? Math.round(Number(savedKor.bpjsKes) || 0) : Math.round(Number(sal.bpjsKes) || 0);
    const bonPinjaman = savedKor ? Math.round(Number(savedKor.bonPinjaman) || 0) : Math.round(Number(sal.bonPinjaman) || 0);
    const potLain = savedKor ? Math.round(Number(savedKor.potLain) || 0) : Math.round(Number(sal.potLain) || 0);
    const totPotongan = koperasi + sumbangan + bpjsTk + bpjsKes + bonPinjaman + potLain;
    const gajiBersih = gajiKotor - totPotongan;

    const izinVal = isCustomDateRange ? (Number(empStats && empStats.izinHari) || 0) : kbAtt.izinInit;
    const sakitVal = isCustomDateRange ? (Number(empStats && empStats.sakitHari) || 0) : kbAtt.sakitInit;
    const alpaVal = isCustomDateRange ? (Number(empStats && empStats.alphaHari) || 0) : kbAtt.alpaInit;
    const terlambatVal = isCustomDateRange ? Math.max(0, Math.round(Number(empStats && empStats.telatMenit) || 0)) : kbAtt.terlambatInit;

    return {
      idNik: empRef.nik,
      nik: displayNikKtp,
      noKtp: displayNikKtp,
      nama: empRef.nama,
      bagian: bagian,
      jamLembur: jamLembur,
      hariMeal: hariMeal,
      izin: izinVal,
      sakit: sakitVal,
      alpa: alpaVal,
      terlambat: terlambatVal,
      gajiPokok: gajiPokok,
      tunjProyek: tunjProyek,
      tunjTransport: tunjTransport,
      tunjPensiun: tunjPensiun,
      uangMakan: uangMakan,
      lembur: lembur,
      insentiveProyek: insentiveProyek,
      gajiKotor: gajiKotor,
      koperasi: koperasi,
      sumbangan: sumbangan,
      bpjsTk: bpjsTk,
      bpjsKes: bpjsKes,
      bonPinjaman: bonPinjaman,
      potLain: potLain,
      totPotongan: totPotongan,
      gajiBersih: gajiBersih
    };
  });

  const enriched = enrichedDireksi.concat(enrichedBulanan);

  const bagianOrder = [];
  const bagianSeen = {};
  enriched.forEach(function (r) {
    const b = r.bagian || '';
    const bk = b.toLowerCase();
    if (b && !bagianSeen[bk]) {
      bagianSeen[bk] = true;
      bagianOrder.push(b);
    }
  });

  const filtered = bagianFilter
    ? enriched.filter(function (r) { return String(r.bagian || '').trim().toLowerCase() === bagianFilter; })
    : enriched;

  const groupOrder = [];
  const groupBuckets = {};
  const hasAnyBagian = filtered.some(function (r) { return !!r.bagian; });

  filtered.forEach(function (r) {
    const grpLabel = r.bagian || (hasAnyBagian ? 'LAINNYA' : '');
    const grpKey = grpLabel.toLowerCase();
    if (!groupBuckets[grpKey]) {
      groupBuckets[grpKey] = { label: grpLabel, rows: [] };
      groupOrder.push(grpKey);
    }
    groupBuckets[grpKey].rows.push(r);
  });

  const items = [];
  const totals = {
    gajiPokok: 0, tunjProyek: 0, tunjTransport: 0, tunjPensiun: 0,
    uangMakan: 0, lembur: 0, insentiveProyek: 0, gajiKotor: 0,
    koperasi: 0, sumbangan: 0, bpjsTk: 0, bpjsKes: 0,
    bonPinjaman: 0, potLain: 0, totPotongan: 0, gajiBersih: 0
  };

  let seqNo = 1;
  let renderedDireksiCount = 0;
  let renderedBulananCount = 0;
  groupOrder.forEach(function (grpKey) {
    const bucket = groupBuckets[grpKey];
    if (bucket.label) {
      items.push({ type: 'group', label: bucket.label });
    }
    const grpRows = bucket.rows.slice();
    if (sortMode === 'az' || sortMode === 'za') {
      grpRows.sort(function (a, b) {
        const cmp = String(a.nama || '').localeCompare(String(b.nama || ''), 'id', { sensitivity: 'base' });
        return sortMode === 'za' ? -cmp : cmp;
      });
    }
    grpRows.forEach(function (r) {
      if (r.isDireksi) {
        renderedDireksiCount++;
      } else {
        renderedBulananCount++;
      }
      totals.gajiPokok += r.gajiPokok;
      totals.tunjProyek += r.tunjProyek;
      totals.tunjTransport += r.tunjTransport;
      totals.tunjPensiun += r.tunjPensiun;
      totals.uangMakan += r.uangMakan;
      totals.lembur += r.lembur;
      totals.insentiveProyek += r.insentiveProyek;
      totals.gajiKotor += r.gajiKotor;
      totals.koperasi += r.koperasi;
      totals.sumbangan += r.sumbangan;
      totals.bpjsTk += r.bpjsTk;
      totals.bpjsKes += r.bpjsKes;
      totals.bonPinjaman += r.bonPinjaman;
      totals.potLain += r.potLain;
      totals.totPotongan += r.totPotongan;
      totals.gajiBersih += r.gajiBersih;

      items.push(Object.assign({ type: 'employee', no: seqNo++ }, r));
    });
  });

  return {
    items: items,
    bagianList: bagianOrder,
    employeeCount: seqNo - 1,
    direksiCount: renderedDireksiCount,
    bulananCount: renderedBulananCount,
    totals: totals
  };
}

const LGB_SIGNERS_STORAGE_KEY = 'hris_lgb_signers_v1';
let lgbSignersInitialized = false;

function initLaporanBulananSigners() {
  const inpMengetahui = document.getElementById('lgbInputMengetahui');
  const inpMenyetujui = document.getElementById('lgbInputMenyetujui');
  const inpDirKeuangan = document.getElementById('lgbInputDirKeuangan');
  const datalist = document.getElementById('lgbSignerSuggestions');

  const d = perusahaanData && typeof perusahaanData === 'object' ? perusahaanData : {};
  const dir1 = String(d.direktur1 || '').trim();
  const dir2 = String(d.direktur2 || '').trim();
  const defaultDirKeu = 'Rafiq Algadri';

  if (datalist) {
    const names = [];
    const seenLower = {};
    [dir1, dir2, defaultDirKeu].forEach(function (nm) {
      const clean = String(nm || '').trim();
      const low = clean.toLowerCase();
      if (clean && !seenLower[low]) {
        seenLower[low] = true;
        names.push(clean);
      }
    });
    if (gajiDireksiMasterData && Array.isArray(gajiDireksiMasterData.rows)) {
      gajiDireksiMasterData.rows.forEach(function (r) {
        const clean = String((r && r.nama) || '').trim();
        const low = clean.toLowerCase();
        if (clean && !seenLower[low]) {
          seenLower[low] = true;
          names.push(clean);
        }
      });
    }
    datalist.innerHTML = names.map(function (nm) {
      return '<option value="' + escapeHtml(nm) + '"></option>';
    }).join('');
  }

  if (!lgbSignersInitialized && inpMengetahui && inpMenyetujui && inpDirKeuangan) {
    let saved = null;
    try {
      const raw = localStorage.getItem(LGB_SIGNERS_STORAGE_KEY) || localStorage.getItem(LGH_SIGNERS_STORAGE_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch (e) { }

    if (saved && typeof saved === 'object') {
      inpMengetahui.value = String(saved.mengetahui || dir2 || '');
      inpMenyetujui.value = String(saved.menyetujui || dir1 || '');
      inpDirKeuangan.value = Object.prototype.hasOwnProperty.call(saved, 'dirKeuangan')
        ? String(saved.dirKeuangan || '')
        : defaultDirKeu;
      lgbSignersInitialized = true;
    } else if (dir1 || dir2) {
      inpMengetahui.value = dir2 || '';
      inpMenyetujui.value = dir1 || '';
      inpDirKeuangan.value = defaultDirKeu;
      lgbSignersInitialized = true;
    } else {
      inpDirKeuangan.value = defaultDirKeu;
    }
  }

  renderLaporanBulananSignatures();
}

function onLaporanBulananSignerInput() {
  lgbSignersInitialized = true;
  const inpMengetahui = document.getElementById('lgbInputMengetahui');
  const inpMenyetujui = document.getElementById('lgbInputMenyetujui');
  const inpDirKeuangan = document.getElementById('lgbInputDirKeuangan');
  const mengetahui = inpMengetahui ? String(inpMengetahui.value || '').trim() : '';
  const menyetujui = inpMenyetujui ? String(inpMenyetujui.value || '').trim() : '';
  const dirKeuangan = inpDirKeuangan ? String(inpDirKeuangan.value || '').trim() : '';
  try {
    localStorage.setItem(LGB_SIGNERS_STORAGE_KEY, JSON.stringify({
      mengetahui: mengetahui,
      menyetujui: menyetujui,
      dirKeuangan: dirKeuangan
    }));
  } catch (e) { }
  renderLaporanBulananSignatures();
}

function renderLaporanBulananSignatures() {
  const wrap = document.getElementById('lgbSignWrap');
  if (!wrap) return;
  const inpMengetahui = document.getElementById('lgbInputMengetahui');
  const inpMenyetujui = document.getElementById('lgbInputMenyetujui');
  const inpDirKeuangan = document.getElementById('lgbInputDirKeuangan');
  const mengetahui = inpMengetahui ? String(inpMengetahui.value || '').trim() : '';
  const menyetujui = inpMenyetujui ? String(inpMenyetujui.value || '').trim() : '';
  const dirKeuangan = inpDirKeuangan ? String(inpDirKeuangan.value || '').trim() : '';

  if (!mengetahui && !menyetujui && !dirKeuangan) {
    wrap.innerHTML = '';
    wrap.style.display = 'none';
    return;
  }

  const stempelUrl = getCompanyStempelUrl();
  const stempelHtml = buildInteractiveStempelHtml('lgb', stempelUrl);

  wrap.innerHTML =
    '<div class="lgh-sign-box">'
    + '<div class="lgh-sign-title">Keuangan,</div>'
    + '<div class="lgh-sign-space"></div>'
    + '<div class="lgh-sign-name' + (dirKeuangan ? '' : ' placeholder') + '">' + escapeHtml(dirKeuangan || '( ........................ )') + '</div>'
    + '</div>'
    + '<div class="lgh-sign-box">'
    + '<div class="lgh-sign-title">Mengetahui,</div>'
    + '<div class="lgh-sign-space"></div>'
    + '<div class="lgh-sign-name' + (mengetahui ? '' : ' placeholder') + '">' + escapeHtml(mengetahui || '( ........................ )') + '</div>'
    + '</div>'
    + '<div class="lgh-sign-box lgh-sign-box-approve">'
    + '<div class="lgh-sign-approve-inner">'
    + stempelHtml
    + '<div class="lgh-sign-title">Menyetujui,</div>'
    + '<div class="lgh-sign-space"></div>'
    + '<div class="lgh-sign-name' + (menyetujui ? '' : ' placeholder') + '">' + escapeHtml(menyetujui || '( ........................ )') + '</div>'
    + '</div>'
    + '</div>';
  wrap.style.display = 'grid';
}

let lgbSavedSpreadsheetKey = '';

function getLgbCurrentPeriodKey() {
  const now = new Date();
  const bulan = (document.getElementById('filterLaporanBulananBulan') && document.getElementById('filterLaporanBulananBulan').value) || BULAN_INDO[now.getMonth()];
  const tahun = (document.getElementById('filterLaporanBulananTahun') && document.getElementById('filterLaporanBulananTahun').value) || String(now.getFullYear());
  const startDate = (document.getElementById('filterLaporanBulananStartDate') && document.getElementById('filterLaporanBulananStartDate').value) || '';
  const endDate = (document.getElementById('filterLaporanBulananEndDate') && document.getElementById('filterLaporanBulananEndDate').value) || '';
  return [
    String(bulan).trim().toLowerCase(),
    String(tahun).trim().toLowerCase(),
    String(startDate).trim(),
    String(endDate).trim()
  ].join('|');
}

function updateLaporanBulananPrintBtnVisibility() {
  const printBtn = document.getElementById('lgbPrintBtn');
  if (!printBtn) return;
  const hasRows = Array.isArray(lastRenderedLaporanBulananRows)
    && lastRenderedLaporanBulananRows.some(function (r) { return r && r.type !== 'group'; });
  const isSaved = Boolean(lgbSavedSpreadsheetKey && lgbSavedSpreadsheetKey === getLgbCurrentPeriodKey() && hasRows);
  printBtn.style.display = isSaved ? '' : 'none';
}

function renderLaporanGajiBulananTable() {
  const tbody = document.getElementById('lgbTableBody');
  const tfoot = document.getElementById('lgbTableFoot');
  if (!tbody || !tfoot) return;

  renderLaporanGajiKopSurat();
  syncLaporanBulananPeriodFiltersFromBulananData();
  initLaporanBulananSigners();

  const compEl = document.getElementById('lgbCompanyName');
  const gajiBulanEl = document.getElementById('lgbMetaGajiBulan');
  const tglBayarEl = document.getElementById('lgbMetaTglBayar');
  const bulanVal = (document.getElementById('filterLaporanBulananBulan') && document.getElementById('filterLaporanBulananBulan').value) || '';
  const tahunVal = (document.getElementById('filterLaporanBulananTahun') && document.getElementById('filterLaporanBulananTahun').value) || '';
  const tglInpVal = (document.getElementById('lgbTanggalPembayaran') && document.getElementById('lgbTanggalPembayaran').value) || '';

  const companyName = (perusahaanData && perusahaanData.namaPerusahaan)
    ? String(perusahaanData.namaPerusahaan).trim().toUpperCase()
    : 'PT.CITRA BAHARI SHIPYARD';
  if (compEl) compEl.textContent = companyName;
  if (gajiBulanEl) gajiBulanEl.textContent = [bulanVal, tahunVal].filter(Boolean).join(' ') || '-';
  if (tglBayarEl) tglBayarEl.textContent = formatTanggalPembayaranIndo(tglInpVal, bulanVal, tahunVal);

  const cntEl = document.getElementById('laporanBulananCounter');
  const srcEl = document.getElementById('laporanBulananSource');
  const totEl = document.getElementById('laporanBulananTotalFooter');

  if (gajiBulananMasterError) {
    lastRenderedLaporanBulananRows = [];
    tbody.innerHTML = '<tr><td colspan="21" class="b-left b-right" style="text-align:center; padding:26px; color:#b91c1c; border-bottom:1px solid #000;">'
      + escapeHtml(gajiBulananMasterError) + '</td></tr>';
    tfoot.innerHTML = '';
    if (cntEl) cntEl.textContent = 'Total: 0 karyawan bulanan';
    if (srcEl) srcEl.textContent = 'Error memuat GJKaryBulanan';
    if (totEl) totEl.textContent = 'Gaji Bersih: Rp 0';
    updateLaporanBulananPrintBtnVisibility();
    return;
  }

  if (!karyawanData || !Array.isArray(karyawanData.rows) || gajiBulananMasterLoading || !gajiBulananMasterData || gajiDireksiMasterLoading) {
    lastRenderedLaporanBulananRows = [];
    tbody.innerHTML = '<tr><td colspan="21" class="b-left b-right" style="text-align:center; padding:26px; color:#64748b; border-bottom:1px solid #000;">Memuat data Direksi (GJDireksi), karyawan (DataKaryawan), master gaji bulanan (GJKaryBulanan) &amp; absensi bulanan (DtAbsen)...</td></tr>';
    tfoot.innerHTML = '';
    updateLaporanBulananPrintBtnVisibility();
    return;
  }

  const computed = buildComputedLaporanBulananRows();

  if (computed.employeeCount === 0) {
    lastRenderedLaporanBulananRows = [];
    tbody.innerHTML = '<tr><td colspan="21" class="b-left b-right" style="text-align:center; padding:26px; color:#64748b; border-bottom:1px solid #000;">Tidak ada data Direksi (GJDireksi) maupun karyawan bulanan aktif yang sesuai filter.</td></tr>';
    tfoot.innerHTML = '';
    if (cntEl) cntEl.textContent = 'Total: 0 orang';
    if (srcEl) srcEl.textContent = 'Sumber: GJDireksi + DataKaryawan + GJKaryBulanan + DtAbsen';
    if (totEl) totEl.textContent = 'Gaji Bersih: Rp 0';
    updateLaporanBulananPrintBtnVisibility();
    return;
  }

  lastRenderedLaporanBulananRows = computed.items.slice();

  const bodyHtml = computed.items.map(function (item) {
    if (item.type === 'group') {
      return '<tr class="lgb-group-row">'
        + '<td class="c-no b-left b-right"></td>'
        + '<td class="c-nik b-right"></td>'
        + '<td class="c-nama b-right">' + escapeHtml(String(item.label || '').toUpperCase()) + '</td>'
        + '<td class="c-att"></td>'
        + '<td class="c-att b-right"></td>'
        + '<td class="c-num"></td><td class="c-num"></td><td class="c-num"></td><td class="c-num"></td>'
        + '<td class="c-num"></td><td class="c-num"></td><td class="c-num"></td><td class="c-num b-right"></td>'
        + '<td class="c-num"></td><td class="c-num"></td><td class="c-num"></td><td class="c-num"></td>'
        + '<td class="c-num"></td><td class="c-num"></td><td class="c-num b-right"></td>'
        + '<td class="c-num b-right"></td>'
        + '</tr>';
    }
    return '<tr class="lgb-data-row">'
      + '<td class="c-no b-left b-right">' + escapeHtml(String(item.no)) + '</td>'
      + '<td class="c-nik b-right">' + escapeHtml(item.nik || '') + '</td>'
      + '<td class="c-nama b-right">' + escapeHtml(String(item.nama || '-').toUpperCase()) + '</td>'
      + '<td class="c-att">' + escapeHtml(formatLgbAttCell(item.jamLembur)) + '</td>'
      + '<td class="c-att b-right">' + escapeHtml(formatLgbAttCell(item.hariMeal)) + '</td>'
      + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(item.gajiPokok)) + '</td>'
      + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(item.tunjProyek)) + '</td>'
      + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(item.tunjTransport)) + '</td>'
      + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(item.tunjPensiun)) + '</td>'
      + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(item.uangMakan)) + '</td>'
      + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(item.lembur)) + '</td>'
      + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(item.insentiveProyek)) + '</td>'
      + '<td class="c-num b-right">' + escapeHtml(formatLgbCurrencyCell(item.gajiKotor)) + '</td>'
      + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(item.koperasi)) + '</td>'
      + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(item.sumbangan)) + '</td>'
      + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(item.bpjsTk)) + '</td>'
      + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(item.bpjsKes)) + '</td>'
      + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(item.bonPinjaman)) + '</td>'
      + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(item.potLain)) + '</td>'
      + '<td class="c-num b-right">' + escapeHtml(formatLgbCurrencyCell(item.totPotongan)) + '</td>'
      + '<td class="c-num b-right">' + escapeHtml(formatLgbCurrencyCell(item.gajiBersih)) + '</td>'
      + '</tr>';
  }).join('');

  tbody.innerHTML = bodyHtml;

  const t = computed.totals;
  tfoot.innerHTML = '<tr>'
    + '<td class="c-no b-left b-right lgb-total-shade"></td>'
    + '<td class="c-nik b-right lgb-total-shade"></td>'
    + '<td class="c-nama b-right">TOTAL</td>'
    + '<td class="c-att lgb-total-shade"></td>'
    + '<td class="c-att b-right lgb-total-shade"></td>'
    + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(t.gajiPokok)) + '</td>'
    + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(t.tunjProyek)) + '</td>'
    + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(t.tunjTransport)) + '</td>'
    + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(t.tunjPensiun)) + '</td>'
    + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(t.uangMakan)) + '</td>'
    + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(t.lembur)) + '</td>'
    + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(t.insentiveProyek)) + '</td>'
    + '<td class="c-num b-right">' + escapeHtml(formatLgbCurrencyCell(t.gajiKotor)) + '</td>'
    + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(t.koperasi)) + '</td>'
    + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(t.sumbangan)) + '</td>'
    + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(t.bpjsTk)) + '</td>'
    + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(t.bpjsKes)) + '</td>'
    + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(t.bonPinjaman)) + '</td>'
    + '<td class="c-num">' + escapeHtml(formatLgbCurrencyCell(t.potLain)) + '</td>'
    + '<td class="c-num b-right">' + escapeHtml(formatLgbCurrencyCell(t.totPotongan)) + '</td>'
    + '<td class="c-num b-right">' + escapeHtml(formatLgbCurrencyCell(t.gajiBersih)) + '</td>'
    + '</tr>';

  const absenStatus = bulananData
    ? (bulananData.subtitle ? ('DtAbsen (' + bulananData.subtitle + ')') : ('DtAbsen ' + [bulanVal, tahunVal].filter(Boolean).join(' ')))
    : 'Memuat DtAbsen...';
  const direksiSrcStatus = gajiDireksiMasterError ? ('\u26A0 GJDireksi (' + gajiDireksiMasterError + ')') : 'GJDireksi';
  if (cntEl) {
    cntEl.textContent = computed.direksiCount > 0
      ? ('Total: ' + computed.employeeCount + ' orang (' + computed.direksiCount + ' Direksi \u2022 ' + computed.bulananCount + ' Karyawan Bulanan)')
      : ('Total: ' + computed.employeeCount + ' karyawan bulanan');
  }
  if (srcEl) srcEl.textContent = 'Sumber: ' + direksiSrcStatus + ' + DataKaryawan + GJKaryBulanan + ' + absenStatus;
  if (totEl) totEl.textContent = 'Gaji Kotor: ' + formatRupiah(t.gajiKotor) + ' • Potongan: ' + formatRupiah(t.totPotongan) + ' • Gaji Bersih: ' + formatRupiah(t.gajiBersih);
  updateLaporanBulananPrintBtnVisibility();
}

function onLaporanBulananPeriodFilterChange() {
  lgbTanggalPembayaranManual = false;
  updateLaporanBulananPrintBtnVisibility();
  const bulan = (document.getElementById('filterLaporanBulananBulan') && document.getElementById('filterLaporanBulananBulan').value) || '';
  const tahun = (document.getElementById('filterLaporanBulananTahun') && document.getElementById('filterLaporanBulananTahun').value) || '';
  const tglInp = document.getElementById('lgbTanggalPembayaran');
  if (tglInp) {
    tglInp.value = getDefaultTanggalPembayaranYmd(bulan, tahun);
  }
  loadBulananData({ bulan: bulan, tahun: tahun });
}

function onLaporanBulananDateRangeFilterChange() {
  updateLaporanBulananPrintBtnVisibility();
  const startEl = document.getElementById('filterLaporanBulananStartDate');
  const endEl = document.getElementById('filterLaporanBulananEndDate');
  let startDate = startEl ? String(startEl.value || '').trim() : '';
  let endDate = endEl ? String(endEl.value || '').trim() : '';
  if (!startDate && !endDate) {
    onLaporanBulananPeriodFilterChange();
    return;
  }
  if (startDate && !endDate) {
    endDate = startDate;
    if (endEl) endEl.value = endDate;
  } else if (!startDate && endDate) {
    startDate = endDate;
    if (startEl) startEl.value = startDate;
  }
  if (startDate > endDate) {
    const tmp = startDate;
    startDate = endDate;
    endDate = tmp;
    if (startEl) startEl.value = startDate;
    if (endEl) endEl.value = endDate;
  }
  loadBulananData({ startDate: startDate, endDate: endDate });
}

function refreshLaporanBulananData() {
  lgbSavedSpreadsheetKey = '';
  updateLaporanBulananPrintBtnVisibility();
  const startEl = document.getElementById('filterLaporanBulananStartDate');
  const endEl = document.getElementById('filterLaporanBulananEndDate');
  const startDate = startEl ? String(startEl.value || '').trim() : '';
  const endDate = endEl ? String(endEl.value || '').trim() : '';
  const bulanEl = document.getElementById('filterLaporanBulananBulan');
  const tahunEl = document.getElementById('filterLaporanBulananTahun');
  let filterParams = null;
  if (startDate && endDate) {
    filterParams = { startDate: startDate, endDate: endDate };
  } else if (bulanEl && bulanEl.value) {
    filterParams = { bulan: bulanEl.value, tahun: tahunEl ? tahunEl.value : '' };
  }
  loadPerusahaanData(true);
  loadKaryawanData(false);
  loadGajiBulananMaster(true);
  loadKoreksiGajiBulanan(true);
  loadDriveGajiHarianConfig(true);
  loadBulananData(filterParams);
}

function printLaporanGajiBulanan() {
  if (!lgbSavedSpreadsheetKey || lgbSavedSpreadsheetKey !== getLgbCurrentPeriodKey()) {
    showAppAlert({
      type: 'error',
      title: 'Belum Disimpan ke Spreadsheet',
      text: 'Silakan simpan Laporan Gaji Bulanan ke Spreadsheet terlebih dahulu sebelum mencetak.'
    });
    return;
  }
  let styleEl = document.getElementById('lgbPrintPageStyle');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'lgbPrintPageStyle';
    styleEl.textContent = '@media print { @page { size: A4 landscape; margin: 6mm 6mm; } }';
    document.head.appendChild(styleEl);
  }
  document.body.classList.add('printing-laporan-bulanan');
  const cleanup = function () {
    document.body.classList.remove('printing-laporan-bulanan');
    const s = document.getElementById('lgbPrintPageStyle');
    if (s && s.parentNode) s.parentNode.removeChild(s);
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  window.print();
  setTimeout(cleanup, 1500);
}

function saveLaporanGajiBulananToSpreadsheet() {
  const empCount = Array.isArray(lastRenderedLaporanBulananRows)
    ? lastRenderedLaporanBulananRows.filter(function (r) { return r && r.type !== 'group'; }).length
    : 0;
  if (empCount === 0) {
    showAppAlert({
      type: 'error',
      title: 'Data Laporan Kosong',
      text: 'Belum ada data laporan gaji bulanan untuk disimpan. Tunggu data selesai dimuat atau klik Refresh.'
    });
    return;
  }

  const now = new Date();
  const targetBulan = (document.getElementById('filterLaporanBulananBulan') && document.getElementById('filterLaporanBulananBulan').value) || BULAN_INDO[now.getMonth()];
  const targetTahun = (document.getElementById('filterLaporanBulananTahun') && document.getElementById('filterLaporanBulananTahun').value) || String(now.getFullYear());
  // Tanggal pembayaran otomatis mengikuti tanggal saat tombol Simpan Spreadsheet diklik
  const clickTodayYmd = getDefaultTanggalPembayaranYmd();
  const tanggalPembayaran = formatTanggalPembayaranIndo(clickTodayYmd, targetBulan, targetTahun);
  const tglInpEl = document.getElementById('lgbTanggalPembayaran');
  if (tglInpEl) tglInpEl.value = clickTodayYmd;
  const tglMetaEl = document.getElementById('lgbMetaTglBayar');
  if (tglMetaEl) tglMetaEl.textContent = tanggalPembayaran;
  const companyTitle = (document.getElementById('lgbCompanyName') && document.getElementById('lgbCompanyName').textContent.trim()) || 'PT. CITRA BAHARI SHIPYARD - TEGAL';
  const dirKeuangan = (document.getElementById('lgbInputDirKeuangan') && document.getElementById('lgbInputDirKeuangan').value.trim()) || '';
  const mengetahui = (document.getElementById('lgbInputMengetahui') && document.getElementById('lgbInputMengetahui').value.trim()) || '';
  const menyetujui = (document.getElementById('lgbInputMenyetujui') && document.getElementById('lgbInputMenyetujui').value.trim()) || '';

  const folderInput = (driveGajiHarianConfig && (driveGajiHarianConfig.defaultFolderId || driveGajiHarianConfig.defaultFolderInput))
    || (document.getElementById('khDriveFolderInput') && document.getElementById('khDriveFolderInput').value.trim())
    || '';
  const folderDisplay = (driveGajiHarianConfig && driveGajiHarianConfig.defaultFolderName)
    || (folderInput ? folderInput : 'Folder Default (Gaji Karyawan Harian)');
  const monthlyFilePreview = 'Laporan Gaji Bulanan Bulan ' + targetBulan + ' ' + targetTahun;
  const sheetNamePreview = getTodayLaporanSheetNamePreview();

  const startDateVal = (document.getElementById('filterLaporanBulananStartDate') && document.getElementById('filterLaporanBulananStartDate').value) || '';
  const endDateVal = (document.getElementById('filterLaporanBulananEndDate') && document.getElementById('filterLaporanBulananEndDate').value) || '';

  const payload = {
    folderInput: folderInput,
    bulan: targetBulan,
    tahun: targetTahun,
    startDate: startDateVal,
    endDate: endDateVal,
    gajiBulanLabel: targetBulan + ' ' + targetTahun,
    tanggalPembayaran: tanggalPembayaran,
    companyTitle: companyTitle,
    rows: lastRenderedLaporanBulananRows,
    signers: {
      dirKeuangan: dirKeuangan,
      mengetahui: mengetahui,
      menyetujui: menyetujui
    },
    perusahaan: perusahaanData || {}
  };

  showAppAlert({
    type: 'confirm',
    title: 'Simpan Laporan Gaji Bulanan ke Spreadsheet?',
    text: 'Spreadsheet akan dibuat persis seperti format Daftar Gaji Karyawan (Kolom A–U, rumus SUM otomatis) di Folder Induk Google Drive.',
    summaryHtml:
      '<div><span>Folder Induk</span><strong>' + escapeHtml(folderDisplay) + '</strong></div>'
      + '<div><span>File Bulanan</span><strong>' + escapeHtml(monthlyFilePreview) + '</strong></div>'
      + '<div><span>Nama Sheet</span><strong>' + escapeHtml(sheetNamePreview) + '</strong></div>'
      + '<div><span>Gaji Bulan / Tgl Bayar</span><strong>' + escapeHtml(targetBulan + ' ' + targetTahun + ' • ' + tanggalPembayaran) + '</strong></div>'
      + '<div><span>Jumlah Karyawan</span><strong>' + escapeHtml(String(empCount)) + ' orang</strong></div>',
    confirmText: 'Ya, Simpan ke Drive',
    cancelText: 'Batal',
    onConfirm: function () {
      executeSaveLaporanGajiBulananToSpreadsheet(payload);
    }
  });
}

function executeSaveLaporanGajiBulananToSpreadsheet(payload) {
  const btn = document.getElementById('lgbSaveSheetBtn');
  if (btn) btn.disabled = true;
  showAppAlert({
    type: 'loading',
    title: 'Menyimpan Laporan Gaji Bulanan...',
    text: 'Membuat / memperbarui Spreadsheet bulan ' + (payload.bulan || '') + ' ' + (payload.tahun || '') + ' di Google Drive...'
  });

  const onSuccess = function (res) {
    if (btn) btn.disabled = false;
    if (!res || res.error) {
      const msg = (res && res.error) ? res.error : 'Gagal menyimpan laporan gaji bulanan ke Spreadsheet.';
      appAlertLocked = false;
      showAppAlert({ type: 'error', title: 'Gagal Menyimpan', text: msg });
      return;
    }
    if (res.config && typeof res.config === 'object') {
      driveGajiHarianConfig = Object.assign({ defaultFolderInput: '', byPeriod: {}, laporanByMonth: {} }, res.config);
      saveDriveConfigLocalCache(driveGajiHarianConfig);
      renderKoreksiDriveStatus();
    }
    lgbSavedSpreadsheetKey = [
      String(payload.bulan || '').trim().toLowerCase(),
      String(payload.tahun || '').trim().toLowerCase(),
      String(payload.startDate || '').trim(),
      String(payload.endDate || '').trim()
    ].join('|');
    updateLaporanBulananPrintBtnVisibility();
    appAlertLocked = false;
    const statusTitle = res.isNewSpreadsheet
      ? 'Spreadsheet Gaji Bulanan Baru Dibuat!'
      : (res.isNewSheet ? 'Sheet Baru Berhasil Ditambahkan!' : 'Sheet Laporan Gaji Bulanan Diperbarui!');
    const sheetsCount = Array.isArray(res.sheetNames) ? res.sheetNames.length : 1;
    showAppAlert({
      type: 'success',
      title: statusTitle,
      text: res.message || 'Laporan Gaji Bulanan berhasil disimpan ke Google Drive.',
      summaryHtml:
        '<div><span>Nama File</span><strong>' + escapeHtml(res.fileName || '-') + '</strong></div>'
        + '<div><span>Sheet Disimpan</span><strong>' + escapeHtml(res.sheetName || '-') + ' (' + sheetsCount + ' sheet di file ini)</strong></div>'
        + '<div><span>Folder Induk</span><strong>' + escapeHtml(res.folderName || '-') + '</strong></div>'
        + '<div style="justify-content:center; gap:8px; padding-top:4px;">'
        + (res.spreadsheetUrl ? ('<a class="kh-drive-link" href="' + escapeHtml(res.spreadsheetUrl) + '" target="_blank" rel="noopener">&#x1F4C4; Buka Sheet &#x2197;</a>') : '')
        + (res.folderUrl ? ('<a class="kh-drive-link" href="' + escapeHtml(res.folderUrl) + '" target="_blank" rel="noopener">&#x1F4C1; Buka Folder &#x2197;</a>') : '')
        + '</div>'
    });
  };

  const onFailure = function (err) {
    if (btn) btn.disabled = false;
    const msg = (err && err.message) ? err.message : String(err);
    appAlertLocked = false;
    showAppAlert({ type: 'error', title: 'Gagal Menyimpan', text: msg });
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .saveLaporanGajiBulananSpreadsheet(payload);
    return;
  }

  postKaryawanApi({ action: 'saveLaporanGajiBulananSpreadsheet', data: payload })
    .then(onSuccess)
    .catch(onFailure);
}

function refreshKoreksiHarianData() {
  const bulanEl = document.getElementById('filterKoreksiHarianBulan');
  const tahunEl = document.getElementById('filterKoreksiHarianTahun');
  const mingguEl = document.getElementById('filterKoreksiHarianMinggu');
  const filterParams = (bulanEl && bulanEl.value)
    ? { bulan: bulanEl.value, tahun: tahunEl.value, minggu: mingguEl.value }
    : null;
  loadKaryawanData(false);
  loadGajiHarianMaster(true);
  loadKoreksiGajiHarian(true);
  loadDriveGajiHarianConfig(true);
  loadData(filterParams);
}

function refreshGajiHarianData() {
  const bulanEl = document.getElementById('filterGajiHarianBulan');
  const tahunEl = document.getElementById('filterGajiHarianTahun');
  const mingguEl = document.getElementById('filterGajiHarianMinggu');
  const filterParams = (bulanEl && bulanEl.value)
    ? { bulan: bulanEl.value, tahun: tahunEl.value, minggu: mingguEl.value }
    : null;
  loadKaryawanData(false);
  loadGajiHarianMaster(true);
  loadKoreksiGajiHarian(true);
  loadData(filterParams);
}

function renderEditAbsenGrid() {
  const grid = document.getElementById('editAbsenGrid');
  if (!grid) return;

  if (!karyawanData || !Array.isArray(karyawanData.rows)) {
    grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:36px; color:#64748b;">Memuat data karyawan...</div>';
    return;
  }

  const statusFilter = document.getElementById('filterEditAbsenStatus').value.trim().toLowerCase();
  const bagianFilter = document.getElementById('filterEditAbsenBagian').value.trim().toLowerCase();
  const keyword = document.getElementById('searchEditAbsen').value.trim().toLowerCase();

  let totalBulanan = 0;
  let totalHarian = 0;
  karyawanData.rows.forEach(r => {
    const st = String(r.status || '').toLowerCase();
    if (st.indexOf('bulanan') !== -1) totalBulanan++;
    else if (st.indexOf('harian') !== -1) totalHarian++;
  });

  const filtered = karyawanData.rows
    .map((row, idx) => ({ row: row, idx: idx }))
    .filter(item => {
      const r = item.row;
      if (statusFilter && String(r.status || '').toLowerCase() !== statusFilter) return false;
      if (bagianFilter && String(r.bagian || '').toLowerCase() !== bagianFilter) return false;
      if (keyword) {
        const hay = [r.nik, r.nama, r.bagian, r.status, r.noKtp, r.noTelp, r.email, r.alamat].join(' ').toLowerCase();
        if (hay.indexOf(keyword) === -1) return false;
      }
      return true;
    });

  document.getElementById('editAbsenCounter').textContent =
    'Menampilkan ' + filtered.length + ' dari ' + karyawanData.rows.length + ' karyawan';
  document.getElementById('editAbsenBreakdown').textContent =
    'Bulanan: ' + totalBulanan + ' \u2022 Harian: ' + totalHarian;

  if (filtered.length === 0) {
    grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:40px; color:#64748b; background:#fff; border:1px solid #e2e8f0; border-radius:12px;">Tidak ada data karyawan yang sesuai filter.</div>';
    return;
  }

  grid.innerHTML = filtered.map(item => {
    const r = item.row;
    const statusLabel = r.status || '-';
    const statusCls = getStatusPillClass(r.status);
    const subLine = 'NIK: ' + (r.nik || '-') + ' \u2022 ' + (r.bagian || '-');

    return '<article class="emp-card">'
      + '<div class="emp-card-head">'
      + buildAvatarHtml(r.foto, r.nama)
      + '<div class="emp-head-text">'
      + '<div class="emp-card-name" title="' + escapeHtml(r.nama) + '">' + escapeHtml(r.nama || '-') + '</div>'
      + '<div class="emp-card-sub" title="' + escapeHtml(subLine) + '">' + escapeHtml(subLine) + '</div>'
      + '</div>'
      + '</div>'
      + '<div class="emp-card-info">'
      + '<div class="emp-info-row"><span class="emp-info-label">Status:</span><span class="emp-status-pill ' + statusCls + '">&#x2713; ' + escapeHtml(statusLabel) + '</span></div>'
      + '<div class="emp-info-row"><span class="emp-info-label">No KTP:</span><span class="emp-info-val" title="' + escapeHtml(r.noKtp) + '">' + escapeHtml(r.noKtp || '-') + '</span></div>'
      + '<div class="emp-info-row"><span class="emp-info-label">Telepon:</span><span class="emp-info-val">' + escapeHtml(r.noTelp || '-') + '</span></div>'
      + '<div class="emp-info-row"><span class="emp-info-label">Email:</span><span class="emp-info-val" title="' + escapeHtml(r.email) + '">' + escapeHtml(r.email || '-') + '</span></div>'
      + '</div>'
      + '<div class="emp-card-actions emp-card-actions-3">'
      + '<button class="emp-btn emp-btn-input" onclick="openInputAbsenForEmployee(' + item.idx + ')" title="Input data absen baru ke sheet DtAbsen">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>'
      + 'Input Absen</button>'
      + '<button class="emp-btn emp-btn-edit" onclick="openEditAbsenForEmployee(' + item.idx + ')" title="Edit data absen yang sudah ada">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>'
      + 'Edit Absen</button>'
      + '<button class="emp-btn emp-btn-view" onclick="openKaryawanViewModal(' + item.idx + ')" title="Lihat detail karyawan">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>'
      + 'Lihat</button>'
      + '</div>'
      + '</article>';
  }).join('');
}

let activeEditAbsenEmployee = null;
let activeEditAbsenRecords = [];

const BULAN_INDO = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

function initEditAbsenDateDropdowns() {
  const daySel = document.getElementById('eaPickDay');
  const monthSel = document.getElementById('eaPickMonth');
  const yearSel = document.getElementById('eaPickYear');
  if (!daySel || !monthSel || !yearSel) return;

  const now = new Date();
  if (daySel.options.length === 0) {
    let dHtml = '';
    for (let d = 1; d <= 31; d++) {
      const val = String(d).padStart(2, '0');
      dHtml += '<option value="' + val + '">' + d + '</option>';
    }
    daySel.innerHTML = dHtml;
  }
  if (monthSel.options.length === 0) {
    monthSel.innerHTML = BULAN_INDO.map((name, idx) =>
      '<option value="' + String(idx + 1).padStart(2, '0') + '">' + name + '</option>'
    ).join('');
  }
  if (yearSel.options.length === 0) {
    const curY = now.getFullYear();
    let yHtml = '';
    for (let y = curY - 2; y <= curY + 1; y++) {
      yHtml += '<option value="' + y + '">' + y + '</option>';
    }
    yearSel.innerHTML = yHtml;
  }

  daySel.value = String(now.getDate()).padStart(2, '0');
  monthSel.value = String(now.getMonth() + 1).padStart(2, '0');
  yearSel.value = String(now.getFullYear());
}

function setEditAbsenMsg(type, text) {
  const el = document.getElementById('eaStatusMsg');
  if (!el) return;
  if (!text) {
    el.className = 'ea-msg';
    el.textContent = '';
    return;
  }
  el.className = 'ea-msg show ' + (type || 'info');
  el.textContent = text;
}

function openEditAbsenForEmployee(idx) {
  if (!karyawanData || !karyawanData.rows[idx]) return;
  const r = karyawanData.rows[idx];
  activeEditAbsenEmployee = r;
  activeEditAbsenRecords = [];

  initEditAbsenDateDropdowns();

  document.getElementById('eaModalTitle').textContent = 'Edit Data Absen — ' + (r.nama || '-');
  document.getElementById('eaModalNik').textContent = 'NIK: ' + (r.nik || '-');
  document.getElementById('eaModalBagian').textContent = r.bagian || '-';
  document.getElementById('eaModalStatus').textContent = r.status || '-';

  document.getElementById('editAbsenForm').style.display = 'none';
  document.getElementById('eaMultiRecordWrap').style.display = 'none';
  document.getElementById('eaDefaultFooter').style.display = 'flex';
  setEditAbsenMsg('info', 'Pilih Tanggal, Bulan, dan Tahun yang ingin diedit lalu klik "Cari Data Absen".');

  document.getElementById('editAbsenModal').classList.remove('hidden');
}

function closeEditAbsenModal() {
  const el = document.getElementById('editAbsenModal');
  if (el) el.classList.add('hidden');
  activeEditAbsenEmployee = null;
  activeEditAbsenRecords = [];
}

function populateEditAbsenForm(rec) {
  if (!rec) return;
  document.getElementById('eaRowNumber').value = String(rec.rowNumber || '');
  document.getElementById('eaRecordId').value = rec.id || '';
  document.getElementById('eaRecordNik').value = rec.nik || '';
  document.getElementById('eaRecordTanggal').value = rec.tanggal || '';

  document.getElementById('eaRefId').textContent = rec.id || '-';
  document.getElementById('eaRefPengguna').textContent = rec.namaPengguna || '-';
  document.getElementById('eaRefNik').textContent = rec.nik || '-';
  document.getElementById('eaRefTanggal').textContent = rec.tanggal || '-';

  document.getElementById('eaLpp').value = formatTimeInputHm(rec.lemburPagi);
  document.getElementById('eaCheckIn').value = formatTimeInputHm(rec.checkIn);
  document.getElementById('eaCheckOut').value = formatTimeInputHm(rec.checkOut);
  document.getElementById('eaLps').value = formatTimeInputHm(rec.lemburSore);
  document.getElementById('eaStatusKehadiran').value = rec.statusKehadiran || '';
  document.getElementById('eaStatusTerlambat').value = rec.statusTerlambat !== '' ? rec.statusTerlambat : '';

  document.getElementById('editAbsenForm').style.display = 'block';
  document.getElementById('eaDefaultFooter').style.display = 'none';
}

function onSelectAbsenRecord() {
  const sel = document.getElementById('eaRecordSelect');
  const idx = parseInt(sel.value, 10);
  if (!isNaN(idx) && activeEditAbsenRecords[idx]) {
    populateEditAbsenForm(activeEditAbsenRecords[idx]);
  }
}

function handleAbsenSearchResult(res) {
  const btn = document.getElementById('eaSearchBtn');
  if (btn) btn.disabled = false;

  if (!res || res.error) {
    document.getElementById('editAbsenForm').style.display = 'none';
    document.getElementById('eaMultiRecordWrap').style.display = 'none';
    document.getElementById('eaDefaultFooter').style.display = 'flex';
    setEditAbsenMsg('error', (res && res.error) || 'Gagal mencari data pada sheet DtAbsen.');
    return;
  }

  const records = Array.isArray(res.records) ? res.records : [];
  activeEditAbsenRecords = records;

  if (records.length === 0) {
    document.getElementById('editAbsenForm').style.display = 'none';
    document.getElementById('eaMultiRecordWrap').style.display = 'none';
    document.getElementById('eaDefaultFooter').style.display = 'flex';
    setEditAbsenMsg('error', 'Data absen tidak ditemukan pada sheet DtAbsen untuk NIK "' + (res.nik || '-') + '" pada tanggal ' + (res.tanggal || '-') + '.');
    return;
  }

  if (records.length > 1) {
    const sel = document.getElementById('eaRecordSelect');
    sel.innerHTML = records.map((rec, i) =>
      '<option value="' + i + '">' + escapeHtml(rec.id + ' (Baris ' + rec.rowNumber + ' • CIN: ' + (rec.checkIn || '-') + ' • COT: ' + (rec.checkOut || '-') + ')') + '</option>'
    ).join('');
    document.getElementById('eaMultiRecordWrap').style.display = 'flex';
  } else {
    document.getElementById('eaMultiRecordWrap').style.display = 'none';
  }

  setEditAbsenMsg('', '');
  populateEditAbsenForm(records[0]);
}

function searchAbsenForEdit() {
  if (!activeEditAbsenEmployee || !activeEditAbsenEmployee.nik) {
    setEditAbsenMsg('error', 'NIK karyawan kosong, tidak dapat mencari data di DtAbsen.');
    return;
  }
  const d = document.getElementById('eaPickDay').value;
  const m = document.getElementById('eaPickMonth').value;
  const y = document.getElementById('eaPickYear').value;
  const tanggalYmd = y + '-' + m + '-' + d;

  const btn = document.getElementById('eaSearchBtn');
  btn.disabled = true;
  setEditAbsenMsg('info', 'Mencari data absen di sheet DtAbsen untuk tanggal ' + tanggalYmd + '...');
  document.getElementById('editAbsenForm').style.display = 'none';
  document.getElementById('eaMultiRecordWrap').style.display = 'none';
  document.getElementById('eaDefaultFooter').style.display = 'flex';

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(handleAbsenSearchResult)
      .withFailureHandler(function (err) {
        btn.disabled = false;
        setEditAbsenMsg('error', 'Terjadi kesalahan: ' + (err && err.message ? err.message : err));
      })
      .getAbsenByNikDate(activeEditAbsenEmployee.nik, tanggalYmd);
    return;
  }

  const paramsObj = { api: 'absenDetail', nik: activeEditAbsenEmployee.nik, tanggal: tanggalYmd, _t: String(Date.now()) };
  const params = new URLSearchParams(paramsObj);
  const separator = API_URL.indexOf('?') === -1 ? '?' : '&';
  fetch(API_URL + separator + params.toString(), { method: 'GET', redirect: 'follow' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .catch(function () {
      return fetchJsonp(API_URL, paramsObj);
    })
    .then(handleAbsenSearchResult)
    .catch(function (err) {
      btn.disabled = false;
      setEditAbsenMsg('error', 'Gagal mencari data DtAbsen: ' + (err && err.message ? err.message : err));
    });
}

function submitEditAbsenForm(event) {
  event.preventDefault();
  const payload = {
    rowNumber: document.getElementById('eaRowNumber').value,
    id: document.getElementById('eaRecordId').value,
    nik: document.getElementById('eaRecordNik').value,
    tanggal: document.getElementById('eaRecordTanggal').value,
    lemburPagi: document.getElementById('eaLpp').value.trim(),
    checkIn: document.getElementById('eaCheckIn').value.trim(),
    checkOut: document.getElementById('eaCheckOut').value.trim(),
    lemburSore: document.getElementById('eaLps').value.trim(),
    statusKehadiran: document.getElementById('eaStatusKehadiran').value.trim(),
    statusTerlambat: document.getElementById('eaStatusTerlambat').value.trim()
  };

  const saveBtn = document.getElementById('eaSaveBtn');
  saveBtn.disabled = true;
  setEditAbsenMsg('info', 'Menyimpan perubahan ke sheet DtAbsen...');

  const onSuccess = function (res) {
    saveBtn.disabled = false;
    if (!res || res.error) {
      setEditAbsenMsg('error', (res && res.error) || 'Gagal menyimpan perubahan data absen.');
      return;
    }
    if (res.updated && Array.isArray(res.updated.records) && res.updated.records.length > 0) {
      activeEditAbsenRecords = res.updated.records;
      const curRec = res.updated.records.find(r => r.id === payload.id) || res.updated.records[0];
      populateEditAbsenForm(curRec);
    }
    setEditAbsenMsg('success', res.message || 'Data absen berhasil diperbarui di sheet DtAbsen.');
  };

  const onFailure = function (err) {
    saveBtn.disabled = false;
    setEditAbsenMsg('error', 'Gagal menyimpan: ' + (err && err.message ? err.message : err));
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .updateAbsenRecord(payload);
    return;
  }

  postKaryawanApi({ action: 'updateAbsen', data: payload })
    .then(onSuccess)
    .catch(onFailure);
}

/* ==================== INPUT DATA ABSEN BARU (DtAbsen) ==================== */
let activeInputAbsenEmployee = null;
let activeInputAbsenEmpIdx = null;
let pendingDuplicateAbsenRes = null;
let iaNextIdReqSeq = 0;

const HARI_INDO_LIST = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

function buildAbsenIdPrefixPreview(d, m, y) {
  const dd = String(d || '01').padStart(2, '0');
  const mm = String(m || '01').padStart(2, '0');
  const yy = String(y || '').slice(-2);
  return 'AB-' + dd + mm + yy + '-......';
}

function refreshPreviewAbsenId() {
  const idEl = document.getElementById('iaRefId');
  const dayEl = document.getElementById('iaPickDay');
  const monthEl = document.getElementById('iaPickMonth');
  const yearEl = document.getElementById('iaPickYear');
  if (!idEl || !dayEl || !monthEl || !yearEl) return;

  const d = dayEl.value;
  const m = monthEl.value;
  const y = yearEl.value;
  const tanggalYmd = y + '-' + m + '-' + d;
  idEl.textContent = buildAbsenIdPrefixPreview(d, m, y);

  const reqToken = ++iaNextIdReqSeq;
  const applyId = function (res) {
    if (reqToken !== iaNextIdReqSeq) return;
    if (res && res.id) idEl.textContent = res.id;
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(applyId)
      .getNextAbsenId(tanggalYmd);
    return;
  }

  const paramsObj = { api: 'nextAbsenId', tanggal: tanggalYmd, _t: String(Date.now()) };
  const params = new URLSearchParams(paramsObj);
  const separator = API_URL.indexOf('?') === -1 ? '?' : '&';
  fetch(API_URL + separator + params.toString(), { method: 'GET', redirect: 'follow' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .catch(function () {
      return fetchJsonp(API_URL, paramsObj);
    })
    .then(applyId)
    .catch(function () { /* biarkan pratinjau prefix */ });
}

function syncInputAbsenDayOptions() {
  const daySel = document.getElementById('iaPickDay');
  const monthSel = document.getElementById('iaPickMonth');
  const yearSel = document.getElementById('iaPickYear');
  if (!daySel || !monthSel || !yearSel) return;

  const mo = parseInt(monthSel.value, 10) || 1;
  const yr = parseInt(yearSel.value, 10) || new Date().getFullYear();
  const maxDays = new Date(yr, mo, 0).getDate();
  const prevDay = parseInt(daySel.value, 10) || new Date().getDate();

  let dHtml = '';
  for (let d = 1; d <= maxDays; d++) {
    const val = String(d).padStart(2, '0');
    dHtml += '<option value="' + val + '">' + d + '</option>';
  }
  daySel.innerHTML = dHtml;
  daySel.value = String(Math.min(prevDay, maxDays)).padStart(2, '0');
}

function initInputAbsenDateDropdowns() {
  const daySel = document.getElementById('iaPickDay');
  const monthSel = document.getElementById('iaPickMonth');
  const yearSel = document.getElementById('iaPickYear');
  if (!daySel || !monthSel || !yearSel) return;

  const now = new Date();
  if (monthSel.options.length === 0) {
    monthSel.innerHTML = BULAN_INDO.map((name, idx) =>
      '<option value="' + String(idx + 1).padStart(2, '0') + '">' + name + '</option>'
    ).join('');
  }
  if (yearSel.options.length === 0) {
    const curY = now.getFullYear();
    let yHtml = '';
    for (let y = curY - 2; y <= curY + 1; y++) {
      yHtml += '<option value="' + y + '">' + y + '</option>';
    }
    yearSel.innerHTML = yHtml;
  }

  monthSel.value = String(now.getMonth() + 1).padStart(2, '0');
  yearSel.value = String(now.getFullYear());
  syncInputAbsenDayOptions();
  daySel.value = String(now.getDate()).padStart(2, '0');
  updateInputAbsenDayBadge();
}

function getSelectedInputAbsenDateObj() {
  const d = parseInt(document.getElementById('iaPickDay').value, 10);
  const m = parseInt(document.getElementById('iaPickMonth').value, 10);
  const y = parseInt(document.getElementById('iaPickYear').value, 10);
  if (!d || !m || !y) return null;
  return new Date(y, m - 1, d);
}

function updateInputAbsenDayBadge() {
  const badge = document.getElementById('iaDayNameBadge');
  if (!badge) return;
  const dt = getSelectedInputAbsenDateObj();
  if (!dt) {
    badge.textContent = '-';
    return;
  }
  const hari = HARI_INDO_LIST[dt.getDay()];
  const blnShort = BULAN_INDO[dt.getMonth()].slice(0, 3);
  badge.textContent = hari + ', ' + String(dt.getDate()).padStart(2, '0') + ' ' + blnShort + ' ' + dt.getFullYear();
}

function onInputAbsenMonthYearChange() {
  syncInputAbsenDayOptions();
  onInputAbsenDateChange();
}

function isInputAbsenDateHolidayOrSunday(dt) {
  // HM 1,5 pada Hari Minggu / Libur Nasional telah digantikan ke kolom LBR (12 jam), sehingga default status input tetap '1'
  return false;
}

function onInputAbsenDateChange() {
  updateInputAbsenDayBadge();
  refreshPreviewAbsenId();
  pendingDuplicateAbsenRes = null;
  const dupWrap = document.getElementById('iaDuplicateWrap');
  if (dupWrap) dupWrap.style.display = 'none';
  setInputAbsenMsg('', '');

  const stInput = document.getElementById('iaStatusKehadiran');
  const dt = getSelectedInputAbsenDateObj();
  if (stInput && dt && (stInput.value === '1' || stInput.value === '1,5')) {
    stInput.value = isInputAbsenDateHolidayOrSunday(dt) ? '1,5' : '1';
  }
}

function setInputAbsenMsg(type, text) {
  const el = document.getElementById('iaStatusMsg');
  if (!el) return;
  if (!text) {
    el.className = 'ea-msg';
    el.textContent = '';
    return;
  }
  el.className = 'ea-msg show ' + (type || 'info');
  el.textContent = text;
}

function onInputAbsenCheckInChange() {
  const cinVal = document.getElementById('iaCheckIn').value.trim();
  const telatInput = document.getElementById('iaStatusTerlambat');
  const stInput = document.getElementById('iaStatusKehadiran');
  if (!cinVal) {
    if (telatInput) telatInput.value = '0';
    return;
  }
  const parts = cinVal.split(':');
  if (parts.length >= 2) {
    const hh = parseInt(parts[0], 10);
    const mm = parseInt(parts[1], 10);
    if (!isNaN(hh) && !isNaN(mm)) {
      const lateMinutes = Math.max(0, (hh * 60 + mm) - (8 * 60));
      if (telatInput) telatInput.value = String(lateMinutes);
    }
  }
  if (stInput && !stInput.value.trim()) {
    const dt = getSelectedInputAbsenDateObj();
    stInput.value = isInputAbsenDateHolidayOrSunday(dt) ? '1,5' : '1';
  }
}

function applyInputAbsenPreset(preset) {
  const lppEl = document.getElementById('iaLpp');
  const cinEl = document.getElementById('iaCheckIn');
  const cotEl = document.getElementById('iaCheckOut');
  const lpsEl = document.getElementById('iaLps');
  const stEl = document.getElementById('iaStatusKehadiran');
  const tlEl = document.getElementById('iaStatusTerlambat');
  const dt = getSelectedInputAbsenDateObj();
  const defaultSh = isInputAbsenDateHolidayOrSunday(dt) ? '1,5' : '1';

  if (preset === 'hadir_normal') {
    cinEl.value = '08:00';
    cotEl.value = '16:00';
    stEl.value = defaultSh;
    tlEl.value = '0';
  } else if (preset === '1' || preset === '1,5' || preset === '0,5' || preset === 'Lembur Pagi') {
    stEl.value = preset;
  } else {
    // Tidak hadir (Izin / Sakit / Alpha / Cuti): kosongkan jam & terlambat 0
    lppEl.value = '';
    cinEl.value = '';
    cotEl.value = '';
    lpsEl.value = '';
    stEl.value = preset;
    tlEl.value = '0';
  }
}

function openInputAbsenForEmployee(idx) {
  if (!karyawanData || !karyawanData.rows[idx]) return;
  const r = karyawanData.rows[idx];
  activeInputAbsenEmployee = r;
  activeInputAbsenEmpIdx = idx;
  pendingDuplicateAbsenRes = null;

  initInputAbsenDateDropdowns();

  const pengabsen = (currentUser && (currentUser.nama || currentUser.username)) ? (currentUser.nama || currentUser.username) : 'Admin';
  const dt = getSelectedInputAbsenDateObj();

  document.getElementById('iaModalTitle').textContent = 'Input Data Absen — ' + (r.nama || '-');
  document.getElementById('iaModalNik').textContent = 'NIK: ' + (r.nik || '-');
  document.getElementById('iaModalBagian').textContent = r.bagian || '-';
  document.getElementById('iaModalStatus').textContent = r.status || '-';

  refreshPreviewAbsenId();
  document.getElementById('iaRefPengguna').textContent = pengabsen;
  document.getElementById('iaRefNik').textContent = r.nik || '-';
  document.getElementById('iaRefNama').textContent = r.nama || '-';

  document.getElementById('iaLpp').value = '';
  document.getElementById('iaCheckIn').value = '';
  document.getElementById('iaCheckOut').value = '';
  document.getElementById('iaLps').value = '';
  document.getElementById('iaStatusKehadiran').value = isInputAbsenDateHolidayOrSunday(dt) ? '1,5' : '1';
  document.getElementById('iaStatusTerlambat').value = '0';

  document.getElementById('iaDuplicateWrap').style.display = 'none';
  document.getElementById('iaSaveBtn').disabled = false;
  setInputAbsenMsg('info', 'Pilih tanggal dan isi jam absen / status kehadiran untuk disimpan ke sheet DtAbsen.');

  document.getElementById('inputAbsenModal').classList.remove('hidden');
}

function closeInputAbsenModal() {
  const el = document.getElementById('inputAbsenModal');
  if (el) el.classList.add('hidden');
  activeInputAbsenEmployee = null;
  activeInputAbsenEmpIdx = null;
  pendingDuplicateAbsenRes = null;
}

function switchInputToEditAbsen() {
  if (activeInputAbsenEmpIdx === null || !karyawanData || !karyawanData.rows[activeInputAbsenEmpIdx]) return;
  const empIdx = activeInputAbsenEmpIdx;
  const dupRes = pendingDuplicateAbsenRes;
  const d = document.getElementById('iaPickDay').value;
  const m = document.getElementById('iaPickMonth').value;
  const y = document.getElementById('iaPickYear').value;

  closeInputAbsenModal();
  openEditAbsenForEmployee(empIdx);

  const eaDay = document.getElementById('eaPickDay');
  const eaMonth = document.getElementById('eaPickMonth');
  const eaYear = document.getElementById('eaPickYear');
  if (eaDay) eaDay.value = d;
  if (eaMonth) eaMonth.value = m;
  if (eaYear) eaYear.value = y;

  if (dupRes && Array.isArray(dupRes.records) && dupRes.records.length > 0) {
    handleAbsenSearchResult(dupRes);
  } else {
    searchAbsenForEdit();
  }
}

function submitInputAbsenForm(event) {
  event.preventDefault();
  if (!activeInputAbsenEmployee || !activeInputAbsenEmployee.nik) {
    setInputAbsenMsg('error', 'NIK karyawan kosong, tidak dapat menginput absen ke DtAbsen.');
    return;
  }

  const d = document.getElementById('iaPickDay').value;
  const m = document.getElementById('iaPickMonth').value;
  const y = document.getElementById('iaPickYear').value;
  const tanggalYmd = y + '-' + m + '-' + d;
  const pengabsen = (currentUser && (currentUser.nama || currentUser.username)) ? (currentUser.nama || currentUser.username) : 'Admin';

  const payload = {
    id: document.getElementById('iaRefId').textContent.trim(),
    namaPengguna: pengabsen,
    nik: activeInputAbsenEmployee.nik,
    nama: activeInputAbsenEmployee.nama || '',
    status: activeInputAbsenEmployee.status || '',
    bagian: activeInputAbsenEmployee.bagian || '',
    tanggal: tanggalYmd,
    lemburPagi: document.getElementById('iaLpp').value.trim(),
    checkIn: document.getElementById('iaCheckIn').value.trim(),
    checkOut: document.getElementById('iaCheckOut').value.trim(),
    lemburSore: document.getElementById('iaLps').value.trim(),
    statusKehadiran: document.getElementById('iaStatusKehadiran').value.trim(),
    statusTerlambat: document.getElementById('iaStatusTerlambat').value.trim()
  };

  const saveBtn = document.getElementById('iaSaveBtn');
  saveBtn.disabled = true;
  pendingDuplicateAbsenRes = null;
  document.getElementById('iaDuplicateWrap').style.display = 'none';
  setInputAbsenMsg('info', 'Memeriksa duplikat & menyimpan data absen baru ke sheet DtAbsen...');

  const onSuccess = function (res) {
    saveBtn.disabled = false;
    if (res && res.duplicate) {
      pendingDuplicateAbsenRes = res;
      setInputAbsenMsg('warn', res.error || 'Data absen pada tanggal tersebut sudah ada di DtAbsen.');
      document.getElementById('iaDuplicateWrap').style.display = 'block';
      return;
    }
    if (!res || res.error) {
      setInputAbsenMsg('error', (res && res.error) || 'Gagal menyimpan data absen baru.');
      return;
    }
    setInputAbsenMsg('success', res.message || 'Data absen baru berhasil disimpan ke sheet DtAbsen.');
    if (res.nextId) {
      document.getElementById('iaRefId').textContent = res.nextId;
    } else {
      refreshPreviewAbsenId();
    }
  };

  const onFailure = function (err) {
    saveBtn.disabled = false;
    setInputAbsenMsg('error', 'Gagal menyimpan: ' + (err && err.message ? err.message : err));
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .createAbsenRecord(payload);
    return;
  }

  postKaryawanApi({ action: 'createAbsen', data: payload })
    .then(onSuccess)
    .catch(onFailure);
}

function renderKaryawanGrid() {
  const grid = document.getElementById('karyawanGrid');
  if (!grid) return;

  if (!karyawanData || !Array.isArray(karyawanData.rows)) {
    grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:36px; color:#64748b;">Memuat data karyawan...</div>';
    return;
  }

  const statusFilter = document.getElementById('filterKaryawanStatus').value.trim().toLowerCase();
  const bagianFilter = document.getElementById('filterKaryawanBagian').value.trim().toLowerCase();
  const keyword = document.getElementById('searchKaryawan').value.trim().toLowerCase();

  let totalBulanan = 0;
  let totalHarian = 0;
  karyawanData.rows.forEach(r => {
    const st = String(r.status || '').toLowerCase();
    if (st.indexOf('bulanan') !== -1) totalBulanan++;
    else if (st.indexOf('harian') !== -1) totalHarian++;
  });

  const filtered = karyawanData.rows
    .map((row, idx) => ({ row: row, idx: idx }))
    .filter(item => {
      const r = item.row;
      if (statusFilter && String(r.status || '').toLowerCase() !== statusFilter) return false;
      if (bagianFilter && String(r.bagian || '').toLowerCase() !== bagianFilter) return false;
      if (keyword) {
        const hay = [r.nik, r.nama, r.bagian, r.status, r.noKtp, r.noTelp, r.email, r.alamat].join(' ').toLowerCase();
        if (hay.indexOf(keyword) === -1) return false;
      }
      return true;
    });

  document.getElementById('karyawanCounter').textContent =
    'Menampilkan ' + filtered.length + ' dari ' + karyawanData.rows.length + ' karyawan';
  document.getElementById('karyawanBreakdown').textContent =
    'Bulanan: ' + totalBulanan + ' \u2022 Harian: ' + totalHarian;

  if (filtered.length === 0) {
    grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:40px; color:#64748b; background:#fff; border:1px solid #e2e8f0; border-radius:12px;">Tidak ada data karyawan yang sesuai filter.</div>';
    return;
  }

  grid.innerHTML = filtered.map(item => {
    const r = item.row;
    const statusLabel = r.status || '-';
    const statusCls = getStatusPillClass(r.status);
    const subLine = 'NIK: ' + (r.nik || '-') + ' \u2022 ' + (r.bagian || '-');
    const nikRaw = String(r.nik || '').trim();
    const qrPrimary = nikRaw ? ('https://api.qrserver.com/v1/create-qr-code/?size=120x120&margin=4&data=' + encodeURIComponent(nikRaw)) : '';
    const qrFallback = nikRaw ? ('https://quickchart.io/qr?size=120&margin=2&text=' + encodeURIComponent(nikRaw)) : '';
    const qrCardHtml = nikRaw
      ? '<div style="flex-shrink:0; background:#ffffff; border:1px solid #e2e8f0; border-radius:9px; padding:4px; text-align:center; align-self:center;" title="QR NIK: ' + escapeHtml(nikRaw) + '">'
      + '<img src="' + escapeHtml(qrPrimary) + '" alt="QR ' + escapeHtml(nikRaw) + '" width="58" height="58" loading="lazy" style="display:block; border-radius:4px;" '
      + 'onerror="if(!this.dataset.fb){this.dataset.fb=1;this.src=\'' + escapeHtml(qrFallback) + '\';}" />'
      + '</div>'
      : '';

    return '<article class="emp-card">'
      + '<div class="emp-card-head">'
      + buildAvatarHtml(r.foto, r.nama)
      + '<div class="emp-head-text">'
      + '<div class="emp-card-name" title="' + escapeHtml(r.nama) + '">' + escapeHtml(r.nama || '-') + '</div>'
      + '<div class="emp-card-sub" title="' + escapeHtml(subLine) + '">' + escapeHtml(subLine) + '</div>'
      + '</div>'
      + '</div>'
      + '<div style="display:flex; align-items:center; justify-content:space-between; gap:10px; min-width:0;">'
      + '<div class="emp-card-info" style="flex:1; min-width:0;">'
      + '<div class="emp-info-row"><span class="emp-info-label">Status:</span><span class="emp-status-pill ' + statusCls + '">&#x2713; ' + escapeHtml(statusLabel) + '</span></div>'
      + '<div class="emp-info-row"><span class="emp-info-label">No KTP:</span><span class="emp-info-val" title="' + escapeHtml(r.noKtp) + '">' + escapeHtml(r.noKtp || '-') + '</span></div>'
      + '<div class="emp-info-row"><span class="emp-info-label">Telepon:</span><span class="emp-info-val">' + escapeHtml(r.noTelp || '-') + '</span></div>'
      + '<div class="emp-info-row"><span class="emp-info-label">Email:</span><span class="emp-info-val" title="' + escapeHtml(r.email) + '">' + escapeHtml(r.email || '-') + '</span></div>'
      + '</div>'
      + qrCardHtml
      + '</div>'
      + '<div class="emp-card-actions">'
      + '<button class="emp-btn emp-btn-view" onclick="openKaryawanViewModal(' + item.idx + ')">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>'
      + 'Lihat</button>'
      + '</div>'
      + '</article>';
  }).join('');
}

function openKaryawanViewModal(idx) {
  if (!karyawanData || !karyawanData.rows[idx]) return;
  const r = karyawanData.rows[idx];
  const statusCls = getStatusPillClass(r.status);

  document.getElementById('kvModalTitle').textContent = r.nama || 'Detail Karyawan';
  document.getElementById('kvModalNik').textContent = 'NIK: ' + (r.nik || '-');
  document.getElementById('kvModalBagian').textContent = r.bagian || '-';

  const ttl = [r.tempatLahir, r.tglLahir].filter(Boolean).join(', ') || '-';
  const nikRaw = String(r.nik || '').trim();
  const qrPrimary = nikRaw ? ('https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=6&data=' + encodeURIComponent(nikRaw)) : '';
  const qrFallback = nikRaw ? ('https://quickchart.io/qr?size=160&margin=2&text=' + encodeURIComponent(nikRaw)) : '';
  const qrBoxHtml = nikRaw
    ? '<div style="margin-left:auto; flex-shrink:0; background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; padding:6px 8px; text-align:center; box-shadow:0 2px 6px rgba(15,23,42,0.06);">'
    + '<img src="' + escapeHtml(qrPrimary) + '" alt="QR NIK ' + escapeHtml(nikRaw) + '" width="82" height="82" style="display:block; margin:0 auto; border-radius:4px;" '
    + 'onerror="if(!this.dataset.fb){this.dataset.fb=1;this.src=\'' + escapeHtml(qrFallback) + '\';}" />'
    + '<div style="font-size:10px; font-weight:700; color:#334155; margin-top:3px; letter-spacing:0.3px;">' + escapeHtml(nikRaw) + '</div>'
    + '</div>'
    : '';

  document.getElementById('kvModalBody').innerHTML =
    '<div class="emp-detail-hero" style="flex-wrap:wrap;">'
    + buildAvatarHtml(r.foto, r.nama)
    + '<div style="flex:1; min-width:160px;">'
    + '<div style="font-size:17px; font-weight:700; color:#0f172a;">' + escapeHtml(r.nama || '-') + '</div>'
    + '<div style="font-size:12.5px; color:#64748b; margin-top:2px;">NIK: ' + escapeHtml(r.nik || '-') + ' &bull; ' + escapeHtml(r.bagian || '-') + '</div>'
    + '<div style="margin-top:6px;"><span class="emp-status-pill ' + statusCls + '">&#x2713; ' + escapeHtml(r.status || '-') + '</span></div>'
    + '</div>'
    + qrBoxHtml
    + '</div>'
    + '<div class="emp-detail-grid">'
    + '<div class="emp-detail-item"><div class="lbl">No KTP</div><div class="val">' + escapeHtml(r.noKtp || '-') + '</div></div>'
    + '<div class="emp-detail-item"><div class="lbl">No Telepon</div><div class="val">' + escapeHtml(r.noTelp || '-') + '</div></div>'
    + '<div class="emp-detail-item"><div class="lbl">Email</div><div class="val">' + escapeHtml(r.email || '-') + '</div></div>'
    + '<div class="emp-detail-item"><div class="lbl">Tanggal Masuk</div><div class="val">' + escapeHtml(r.tglMasuk || '-') + '</div></div>'
    + '<div class="emp-detail-item full-span"><div class="lbl">Tempat, Tanggal Lahir</div><div class="val">' + escapeHtml(ttl) + '</div></div>'
    + '<div class="emp-detail-item full-span"><div class="lbl">Alamat</div><div class="val">' + escapeHtml(r.alamat || '-') + '</div></div>'
    + '</div>';

  document.getElementById('karyawanViewModal').classList.remove('hidden');
}

function closeKaryawanViewModal() {
  const el = document.getElementById('karyawanViewModal');
  if (el) el.classList.add('hidden');
}

function openKaryawanFormModal(idx) {
  const isEdit = idx !== null && idx !== undefined && karyawanData && karyawanData.rows[idx];
  const r = isEdit ? karyawanData.rows[idx] : {};

  document.getElementById('kfModalTitle').textContent = isEdit ? ('Edit Karyawan — ' + (r.nama || '')) : 'Tambah Karyawan Baru';
  document.getElementById('kfRowNumber').value = isEdit ? String(r.rowNumber || '') : '';
  document.getElementById('kfNik').value = r.nik || '';
  document.getElementById('kfNama').value = r.nama || '';
  document.getElementById('kfBagian').value = r.bagian || '';
  document.getElementById('kfNoKtp').value = r.noKtp || '';
  document.getElementById('kfNoTelp').value = r.noTelp || '';
  document.getElementById('kfEmail').value = r.email || '';
  document.getElementById('kfTglMasuk').value = r.tglMasuk || '';
  document.getElementById('kfTempatLahir').value = r.tempatLahir || '';
  document.getElementById('kfTglLahir').value = r.tglLahir || '';
  document.getElementById('kfFoto').value = r.foto || '';
  document.getElementById('kfAlamat').value = r.alamat || '';

  const statusSel = document.getElementById('kfStatus');
  const stVal = r.status || 'Bulanan';
  if (!Array.from(statusSel.options).some(o => o.value === stVal)) {
    const opt = document.createElement('option');
    opt.value = stVal;
    opt.textContent = stVal;
    statusSel.appendChild(opt);
  }
  statusSel.value = stVal;

  document.getElementById('karyawanFormModal').classList.remove('hidden');
}

function closeKaryawanFormModal() {
  const el = document.getElementById('karyawanFormModal');
  if (el) el.classList.add('hidden');
}

function onKaryawanModalBackdrop(event, modalId) {
  if (event.target && event.target.id === modalId) {
    if (modalId === 'karyawanViewModal') closeKaryawanViewModal();
    if (modalId === 'karyawanFormModal') closeKaryawanFormModal();
    if (modalId === 'editAbsenModal') closeEditAbsenModal();
    if (modalId === 'inputAbsenModal') closeInputAbsenModal();
    if (modalId === 'penggunaFormModal') closePenggunaFormModal();
    if (modalId === 'gajiHarianSlipModal') closeGajiHarianSlipModal();
    if (modalId === 'gajiHarianEditModal') closeGajiHarianEditModal();
    if (modalId === 'gajiHarianViewModal') closeGajiHarianViewModal();
    if (modalId === 'gajiBulananEditModal') closeGajiBulananEditModal();
    if (modalId === 'gajiBulananViewModal') closeGajiBulananViewModal();
    if (modalId === 'koreksiGajiHarianModal') closeKoreksiGajiHarianModal();
    if (modalId === 'koreksiGajiBulananModal') closeKoreksiGajiBulananModal();
    if (modalId === 'driveFolderPickerModal') closeDriveFolderPickerModal();
    if (modalId === 'shortcutHelpModal') closeShortcutHelpModal();
  }
}

function loadKaryawanData(showLoader) {
  karyawanDataLoading = true;
  if (showLoader !== false) {
    setLoading(true, 'Memuat data dari sheet DataKaryawan...');
  }

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(function (data) {
        karyawanDataLoading = false;
        setLoading(false);
        renderKaryawanAll(data);
      })
      .withFailureHandler(function (err) {
        karyawanDataLoading = false;
        setLoading(false);
        showError('Gagal memuat DataKaryawan: ' + (err && err.message ? err.message : err));
      })
      .getKaryawanData();
    return;
  }

  const paramsObj = { api: 'karyawan', _t: String(Date.now()) };
  const params = new URLSearchParams(paramsObj);
  const separator = API_URL.indexOf('?') === -1 ? '?' : '&';
  fetch(API_URL + separator + params.toString(), { method: 'GET', redirect: 'follow' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .catch(function () {
      return fetchJsonp(API_URL, paramsObj);
    })
    .then(function (data) {
      karyawanDataLoading = false;
      setLoading(false);
      renderKaryawanAll(data);
    })
    .catch(function (err) {
      karyawanDataLoading = false;
      setLoading(false);
      showError('Gagal memuat DataKaryawan: ' + (err && err.message ? err.message : err) + ' — Pastikan Code.gs terbaru sudah di-deploy sebagai New version.');
    });
}

function postKaryawanApi(bodyObj) {
  return fetch(API_URL, {
    method: 'POST',
    redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(bodyObj)
  }).then(function (res) {
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  });
}

function submitKaryawanForm(event) {
  event.preventDefault();
  const payload = {
    rowNumber: document.getElementById('kfRowNumber').value || null,
    nik: document.getElementById('kfNik').value.trim(),
    nama: document.getElementById('kfNama').value.trim(),
    alamat: document.getElementById('kfAlamat').value.trim(),
    status: document.getElementById('kfStatus').value.trim(),
    bagian: document.getElementById('kfBagian').value.trim(),
    noKtp: document.getElementById('kfNoKtp').value.trim(),
    noTelp: document.getElementById('kfNoTelp').value.trim(),
    email: document.getElementById('kfEmail').value.trim(),
    tglMasuk: document.getElementById('kfTglMasuk').value.trim(),
    tempatLahir: document.getElementById('kfTempatLahir').value.trim(),
    tglLahir: document.getElementById('kfTglLahir').value.trim(),
    foto: document.getElementById('kfFoto').value.trim()
  };

  const btn = document.getElementById('kfSubmitBtn');
  btn.disabled = true;
  setLoading(true, 'Menyimpan data karyawan ke Google Sheets...');

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(function (data) {
        btn.disabled = false;
        setLoading(false);
        closeKaryawanFormModal();
        renderKaryawanAll(data);
      })
      .withFailureHandler(function (err) {
        btn.disabled = false;
        setLoading(false);
        showError('Gagal menyimpan DataKaryawan: ' + (err && err.message ? err.message : err));
      })
      .saveKaryawan(payload);
    return;
  }

  postKaryawanApi({ action: 'saveKaryawan', data: payload })
    .then(function (data) {
      btn.disabled = false;
      setLoading(false);
      closeKaryawanFormModal();
      renderKaryawanAll(data);
    })
    .catch(function (err) {
      btn.disabled = false;
      setLoading(false);
      showError('Gagal menyimpan DataKaryawan: ' + (err && err.message ? err.message : err));
    });
}

function confirmDeleteKaryawan(idx) {
  if (!karyawanData || !karyawanData.rows[idx]) return;
  const r = karyawanData.rows[idx];
  if (!confirm('Yakin ingin menghapus data karyawan "' + (r.nama || r.nik) + '" dari sheet DataKaryawan?')) {
    return;
  }
  setLoading(true, 'Menghapus data karyawan...');

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(function (data) {
        setLoading(false);
        renderKaryawanAll(data);
      })
      .withFailureHandler(function (err) {
        setLoading(false);
        showError('Gagal menghapus DataKaryawan: ' + (err && err.message ? err.message : err));
      })
      .deleteKaryawan(r.rowNumber);
    return;
  }

  postKaryawanApi({ action: 'deleteKaryawan', rowNumber: r.rowNumber })
    .then(function (data) {
      setLoading(false);
      renderKaryawanAll(data);
    })
    .catch(function (err) {
      setLoading(false);
      showError('Gagal menghapus DataKaryawan: ' + (err && err.message ? err.message : err));
    });
}

function fetchJsonp(baseUrl, paramsObj) {
  return new Promise(function (resolve, reject) {
    const cbName = '__absenCb_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
    const params = new URLSearchParams(paramsObj);
    params.set('callback', cbName);
    const separator = baseUrl.indexOf('?') === -1 ? '?' : '&';
    const script = document.createElement('script');
    let finished = false;

    const cleanup = function () {
      if (script.parentNode) script.parentNode.removeChild(script);
      try { delete window[cbName]; } catch (e) { window[cbName] = undefined; }
    };

    const timer = setTimeout(function () {
      if (finished) return;
      finished = true;
      cleanup();
      reject(new Error('Timeout (JSONP). Pastikan Code.gs terbaru sudah di-deploy sebagai New version.'));
    }, 20000);

    window[cbName] = function (data) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      cleanup();
      resolve(data);
    };

    script.onerror = function () {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      cleanup();
      reject(new Error('Gagal memuat script API. Pastikan Code.gs terbaru sudah di-deploy sebagai New version dengan akses "Anyone".'));
    };

    script.src = baseUrl + separator + params.toString();
    document.body.appendChild(script);
  });
}

function loadData(filterParams) {
  setLoading(true, filterParams ? 'Memperbarui periode absensi...' : 'Memuat data absensi dari Google Sheets...');

  // Mode 1: Berjalan langsung di dalam Google Apps Script Web App
  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(function (data) {
        setLoading(false);
        renderAll(data);
      })
      .withFailureHandler(function (err) {
        setLoading(false);
        showError('Terjadi kesalahan: ' + (err && err.message ? err.message : err));
      })
      .getAttendanceData(filterParams || null);
    return;
  }

  // Mode 2: Halaman Web Standalone (index.html dibuka langsung / di-hosting)
  const paramsObj = { api: '1', _t: String(Date.now()) };
  if (filterParams) {
    if (filterParams.bulan) paramsObj.bulan = filterParams.bulan;
    if (filterParams.tahun) paramsObj.tahun = filterParams.tahun;
    if (filterParams.minggu) paramsObj.minggu = filterParams.minggu;
  }

  const params = new URLSearchParams(paramsObj);
  const separator = API_URL.indexOf('?') === -1 ? '?' : '&';
  const url = API_URL + separator + params.toString();

  fetch(url, { method: 'GET', redirect: 'follow' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .catch(function () {
      // Fallback otomatis ke JSONP jika dibuka langsung lewat file:// atau terkena CORS
      return fetchJsonp(API_URL, paramsObj);
    })
    .then(function (data) {
      setLoading(false);
      renderAll(data);
    })
    .catch(function (err) {
      setLoading(false);
      showError(
        'Gagal mengambil data dari Apps Script: ' + (err && err.message ? err.message : err) +
        ' — Cek: di Apps Script, salin ulang Code.gs → Deploy → Manage deployments → Edit → pilih "New version" → Deploy.'
      );
    });
}

function onPeriodFilterChange() {
  const bulan = document.getElementById('filterBulan').value;
  const tahun = document.getElementById('filterTahun').value;
  const minggu = document.getElementById('filterMinggu').value;
  loadData({ bulan: bulan, tahun: tahun, minggu: minggu });
}

function loadBulananData(filterParams) {
  setLoading(true, filterParams ? 'Memperbarui periode absensi bulanan...' : 'Memuat data Rekap Karyawan Bulanan dari Google Sheets...');

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(function (data) {
        setLoading(false);
        renderBulananAll(data);
      })
      .withFailureHandler(function (err) {
        setLoading(false);
        showError('Terjadi kesalahan (Absen Bulanan): ' + (err && err.message ? err.message : err));
      })
      .getAttendanceBulananData(filterParams || null);
    return;
  }

  const paramsObj = { api: 'bulanan', _t: String(Date.now()) };
  if (filterParams) {
    if (filterParams.bulan) paramsObj.bulan = filterParams.bulan;
    if (filterParams.tahun) paramsObj.tahun = filterParams.tahun;
    if (filterParams.minggu) paramsObj.minggu = filterParams.minggu;
    if (filterParams.startDate) paramsObj.startDate = filterParams.startDate;
    if (filterParams.endDate) paramsObj.endDate = filterParams.endDate;
  }

  const params = new URLSearchParams(paramsObj);
  const separator = API_URL.indexOf('?') === -1 ? '?' : '&';
  const url = API_URL + separator + params.toString();

  fetch(url, { method: 'GET', redirect: 'follow' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .catch(function () {
      return fetchJsonp(API_URL, paramsObj);
    })
    .then(function (data) {
      setLoading(false);
      renderBulananAll(data);
    })
    .catch(function (err) {
      setLoading(false);
      showError(
        'Gagal mengambil data Absen Bulanan dari Apps Script: ' + (err && err.message ? err.message : err) +
        ' — Pastikan Code.gs terbaru sudah di-deploy sebagai New version.'
      );
    });
}

function onBulananPeriodFilterChange() {
  const bulan = document.getElementById('filterBulananBulan').value;
  const tahun = document.getElementById('filterBulananTahun').value;
  const mingguEl = document.getElementById('filterBulananMinggu');
  const mingguWrap = document.getElementById('filterBulananMingguWrap');
  const minggu = (mingguEl && mingguWrap && mingguWrap.style.display !== 'none') ? mingguEl.value : '';
  loadBulananData({ bulan: bulan, tahun: tahun, minggu: minggu });
}

function onBulananDateRangeFilterChange() {
  const startEl = document.getElementById('filterBulananStartDate');
  const endEl = document.getElementById('filterBulananEndDate');
  let startDate = startEl ? String(startEl.value || '').trim() : '';
  let endDate = endEl ? String(endEl.value || '').trim() : '';
  if (!startDate && !endDate) {
    onBulananPeriodFilterChange();
    return;
  }
  if (startDate && !endDate) {
    endDate = startDate;
    if (endEl) endEl.value = endDate;
  } else if (!startDate && endDate) {
    startDate = endDate;
    if (startEl) startEl.value = startDate;
  }
  if (startDate > endDate) {
    const tmp = startDate;
    startDate = endDate;
    endDate = tmp;
    if (startEl) startEl.value = startDate;
    if (endEl) endEl.value = endDate;
  }
  loadBulananData({ startDate: startDate, endDate: endDate });
}

function refreshBulananData() {
  const startEl = document.getElementById('filterBulananStartDate');
  const endEl = document.getElementById('filterBulananEndDate');
  const startDate = startEl ? String(startEl.value || '').trim() : '';
  const endDate = endEl ? String(endEl.value || '').trim() : '';
  if (startDate && endDate) {
    loadBulananData({ startDate: startDate, endDate: endDate });
    return;
  }
  const bulanEl = document.getElementById('filterBulananBulan');
  const tahunEl = document.getElementById('filterBulananTahun');
  if (bulanEl && bulanEl.value && tahunEl && tahunEl.value) {
    onBulananPeriodFilterChange();
    return;
  }
  loadBulananData();
}

/* ==================== LOGIN & MANAJEMEN PENGGUNA ==================== */
function toggleLoginPassword() {
  const inp = document.getElementById('loginPassword');
  if (!inp) return;
  inp.type = inp.type === 'password' ? 'text' : 'password';
}

function setLoginError(msg) {
  const el = document.getElementById('loginError');
  if (!el) return;
  if (!msg) {
    el.classList.remove('show');
    el.textContent = '';
  } else {
    el.classList.add('show');
    el.textContent = msg;
  }
}

function resolveAllowedMenusForClient(userObj) {
  const base = (userObj && Array.isArray(userObj.allowedMenus)) ? userObj.allowedMenus.slice() : ['dashboard'];
  const peng = String((userObj && userObj.pengaturan) || '').trim().toLowerCase();
  const role = String((userObj && userObj.sebagai) || '').trim().toLowerCase();
  if (peng === 'all' || peng === 'semua' || peng === 'semua menu' || peng === '*' || (!peng && role === 'admin')) {
    return ALL_MENU_ITEMS.map(function (m) { return m.id; });
  }
  if ((peng.indexOf('gaji-direksi') !== -1 || peng.indexOf('gaji direktur') !== -1 || peng.indexOf('gaji direksi') !== -1) && base.indexOf('gaji-direksi') === -1) {
    base.push('gaji-direksi');
  }
  return base;
}

function completeLogin(user) {
  if (user) {
    user.allowedMenus = resolveAllowedMenusForClient(user);
  }
  currentUser = user;
  try {
    sessionStorage.setItem('hris_logged_in_user', JSON.stringify(user));
  } catch (e) { /* abaikan */ }

  document.getElementById('loginOverlay').classList.add('hidden');
  setLoginError('');
  applyUserPermissions();

  const allowed = Array.isArray(user.allowedMenus) && user.allowedMenus.length > 0 ? user.allowedMenus : ['dashboard'];
  const startPage = allowed.indexOf('dashboard') !== -1 ? 'dashboard' : allowed[0];
  navigateTo(startPage);

  if (hasMenuAccess('dashboard') || hasMenuAccess('absen-harian') || hasMenuAccess('gaji-harian') || hasMenuAccess('koreksi-harian') || hasMenuAccess('laporan-harian') || hasMenuAccess('setting')) {
    loadData();
  }
}

function handleLoginSubmit(event) {
  event.preventDefault();
  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value.trim();
  if (!username || !password) {
    setLoginError('Username dan Password wajib diisi.');
    return;
  }

  const btn = document.getElementById('loginSubmitBtn');
  btn.disabled = true;
  btn.textContent = 'Memeriksa akun...';
  setLoginError('');

  const onSuccess = function (res) {
    btn.disabled = false;
    btn.textContent = 'Masuk';
    if (!res || !res.success || !res.user) {
      setLoginError((res && res.error) || 'Username atau Password salah.');
      return;
    }
    completeLogin(res.user);
  };

  const onFailure = function (err) {
    btn.disabled = false;
    btn.textContent = 'Masuk';
    setLoginError('Gagal login: ' + (err && err.message ? err.message : err));
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .loginUser(username, password);
    return;
  }

  postKaryawanApi({ action: 'login', username: username, password: password })
    .then(onSuccess)
    .catch(onFailure);
}

function handleLogout() {
  if (!confirm('Keluar dari aplikasi?')) return;
  currentUser = null;
  currentData = null;
  bulananData = null;
  karyawanData = null;
  penggunaData = null;
  try {
    sessionStorage.removeItem('hris_logged_in_user');
  } catch (e) { /* abaikan */ }
  document.getElementById('loginUsername').value = '';
  document.getElementById('loginPassword').value = '';
  setLoginError('');
  document.getElementById('loginOverlay').classList.remove('hidden');
  document.getElementById('loginUsername').focus();
}

function restoreSessionOrShowLogin() {
  let savedUser = null;
  try {
    const raw = sessionStorage.getItem('hris_logged_in_user');
    if (raw) savedUser = JSON.parse(raw);
  } catch (e) { /* abaikan */ }

  if (savedUser && savedUser.username && Array.isArray(savedUser.allowedMenus)) {
    completeLogin(savedUser);
  } else {
    document.getElementById('loginOverlay').classList.remove('hidden');
    setTimeout(function () {
      const u = document.getElementById('loginUsername');
      if (u) u.focus();
    }, 80);
  }
}

function getRolePillClass(role) {
  const r = String(role || '').trim().toLowerCase();
  if (r === 'admin') return 'admin';
  if (r === 'hrd') return 'hrd';
  return 'user';
}

function renderMenuPermCheckboxes(selectedList) {
  const wrap = document.getElementById('pfMenuPermGrid');
  if (!wrap) return;
  const selSet = {};
  (selectedList || []).forEach(id => { selSet[id] = true; });
  wrap.innerHTML = ALL_MENU_ITEMS.map(item =>
    '<label class="perm-check-item">'
    + '<input type="checkbox" name="pfMenuAccess" value="' + item.id + '"' + (selSet[item.id] ? ' checked' : '') + ' />'
    + '<span>' + escapeHtml(item.label) + '</span>'
    + '</label>'
  ).join('');
}

function applyMenuPreset(preset) {
  let list = [];
  if (preset === 'all') {
    list = ALL_MENU_ITEMS.map(m => m.id);
  } else if (preset === 'hrd') {
    list = ['dashboard', 'data-karyawan', 'absen-bulanan', 'absen-harian', 'edit-absen', 'gaji-bulanan', 'gaji-bulanan-edit', 'gaji-harian', 'gaji-harian-edit', 'gaji-direksi', 'laporan-bulanan', 'laporan-harian'];
  } else if (preset === 'user') {
    list = ['dashboard', 'absen-harian', 'absen-bulanan'];
  }
  renderMenuPermCheckboxes(list);
}

function renderPenggunaAll(data) {
  if (!data || data.error) {
    showError((data && data.error) || 'Gagal memuat sheet Pengguna.');
    return;
  }
  showError('');
  penggunaData = data;
  const upd = document.getElementById('penggunaUpdatedAt');
  if (upd) upd.textContent = 'Terakhir diperbarui: ' + (data.updatedAt || '-');

  if (Array.isArray(data.rows)) {
    data.rows.forEach(function (row) {
      row.allowedMenus = resolveAllowedMenusForClient(row);
    });
  }

  if (currentUser && Array.isArray(data.rows)) {
    const selfRow = data.rows.find(r => String(r.username || '').toLowerCase() === String(currentUser.username || '').toLowerCase());
    if (selfRow) {
      currentUser.nama = selfRow.nama;
      currentUser.sebagai = selfRow.sebagai;
      currentUser.foto = selfRow.foto;
      currentUser.pengaturan = selfRow.pengaturan;
      currentUser.allowedMenus = resolveAllowedMenusForClient(selfRow);
      try { sessionStorage.setItem('hris_logged_in_user', JSON.stringify(currentUser)); } catch (e) { }
      applyUserPermissions();
    }
  }

  renderPenggunaGrid();
}

function renderPenggunaGrid() {
  const grid = document.getElementById('penggunaGrid');
  if (!grid) return;
  if (!penggunaData || !Array.isArray(penggunaData.rows)) {
    grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:36px; color:#64748b;">Memuat data pengguna...</div>';
    return;
  }

  const roleFilter = document.getElementById('filterPenggunaRole').value.trim().toLowerCase();
  const keyword = document.getElementById('searchPengguna').value.trim().toLowerCase();

  const filtered = penggunaData.rows
    .map((row, idx) => ({ row: row, idx: idx }))
    .filter(item => {
      const r = item.row;
      if (roleFilter && String(r.sebagai || '').toLowerCase() !== roleFilter) return false;
      if (keyword) {
        const hay = [r.nik, r.nama, r.username, r.email, r.sebagai].join(' ').toLowerCase();
        if (hay.indexOf(keyword) === -1) return false;
      }
      return true;
    });

  document.getElementById('penggunaCounter').textContent =
    'Menampilkan ' + filtered.length + ' dari ' + penggunaData.rows.length + ' pengguna';

  if (filtered.length === 0) {
    grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:40px; color:#64748b; background:#fff; border:1px solid #e2e8f0; border-radius:12px;">Tidak ada data pengguna yang sesuai filter.</div>';
    return;
  }

  const menuLabelMap = {};
  ALL_MENU_ITEMS.forEach(m => { menuLabelMap[m.id] = m.label; });

  grid.innerHTML = filtered.map(item => {
    const r = item.row;
    const roleCls = getRolePillClass(r.sebagai);
    const subLine = 'NIK: ' + (r.nik || '-') + ' \u2022 @' + (r.username || '-');
    const menus = Array.isArray(r.allowedMenus) ? r.allowedMenus : [];
    let chipsHtml = '';
    if (menus.length >= ALL_MENU_ITEMS.length) {
      chipsHtml = '<span class="menu-access-chip all">Semua Menu (' + ALL_MENU_ITEMS.length + ')</span>';
    } else if (menus.length === 0) {
      chipsHtml = '<span class="menu-access-chip">Tidak ada akses menu</span>';
    } else {
      chipsHtml = menus.map(id => '<span class="menu-access-chip">' + escapeHtml(menuLabelMap[id] || id) + '</span>').join('');
    }

    return '<article class="emp-card">'
      + '<div class="emp-card-head">'
      + buildAvatarHtml(r.foto, r.nama || r.username)
      + '<div class="emp-head-text">'
      + '<div class="emp-card-name" title="' + escapeHtml(r.nama) + '">' + escapeHtml(r.nama || '-') + '</div>'
      + '<div class="emp-card-sub" title="' + escapeHtml(subLine) + '">' + escapeHtml(subLine) + '</div>'
      + '</div>'
      + '</div>'
      + '<div class="emp-card-info">'
      + '<div class="emp-info-row"><span class="emp-info-label">Sebagai:</span><span class="role-pill ' + roleCls + '">' + escapeHtml(r.sebagai || 'user') + '</span></div>'
      + '<div class="emp-info-row"><span class="emp-info-label">Email:</span><span class="emp-info-val" title="' + escapeHtml(r.email) + '">' + escapeHtml(r.email || '-') + '</span></div>'
      + '<div><span class="emp-info-label" style="font-size:11.5px;">Akses Menu:</span><div class="menu-chip-list">' + chipsHtml + '</div></div>'
      + '</div>'
      + '<div class="emp-card-actions">'
      + '<button class="emp-btn emp-btn-edit" onclick="openPenggunaFormModal(' + item.idx + ')">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>'
      + 'Atur Akses / Edit</button>'
      + '<button class="emp-btn emp-btn-del" onclick="confirmDeletePengguna(' + item.idx + ')">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>'
      + 'Hapus</button>'
      + '</div>'
      + '</article>';
  }).join('');
}

function openPenggunaFormModal(idx) {
  const isEdit = idx !== null && idx !== undefined && penggunaData && penggunaData.rows[idx];
  const r = isEdit ? penggunaData.rows[idx] : {};

  document.getElementById('pfModalTitle').textContent = isEdit ? ('Atur Pengguna — ' + (r.nama || r.username)) : 'Tambah Pengguna Baru';
  document.getElementById('pfRowNumber').value = isEdit ? String(r.rowNumber || '') : '';
  document.getElementById('pfNik').value = r.nik || '';
  document.getElementById('pfNama').value = r.nama || '';
  document.getElementById('pfEmail').value = r.email || '';
  document.getElementById('pfUsername').value = r.username || '';
  document.getElementById('pfPassword').value = '';
  document.getElementById('pfPassword').required = !isEdit;
  document.getElementById('pfPassHint').textContent = isEdit ? '(kosongkan jika tidak diubah)' : '*';
  document.getElementById('pfFoto').value = r.foto || '';

  const roleSel = document.getElementById('pfSebagai');
  const roleVal = r.sebagai || 'user';
  if (!Array.from(roleSel.options).some(o => o.value.toLowerCase() === roleVal.toLowerCase())) {
    const opt = document.createElement('option');
    opt.value = roleVal;
    opt.textContent = roleVal;
    roleSel.appendChild(opt);
  }
  const matchedOpt = Array.from(roleSel.options).find(o => o.value.toLowerCase() === roleVal.toLowerCase());
  roleSel.value = matchedOpt ? matchedOpt.value : 'user';

  const defaultMenus = isEdit ? (r.allowedMenus || []) : ['dashboard', 'absen-harian'];
  renderMenuPermCheckboxes(defaultMenus);
  document.getElementById('penggunaFormModal').classList.remove('hidden');
}

function closePenggunaFormModal() {
  const el = document.getElementById('penggunaFormModal');
  if (el) el.classList.add('hidden');
}

function loadPenggunaData(showLoader) {
  if (showLoader !== false) {
    setLoading(true, 'Memuat data dari sheet Pengguna...');
  }

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(function (data) {
        setLoading(false);
        renderPenggunaAll(data);
      })
      .withFailureHandler(function (err) {
        setLoading(false);
        showError('Gagal memuat sheet Pengguna: ' + (err && err.message ? err.message : err));
      })
      .getPenggunaList();
    return;
  }

  const paramsObj = { api: 'pengguna', _t: String(Date.now()) };
  const params = new URLSearchParams(paramsObj);
  const separator = API_URL.indexOf('?') === -1 ? '?' : '&';
  fetch(API_URL + separator + params.toString(), { method: 'GET', redirect: 'follow' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .catch(function () {
      return fetchJsonp(API_URL, paramsObj);
    })
    .then(function (data) {
      setLoading(false);
      renderPenggunaAll(data);
    })
    .catch(function (err) {
      setLoading(false);
      showError('Gagal memuat sheet Pengguna: ' + (err && err.message ? err.message : err));
    });
}

function submitPenggunaForm(event) {
  event.preventDefault();
  const checkedMenus = Array.from(document.querySelectorAll('input[name="pfMenuAccess"]:checked')).map(cb => cb.value);
  const payload = {
    rowNumber: document.getElementById('pfRowNumber').value || null,
    nik: document.getElementById('pfNik').value.trim(),
    nama: document.getElementById('pfNama').value.trim(),
    email: document.getElementById('pfEmail').value.trim(),
    username: document.getElementById('pfUsername').value.trim(),
    password: document.getElementById('pfPassword').value.trim(),
    sebagai: document.getElementById('pfSebagai').value.trim(),
    foto: document.getElementById('pfFoto').value.trim(),
    allowedMenus: checkedMenus
  };

  const btn = document.getElementById('pfSubmitBtn');
  btn.disabled = true;
  setLoading(true, 'Menyimpan data pengguna ke Google Sheets...');

  const onSuccess = function (data) {
    btn.disabled = false;
    setLoading(false);
    closePenggunaFormModal();
    renderPenggunaAll(data);
  };
  const onFailure = function (err) {
    btn.disabled = false;
    setLoading(false);
    showError('Gagal menyimpan pengguna: ' + (err && err.message ? err.message : err));
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .savePengguna(payload);
    return;
  }

  postKaryawanApi({ action: 'savePengguna', data: payload })
    .then(onSuccess)
    .catch(onFailure);
}

function confirmDeletePengguna(idx) {
  if (!penggunaData || !penggunaData.rows[idx]) return;
  const r = penggunaData.rows[idx];
  if (currentUser && String(r.username || '').toLowerCase() === String(currentUser.username || '').toLowerCase()) {
    alert('Anda tidak dapat menghapus akun yang sedang digunakan untuk login.');
    return;
  }
  if (!confirm('Yakin ingin menghapus pengguna "' + (r.nama || r.username) + '"?')) return;
  setLoading(true, 'Menghapus pengguna...');

  const onSuccess = function (data) {
    setLoading(false);
    renderPenggunaAll(data);
  };
  const onFailure = function (err) {
    setLoading(false);
    showError('Gagal menghapus pengguna: ' + (err && err.message ? err.message : err));
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .deletePengguna(r.rowNumber);
    return;
  }

  postKaryawanApi({ action: 'deletePengguna', rowNumber: r.rowNumber })
    .then(onSuccess)
    .catch(onFailure);
}

// ==================== WAKTU AKTIF LAPORAN WA ====================
let waGajiConfigData = null;
let waGajiConfigLoading = false;

function formatYmdToIndoFull(ymdStr) {
  const m = String(ymdStr || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return '-';
  const yr = parseInt(m[1], 10);
  const mo = parseInt(m[2], 10) - 1;
  const day = parseInt(m[3], 10);
  if (mo < 0 || mo > 11) return ymdStr;
  return day + ' ' + BULAN_INDO[mo] + ' ' + yr;
}

function getTodayYmdLocal() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function diffDaysInclusiveYmd(startYmd, endYmd) {
  const ms1 = Date.parse(startYmd + 'T00:00:00');
  const ms2 = Date.parse(endYmd + 'T00:00:00');
  if (isNaN(ms1) || isNaN(ms2)) return 0;
  return Math.round((ms2 - ms1) / 86400000) + 1;
}

function setWaConfigFormMsg(type, text) {
  const el = document.getElementById('waConfigFormMsg');
  if (!el) return;
  if (!text) {
    el.className = 'ea-msg';
    el.textContent = '';
    return;
  }
  el.className = 'ea-msg ' + type;
  el.textContent = text;
}

function updateWaGajiFormPreview() {
  const startEl = document.getElementById('waInputStartDate');
  const endEl = document.getElementById('waInputEndDate');
  const activeEl = document.getElementById('waInputActive');
  const startPrettyEl = document.getElementById('waStartDatePretty');
  const endPrettyEl = document.getElementById('waEndDatePretty');
  const summaryEl = document.getElementById('waFormLiveSummary');

  const startVal = startEl ? String(startEl.value || '').trim() : '';
  const endVal = endEl ? String(endEl.value || '').trim() : '';
  const isActive = activeEl ? Boolean(activeEl.checked) : false;

  if (startPrettyEl) {
    startPrettyEl.textContent = startVal ? formatYmdToIndoFull(startVal) : 'Pilih tanggal mulai akses';
  }
  if (endPrettyEl) {
    endPrettyEl.textContent = endVal ? formatYmdToIndoFull(endVal) : 'Pilih tanggal berakhir akses';
  }
  if (!summaryEl) return;

  if (!startVal || !endVal) {
    summaryEl.className = 'wa-live-summary';
    summaryEl.innerHTML = 'Pilih <strong>Dari Tanggal</strong> dan <strong>Sampai Tanggal</strong> untuk melihat ringkasan jadwal akses.';
    return;
  }

  if (endVal < startVal) {
    summaryEl.className = 'wa-live-summary warn';
    summaryEl.innerHTML = '&#x26A0; <strong>Rentang tanggal tidak valid:</strong> Sampai Tanggal tidak boleh lebih awal dari Dari Tanggal.';
    return;
  }

  const days = diffDaysInclusiveYmd(startVal, endVal);
  const todayYmd = (waGajiConfigData && waGajiConfigData.todayYmd) || getTodayYmdLocal();
  const inRange = todayYmd >= startVal && todayYmd <= endVal;

  if (!isActive) {
    summaryEl.className = 'wa-live-summary warn';
    summaryEl.innerHTML = 'Status <strong>NONAKTIF</strong> &bull; Rentang tersimpan <strong>' + escapeHtml(formatYmdToIndoFull(startVal)) + ' s/d ' + escapeHtml(formatYmdToIndoFull(endVal)) + '</strong> (' + days + ' hari), namun akses WhatsApp karyawan sedang ditutup.';
  } else if (inRange) {
    summaryEl.className = 'wa-live-summary ok';
    summaryEl.innerHTML = '&#x2705; Status <strong>AKTIF &amp; TERBUKA HARI INI</strong> &bull; Karyawan dapat mengakses Laporan Gaji via WhatsApp selama <strong>' + days + ' hari</strong> (' + escapeHtml(formatYmdToIndoFull(startVal)) + ' s/d ' + escapeHtml(formatYmdToIndoFull(endVal)) + ').';
  } else if (todayYmd < startVal) {
    summaryEl.className = 'wa-live-summary';
    summaryEl.innerHTML = '&#x1F552; Status <strong>TERJADWAL</strong> &bull; Akses WhatsApp akan terbuka mulai <strong>' + escapeHtml(formatYmdToIndoFull(startVal)) + '</strong> hingga <strong>' + escapeHtml(formatYmdToIndoFull(endVal)) + '</strong> (' + days + ' hari).';
  } else {
    summaryEl.className = 'wa-live-summary warn';
    summaryEl.innerHTML = '&#x26A0; Status <strong>PERIODE BERAKHIR</strong> &bull; Rentang <strong>' + escapeHtml(formatYmdToIndoFull(startVal)) + ' s/d ' + escapeHtml(formatYmdToIndoFull(endVal)) + '</strong> sudah lewat dari hari ini (' + escapeHtml(formatYmdToIndoFull(todayYmd)) + ').';
  }
}

function applyWaDatePreset(presetKey) {
  const startEl = document.getElementById('waInputStartDate');
  const endEl = document.getElementById('waInputEndDate');
  const activeEl = document.getElementById('waInputActive');
  if (!startEl || !endEl) return;

  const now = new Date();
  const toYmd = function (dt) {
    return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
  };
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let end = new Date(start.getTime());

  if (presetKey === '3days') {
    end.setDate(end.getDate() + 2);
  } else if (presetKey === '7days') {
    end.setDate(end.getDate() + 6);
  } else if (presetKey === 'endofmonth') {
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  }

  startEl.value = toYmd(start);
  endEl.value = toYmd(end);
  if (activeEl) activeEl.checked = true;
  updateWaGajiFormPreview();
}

function renderWaGajiActiveConfig(data) {
  const d = data && typeof data === 'object' ? data : {};
  const pill = document.getElementById('waConfigStatusPill');
  const lastSyncEl = document.getElementById('waConfigLastSync');
  const linkEl = document.getElementById('waOpenConfigSheetLink');
  const hero = document.getElementById('waStatusHero');
  const heroIcon = document.getElementById('waStatusHeroIcon');
  const heroTitle = document.getElementById('waStatusHeroTitle');
  const heroDesc = document.getElementById('waStatusHeroDesc');
  const heroRange = document.getElementById('waStatusHeroRange');
  const heroDays = document.getElementById('waStatusHeroDays');
  const startEl = document.getElementById('waInputStartDate');
  const endEl = document.getElementById('waInputEndDate');
  const activeEl = document.getElementById('waInputActive');
  const periodsBox = document.getElementById('waSyncedPeriodsBox');
  const footLeft = document.getElementById('waStatusFooterLeft');
  const footRight = document.getElementById('waStatusFooterRight');

  const startYmd = String(d.startDate || '').trim();
  const endYmd = String(d.endDate || '').trim();
  const isActive = Boolean(d.isActive);
  const todayYmd = String(d.todayYmd || getTodayYmdLocal()).trim();
  const inRange = Boolean(startYmd && endYmd && todayYmd >= startYmd && todayYmd <= endYmd);
  const isOpen = Boolean(isActive && inRange);

  if (startEl) startEl.value = startYmd;
  if (endEl) endEl.value = endYmd;
  if (activeEl) activeEl.checked = isActive;
  if (linkEl && d.configSpreadsheetUrl) linkEl.href = d.configSpreadsheetUrl;
  if (lastSyncEl) {
    lastSyncEl.textContent = 'Sheet: ' + (d.configSheetName || 'Aktif') + ' (Kode: ' + (d.featureCode || 'Gaji') + ') • Diperbarui: ' + (d.updatedAt || '-');
  }

  if (hero) {
    hero.className = 'wa-status-hero ' + (isOpen ? 'is-open' : (isActive ? 'is-scheduled' : 'is-off'));
  }
  if (pill) {
    if (isOpen) {
      pill.className = 'kh-drive-pill ready';
      pill.textContent = 'AKTIF • Dapat Diakses Hari Ini';
    } else if (isActive) {
      pill.className = 'kh-drive-pill idle';
      pill.textContent = 'AKTIF • Di Luar Rentang Tanggal';
    } else {
      pill.className = 'kh-drive-pill warn';
      pill.textContent = 'NONAKTIF • Akses Ditutup';
    }
  }
  if (heroIcon) heroIcon.innerHTML = isOpen ? '&#x2705;' : (isActive ? '&#x1F552;' : '&#x1F6AB;');
  if (heroTitle) {
    heroTitle.textContent = isOpen
      ? 'Akses Laporan Gaji WhatsApp Sedang Dibuka'
      : (isActive ? 'Aktif — Menunggu / Di Luar Rentang Tanggal' : 'Akses Laporan Gaji WhatsApp Dinonaktifkan');
  }
  if (heroDesc) {
    heroDesc.textContent = isOpen
      ? 'Karyawan saat ini dapat mengirim perintah "gaji NIK/BULAN/TAHUN" ke WhatsApp Admin dan langsung menerima slip gaji.'
      : (isActive
        ? 'Checkbox Aktif dicentang, tetapi tanggal hari ini (' + formatYmdToIndoFull(todayYmd) + ') berada di luar rentang tanggal yang diatur.'
        : 'Bot WhatsApp akan membalas bahwa fitur cek gaji sedang tidak aktif hingga Anda mengaktifkannya kembali.');
  }
  if (heroRange) {
    heroRange.textContent = (startYmd && endYmd)
      ? (formatYmdToIndoFull(startYmd) + ' s/d ' + formatYmdToIndoFull(endYmd))
      : 'Belum diatur';
  }
  if (heroDays) {
    if (startYmd && endYmd && endYmd >= startYmd) {
      const totalDays = diffDaysInclusiveYmd(startYmd, endYmd);
      heroDays.textContent = 'Durasi: ' + totalDays + ' hari • Hari ini: ' + formatYmdToIndoFull(todayYmd);
    } else {
      heroDays.textContent = 'Hari ini: ' + formatYmdToIndoFull(todayYmd);
    }
  }

  if (periodsBox) {
    const periods = Array.isArray(d.syncedPeriods) ? d.syncedPeriods : [];
    if (periods.length === 0) {
      periodsBox.innerHTML =
        '<div style="padding:12px; border-radius:10px; background:#fffbeb; border:1px solid #fde68a; color:#92400e; font-size:12px; line-height:1.45;">'
        + 'Belum ada data periode di sheet <strong>LaporanGajiWA</strong>. Buka menu <strong>Laporan Gaji Bulanan</strong> lalu klik <strong>Simpan Spreadsheet</strong> agar data gaji siap diakses lewat WhatsApp.'
        + '</div>';
    } else {
      periodsBox.innerHTML = periods.map(function (p) {
        return '<div class="wa-period-chip">'
          + '<div><strong>' + escapeHtml(p.label || p.periode) + '</strong> <span style="color:#64748b;">(' + escapeHtml(p.periode) + ')</span></div>'
          + '<span class="wa-period-count">' + escapeHtml(String(p.count || 0)) + ' karyawan</span>'
          + '</div>';
      }).join('');
    }
  }

  if (footLeft) {
    footLeft.textContent = 'Sheet Konfigurasi: ' + (d.configSheetName || 'Aktif') + ' (Kode: ' + (d.featureCode || 'Gaji') + ')';
  }
  if (footRight) {
    footRight.textContent = 'LaporanGajiWA: ' + (Number(d.syncedTotalRows) || 0) + ' baris tersinkron' + (d.syncedLastUpdated ? (' • ' + d.syncedLastUpdated) : '');
  }

  updateWaGajiFormPreview();
}

function loadWaGajiActiveConfig(forceReload) {
  if (!forceReload && waGajiConfigData) {
    renderWaGajiActiveConfig(waGajiConfigData);
    return;
  }
  if (waGajiConfigLoading) return;
  waGajiConfigLoading = true;
  const pill = document.getElementById('waConfigStatusPill');
  if (pill) {
    pill.className = 'kh-drive-pill idle';
    pill.textContent = 'Memuat pengaturan...';
  }
  setWaConfigFormMsg('', '');

  const onSuccess = function (res) {
    waGajiConfigLoading = false;
    if (!res || res.error) {
      const msg = (res && res.error) ? res.error : 'Gagal membaca sheet Aktif.';
      if (pill) {
        pill.className = 'kh-drive-pill warn';
        pill.textContent = 'Gagal Memuat';
      }
      setWaConfigFormMsg('err', msg);
      return;
    }
    waGajiConfigData = res;
    renderWaGajiActiveConfig(res);
  };

  const onFailure = function (err) {
    waGajiConfigLoading = false;
    const msg = (err && err.message) ? err.message : String(err);
    if (pill) {
      pill.className = 'kh-drive-pill warn';
      pill.textContent = 'Error';
    }
    setWaConfigFormMsg('err', 'Gagal memuat pengaturan Waktu Aktif WA: ' + msg);
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .getWaGajiActiveConfig();
    return;
  }

  const paramsObj = { api: 'waGajiConfig', _t: String(Date.now()) };
  const params = new URLSearchParams(paramsObj);
  const separator = API_URL.indexOf('?') === -1 ? '?' : '&';
  fetch(API_URL + separator + params.toString(), { method: 'GET', redirect: 'follow' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .catch(function () {
      return fetchJsonp(API_URL, paramsObj);
    })
    .then(onSuccess)
    .catch(onFailure);
}

function submitWaGajiActiveConfigForm(event) {
  if (event && event.preventDefault) event.preventDefault();
  const startEl = document.getElementById('waInputStartDate');
  const endEl = document.getElementById('waInputEndDate');
  const activeEl = document.getElementById('waInputActive');

  const startDate = startEl ? String(startEl.value || '').trim() : '';
  const endDate = endEl ? String(endEl.value || '').trim() : '';
  const isActive = activeEl ? Boolean(activeEl.checked) : false;

  if (!startDate || !endDate) {
    setWaConfigFormMsg('err', 'Dari Tanggal dan Sampai Tanggal wajib diisi.');
    return;
  }
  if (endDate < startDate) {
    setWaConfigFormMsg('err', 'Sampai Tanggal tidak boleh lebih kecil dari Dari Tanggal.');
    return;
  }

  const days = diffDaysInclusiveYmd(startDate, endDate);
  const payload = {
    startDate: startDate,
    endDate: endDate,
    isActive: isActive
  };

  showAppAlert({
    type: 'confirm',
    title: 'Simpan Waktu Aktif Laporan WA?',
    text: 'Pengaturan ini akan langsung memperbarui jadwal akses Cek Gaji WhatsApp pada sheet Aktif (Kode: Gaji).',
    summaryHtml:
      '<div><span>Status Akses</span><strong>' + (isActive ? 'AKTIF' : 'NONAKTIF') + '</strong></div>'
      + '<div><span>Dari Tanggal</span><strong>' + escapeHtml(formatYmdToIndoFull(startDate)) + '</strong></div>'
      + '<div><span>Sampai Tanggal</span><strong>' + escapeHtml(formatYmdToIndoFull(endDate)) + '</strong></div>'
      + '<div><span>Durasi</span><strong>' + days + ' Hari</strong></div>',
    confirmText: 'Ya, Simpan',
    cancelText: 'Batal',
    onConfirm: function () {
      executeSaveWaGajiActiveConfig(payload);
    }
  });
}

function executeSaveWaGajiActiveConfig(payload) {
  const btn = document.getElementById('waSaveBtn');
  if (btn) btn.disabled = true;
  setWaConfigFormMsg('', '');
  showAppAlert({
    type: 'loading',
    title: 'Menyimpan Waktu Aktif WA...',
    text: 'Memperbarui tanggal aktif dan status pada sheet Aktif...'
  });

  const onSuccess = function (res) {
    if (btn) btn.disabled = false;
    if (!res || res.error) {
      const msg = (res && res.error) ? res.error : 'Gagal menyimpan waktu aktif Laporan WA.';
      appAlertLocked = false;
      showAppAlert({ type: 'error', title: 'Gagal Menyimpan', text: msg });
      setWaConfigFormMsg('err', msg);
      return;
    }
    if (res.data) {
      waGajiConfigData = res.data;
      renderWaGajiActiveConfig(res.data);
    }
    setWaConfigFormMsg('ok', res.message || 'Waktu aktif Laporan WA berhasil disimpan.');
    appAlertLocked = false;
    showAppAlert({
      type: 'success',
      title: 'Waktu Aktif WA Tersimpan!',
      text: res.message || 'Jadwal akses WhatsApp karyawan berhasil diperbarui.'
    });
  };

  const onFailure = function (err) {
    if (btn) btn.disabled = false;
    const msg = (err && err.message) ? err.message : String(err);
    appAlertLocked = false;
    showAppAlert({ type: 'error', title: 'Gagal Menyimpan', text: msg });
    setWaConfigFormMsg('err', msg);
  };

  if (typeof google !== 'undefined' && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      .saveWaGajiActiveConfig(payload);
    return;
  }

  postKaryawanApi({ action: 'saveWaGajiConfig', data: payload })
    .then(onSuccess)
    .catch(onFailure);
}

// Muat data otomatis saat halaman dibuka (cek sesi login terlebih dahulu)
window.addEventListener('DOMContentLoaded', function () {
  initAppThemeOnBoot();
  initSidebarState();
  renderDashboardModules();
  restoreSessionOrShowLogin();
});

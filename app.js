(function () {
  function setDefaultDates() {
    const sampleForm = document.getElementById('sampleForm');
    const testForm = document.getElementById('testForm');
    sampleForm.elements.date.value = window.AppDatabase.today();
    testForm.elements.date.value = window.AppDatabase.today();
  }

  function renderMetrics() {
    const metrics = window.AppDatabase.getMetrics();
    document.getElementById('metricSamples').textContent = metrics.samples;
    document.getElementById('metricTests').textContent = metrics.tests;
    document.getElementById('metricPass').textContent = metrics.pass;
  }

  function renderAll() {
    window.AppDatabase.populateSampleSelects();
    window.MenuSamples.render();
    window.MenuTests.render();
    window.MenuResults.render();
    window.MenuReports.render();
    window.MenuFinalReport.render();
    window.MenuReportResults.render();
    renderMetrics();
  }

  function switchView(view) {
    document.querySelectorAll('.nav button').forEach((item) => item.classList.remove('active'));
    document.querySelector(`.nav button[data-view="${view}"]`)?.classList.add('active');
    document.querySelectorAll('.view').forEach((item) => item.classList.add('hidden'));
    document.getElementById(`view-${view}`)?.classList.remove('hidden');
    const labels = {
      samples: ['Input Data Sampel', 'Kelola kode sampel, komoditi, pemohon, jenis sampel, wadah, kondisi, lokasi, suhu, dan informasi pengujian sesuai format pelaporan sensori produk perikanan.'],
      tests: ['Data Pengujian', 'Isi lembar penilaian sensori berdasarkan jenis sampel. Setiap panelis menghasilkan rerata skor yang masuk ke matriks respon.'],
      results: ['Hasil Data Sampel', 'Lihat ringkasan dan status sampel yang sudah diuji.'],
      reportResults: ['Hasil Data Laporan Hasil Uji', 'Lihat tabel laporan hasil uji akhir per sampel.'],
      accounts: ['Tabel Akun Register', 'Kelola akun yang terdaftar. Menu ini hanya untuk admin.'],
      reports: ['Laporan Hasil Uji Sementara', 'Buat laporan sementara berisi informasi umum, matriks respon, perhitungan statistik, keputusan uji t satu sampel, kesimpulan, rekomendasi, dan pengesahan.'],
      finalReport: ['Laporan Hasil Uji', 'Tampilkan ringkasan hasil pengujian sensori per parameter atau atribut dengan rerata skor, standar deviasi, rentang skor, dan kesimpulan statistik.']
    };
    document.getElementById('pageTitle').textContent = labels[view][0];
    document.getElementById('pageLead').textContent = labels[view][1];
  }

  function init() {
    window.AppDatabase.fillSelectOptions(document.getElementById('sampleForm').elements.sampleType);
    window.AppDatabase.fillSelectOptions(document.getElementById('testForm').elements.sampleCode);
    setDefaultDates();
    window.MenuSamples.bindEvents();
    window.MenuTests.bindEvents();
    window.MenuResults.bindEvents();
    window.MenuReports.bindEvents();
    window.MenuFinalReport.bindEvents();
    window.MenuReportResults.bindEvents();

    document.querySelectorAll('.nav button').forEach((button) => {
      button.addEventListener('click', () => switchView(button.dataset.view));
    });

    document.getElementById('importFile').addEventListener('change', (event) => {
      const file = event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const importedSamples = window.AppDatabase.parseSampleExcelText(String(reader.result || ''));
          if (!importedSamples.length) throw new Error('Format tidak sesuai');
          const result = window.AppDatabase.mergeImportedSamples(importedSamples);
          alert(`Impor selesai. ${result.added} sampel baru ditambahkan, ${result.updated} sampel diperbarui. Data lama lainnya tetap tersimpan.`);
        } catch (error) {
          alert('File Excel tidak valid. Gunakan file ekspor Excel Data Sampel dengan kolom Kode Sampel, Nama Komoditi, Nama Pemohon, Jenis Sampel, dan kolom form input data sampel lainnya.');
        }
      };
      reader.readAsText(file);
      event.target.value = '';
    });

    document.getElementById('exportBtn').addEventListener('click', () => {
      const blob = new Blob(['\ufeff' + window.AppDatabase.buildExcelHtml?.() || ''], { type: 'application/vnd.ms-excel;charset=utf-8' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `database-organoleptik-${window.AppDatabase.today()}.xls`;
      link.click();
      URL.revokeObjectURL(link.href);
    });

    document.getElementById('exportSamplesBtn')?.addEventListener('click', () => {
      const blob = new Blob(['\ufeff' + window.AppDatabase.buildSamplesExcelHtml?.() || ''], { type: 'application/vnd.ms-excel;charset=utf-8' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `data-sampel-${window.AppDatabase.today()}.xls`;
      link.click();
      URL.revokeObjectURL(link.href);
    });

    document.getElementById('exportResultsBtn')?.addEventListener('click', () => {
      const blob = new Blob(['\ufeff' + window.AppDatabase.buildResultsExcelHtml?.() || ''], { type: 'application/vnd.ms-excel;charset=utf-8' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `hasil-data-sampel-${window.AppDatabase.today()}.xls`;
      link.click();
      URL.revokeObjectURL(link.href);
    });

    document.getElementById('exportReportResultsBtn').addEventListener('click', () => {
      const blob = new Blob(['\ufeff' + window.AppDatabase.buildReportResultsExcel?.() || ''], { type: 'application/vnd.ms-excel;charset=utf-8' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `laporan-hasil-uji-${window.AppDatabase.today()}.xls`;
      link.click();
      URL.revokeObjectURL(link.href);
    });

    window.addEventListener('database:changed', renderAll);
    renderAll();
    switchView('samples');
  }

  document.addEventListener('DOMContentLoaded', init);
})();

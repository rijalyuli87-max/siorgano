(function () {
  function renderResults() {
    const out = document.getElementById('resultsRows');
    const testedSamples = window.AppDatabase.getSamples().filter((sample) => window.AppDatabase.testsForSample(sample.code).length > 0);
    if (!testedSamples.length) {
      out.innerHTML = '<tr><td colspan="6"><div class="empty">Belum ada sampel yang diuji.</div></td></tr>';
      window.AppDatabase.renderPagination('results', 0, renderResults);
      return;
    }
    out.innerHTML = window.AppDatabase.paginatedItems('results', testedSamples).map((sample) => {
      const stats = window.AppDatabase.statsForSample(sample.code);
      return `<tr>
        <td><strong>${window.AppDatabase.esc(sample.code)}</strong></td>
        <td>${window.AppDatabase.esc(sample.commodity)}</td>
        <td>${stats.n}</td>
        <td>${window.AppDatabase.fmt(stats.avg)}</td>
        <td>${stats.pass ? '<span class="pill">Memenuhi</span>' : '<span class="pill warn">Tidak Memenuhi</span>'}</td>
        <td><button class="btn" onclick='openReportForSample(${window.AppDatabase.jsArg(sample.code)})'>Lihat Laporan</button></td>
      </tr>`;
    }).join('');
    window.AppDatabase.renderPagination('results', testedSamples.length, renderResults);
  }

  window.openReportForSample = function (code) {
    document.querySelectorAll('.nav button').forEach((item) => item.classList.remove('active'));
    const btn = document.querySelector('.nav button[data-view="reports"]');
    if (btn) btn.classList.add('active');
    document.querySelectorAll('.view').forEach((view) => view.classList.add('hidden'));
    const viewEl = document.getElementById('view-reports');
    if (viewEl) viewEl.classList.remove('hidden');
    document.getElementById('pageTitle').textContent = 'Laporan Hasil Uji Sementara';
    document.getElementById('pageLead').textContent = 'Buat laporan sementara berisi informasi umum, matriks respon, perhitungan statistik, kesimpulan, rekomendasi, dan pengesahan.';
    document.getElementById('reportSample').value = code;
    window.AppDatabase.setReportCalculated(true);
    window.MenuReports.render();
  };

  window.MenuResults = { render: renderResults, bindEvents: () => {} };
})();

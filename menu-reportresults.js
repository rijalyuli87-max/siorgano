(function () {
  function renderReportResults() {
    const out = document.getElementById('reportResultsRows');
    const samplesWithTests = window.AppDatabase.getSamples().filter((sample) => window.AppDatabase.testsForSample(sample.code).length > 0);
    if (!samplesWithTests.length) {
      out.innerHTML = '<tr><td colspan="6"><div class="empty">Belum ada laporan hasil uji.</div></td></tr>';
      window.AppDatabase.renderPagination('reportResults', 0, renderReportResults);
      return;
    }
    out.innerHTML = window.AppDatabase.paginatedItems('reportResults', samplesWithTests).map((sample) => {
      const stats = window.AppDatabase.statsForSample(sample.code);
      return `<tr>
        <td><strong>${window.AppDatabase.esc(sample.code)}</strong></td>
        <td>${window.AppDatabase.esc(sample.commodity)}</td>
        <td>${stats.n}</td>
        <td>${window.AppDatabase.fmt(stats.avg)}</td>
        <td>${window.AppDatabase.esc(stats.tDecision || (stats.n < 2 ? 'Data belum cukup' : (stats.pass ? 'Memenuhi' : 'Tidak Memenuhi')))}</td>
        <td><div class="actions" style="margin:0"><button class="btn" onclick='openFinalReportForSample(${window.AppDatabase.jsArg(sample.code)})'>Lihat Laporan Akhir</button></div></td>
      </tr>`;
    }).join('');
    window.AppDatabase.renderPagination('reportResults', samplesWithTests.length, renderReportResults);
  }

  window.openFinalReportForSample = function (code) {
    document.querySelectorAll('.nav button').forEach((item) => item.classList.remove('active'));
    const btn = document.querySelector('.nav button[data-view="finalReport"]');
    if (btn) btn.classList.add('active');
    document.querySelectorAll('.view').forEach((view) => view.classList.add('hidden'));
    const viewEl = document.getElementById('view-finalReport');
    if (viewEl) viewEl.classList.remove('hidden');
    document.getElementById('pageTitle').textContent = 'Laporan Hasil Uji';
    document.getElementById('pageLead').textContent = 'Tampilkan ringkasan hasil pengujian sensori per parameter atau atribut dengan rerata skor, standar deviasi, rentang skor, dan kesimpulan statistik.';
    document.getElementById('finalReportSample').value = code;
    window.AppDatabase.setFinalReportCalculated(true);
    window.MenuFinalReport.render();
  };

  window.MenuReportResults = { render: renderReportResults, bindEvents: () => {} };
})();

(function () {
  function renderFinalReport() {
    const out = document.getElementById('finalReportOutput');
    const code = document.getElementById('finalReportSample').value || window.AppDatabase.getSamples()[0]?.code;
    const sample = window.AppDatabase.sampleByCode(code);
    if (!sample) {
      out.innerHTML = '<div class="empty">Belum ada sampel untuk dibuat laporan hasil uji.</div>';
      return;
    }
    if (!window.AppDatabase.getFinalReportCalculated()) {
      out.innerHTML = '<div class="empty">Pilih kode sampel, lalu tekan tombol Hitung Hasil untuk menampilkan ringkasan hasil pengujian sensori.</div>';
      return;
    }
    const rows = window.AppDatabase.parameterSummaryForSample(code);
    const stats = window.AppDatabase.statsForSample(code);
    const officer = document.getElementById('finalQualityOfficer').value || 'Nama';
    const officerNip = document.getElementById('finalQualityOfficerNip').value || 'NIP';
    const recommendation = stats.n < 2 ? 'Tambahkan minimal dua data panelis agar standar deviasi dan uji t dapat dihitung.' : stats.pass ? 'Produk memenuhi acuan mutu sensori. Standar deviasi lebih kecil dari 1 dan hasil uji t satu sampel tidak menunjukkan rata-rata di bawah standar.' : 'Produk belum dapat dinyatakan memenuhi acuan mutu. Tinjau ulang mutu sampel, konsistensi panelis, atau ulangi pengujian sesuai prosedur.';
    out.innerHTML = `<div class="report"><div class="letterhead"><img class="letterhead-logo" src="file:///C:/Users/HP/Downloads/Logo_Badan_Karantina_Indonesia%20(1).png" alt="Logo Badan Karantina Indonesia"><div><strong>Badan Karantina Indonesia</strong><span>Balai Karantina Hewan Ikan dan Tumbuhan Sulawesi Tenggara</span><span>Laboratorium Penguji</span></div><div class="letterhead-spacer" aria-hidden="true"></div></div><h3>Laporan Hasil Uji</h3><div class="scroll"><table><tbody><tr><th>Kode sampel</th><td>${window.AppDatabase.esc(sample.code)}</td><th>Produk/Komoditi</th><td>${window.AppDatabase.esc(sample.commodity)}</td></tr><tr><th>Nama pemohon</th><td>${window.AppDatabase.esc(sample.applicant)}</td><th>Jenis sampel</th><td>${window.AppDatabase.esc(sample.sampleType)}</td></tr><tr><th>Tanggal pengujian</th><td>${window.AppDatabase.esc(sample.date || '-')}</td><th>Standar mutu minimum</th><td>${window.AppDatabase.fmtId(window.AppDatabase.numberValue(sample.qualityStandard, 7), 1)}</td></tr></tbody></table></div><h4 style="margin-top:16px">B. RINGKASAN HASIL PENGUJIAN SENSORI</h4><div class="scroll"><table class="summary-table"><thead><tr><th>Parameter / Atribut</th><th>Jumlah Asesor</th><th>Rerata Skor</th><th>Standar Deviasi</th><th>Rentang Skor</th><th>Kesimpulan Statistik</th></tr></thead><tbody>${rows.map((row) => `<tr><td>${window.AppDatabase.esc(row.parameter)}</td><td>${row.assessors}</td><td>${window.AppDatabase.fmtId(row.avg)}</td><td>${window.AppDatabase.fmtId(row.deviation)}</td><td>${window.AppDatabase.esc(row.range)}</td><td class="${row.conclusion === 'Memenuhi' ? 'summary-pass' : 'summary-fail'}">${window.AppDatabase.esc(row.conclusion)}</td></tr>`).join('') || '<tr><td colspan="6">Belum ada data penilaian.</td></tr>'}</tbody></table></div><h4 style="margin-top:16px">C. Analisis Statistik Uji t-Satu Sampel</h4><div class="scroll"><table><tbody><tr><th>Rerata (x̄)</th><td>${window.AppDatabase.fmt(stats.avg)}</td><th>Standar deviasi (s)</th><td>${window.AppDatabase.fmt(stats.deviation)}</td></tr><tr><th>Rentang skor</th><td>${stats.range}</td><th>n / df</th><td>${stats.n} / ${stats.df >= 0 ? stats.df : '-'}</td></tr><tr><th>Standar mutu (μ)</th><td>${window.AppDatabase.fmt(stats.standard, 1)}</td><th>t hitung</th><td>${stats.tHitung === null ? '-' : window.AppDatabase.fmt(stats.tHitung, 3)}</td></tr><tr><th>t tabel satu sisi α 5%</th><td>${stats.critical === null ? '-' : window.AppDatabase.fmt(stats.critical, 3)}</td><th>Keputusan</th><td>${window.AppDatabase.esc(stats.tDecision)}</td></tr></tbody></table></div><h4 style="margin-top:16px">D. Kesimpulan Kategori Mutu dan Rekomendasi</h4><p><strong class="${stats.pass ? '' : 'pill fail'}">${stats.pass ? 'Memenuhi standar mutu' : 'Perlu tindak lanjut'}</strong></p><p>${window.AppDatabase.esc(recommendation)}</p><div class="signature"><div></div><div class="signature-card"><div class="signature-title">Penanggung Jawab Mutu</div><div class="signature-name">${window.AppDatabase.esc(officer)}</div><div class="signature-nip">${window.AppDatabase.esc(officerNip)}</div></div></div></div>`;
  }

  function bindEvents() {
    document.getElementById('finalReportSample').addEventListener('change', () => {
      window.AppDatabase.setFinalReportCalculated(false);
      renderFinalReport();
    });
    document.getElementById('finalQualityOfficer').addEventListener('input', renderFinalReport);
    document.getElementById('finalQualityOfficerNip').addEventListener('input', renderFinalReport);
    document.getElementById('calculateFinalReportBtn').addEventListener('click', () => {
      if (!document.getElementById('finalReportSample').value) {
        alert('Pilih sampel terlebih dahulu.');
        return;
      }
      window.AppDatabase.setFinalReportCalculated(true);
      renderFinalReport();
    });
    document.getElementById('printFinalBtn').addEventListener('click', () => {
      if (!window.AppDatabase.getFinalReportCalculated()) {
        alert('Tekan tombol Hitung Hasil terlebih dahulu sebelum mencetak laporan.');
        return;
      }
      window.print();
    });
  }

  window.MenuFinalReport = { render: renderFinalReport, bindEvents };
})();

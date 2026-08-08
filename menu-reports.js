(function () {
  function renderReport() {
    const out = document.getElementById('reportOutput');
    const code = document.getElementById('reportSample').value || window.AppDatabase.getSamples()[0]?.code;
    const sample = window.AppDatabase.sampleByCode(code);
    if (!sample) {
      out.innerHTML = '<div class="empty">Belum ada sampel untuk dibuat laporan.</div>';
      return;
    }
    if (!window.AppDatabase.getReportCalculated()) {
      out.innerHTML = '<div class="empty">Pilih kode sampel, lalu tekan tombol Hitung Hasil untuk menampilkan rerata asesor, analisis statistik, kesimpulan, dan laporan siap cetak.</div>';
      return;
    }
    const tests = window.AppDatabase.testsForSample(code);
    const rubric = window.AppDatabase.rubricForSample(code);
    const stats = window.AppDatabase.statsForSample(code);
    const officer = document.getElementById('qualityOfficer').value || 'Nama';
    const officerNip = document.getElementById('qualityOfficerNip').value || 'NIP';
    const matrixRows = tests.map((test, idx) => {
      const scoreText = rubric.map((item, index) => `${item.group} - ${item.name}: ${test.scores?.[`c${index}`] ?? '-'}`).join('; ');
      return `<tr><td style="width:34px">${idx + 1}</td><td style="width:120px">${window.AppDatabase.esc(test.panelist)}</td><td>${window.AppDatabase.esc(scoreText)}</td><td style="width:64px"><strong>${window.AppDatabase.fmt(window.AppDatabase.testAverage(test))}</strong></td></tr>`;
    }).join('');
    const recommendation = stats.n < 2 ? 'Tambahkan minimal dua data panelis agar standar deviasi dan uji t dapat dihitung.' : stats.pass ? 'Produk memenuhi acuan mutu sensori. Standar deviasi lebih kecil dari 1 dan hasil uji t satu sampel tidak menunjukkan rata-rata di bawah standar.' : 'Produk belum dapat dinyatakan memenuhi acuan mutu. Tinjau ulang mutu sampel, konsistensi panelis, atau ulangi pengujian sesuai prosedur.';
    out.innerHTML = `<div class="report"><div class="letterhead"><img class="letterhead-logo" src="file:///C:/Users/HP/Downloads/Logo_Badan_Karantina_Indonesia%20(1).png" alt="Logo Badan Karantina Indonesia"><div><strong>Badan Karantina Indonesia</strong><span>Balai Karantina Hewan Ikan dan Tumbuhan Sulawesi Tenggara</span><span>Laboratorium Penguji</span></div><div class="letterhead-spacer" aria-hidden="true"></div></div><h3>Laporan Hasil Uji Sementara Sensori Produk Perikanan</h3><h4>A. Informasi Umum</h4><div class="scroll"><table><tbody><tr><th>Tanggal pengujian</th><td>${window.AppDatabase.esc(sample.date || '-')}</td><th>Lokasi pengambilan data</th><td>${window.AppDatabase.esc(sample.location)}</td></tr><tr><th>Produk yang diuji</th><td>${window.AppDatabase.esc(sample.commodity)}</td><th>Kode sampel</th><td>${window.AppDatabase.esc(sample.code)}</td></tr><tr><th>Kondisi sampel</th><td>${window.AppDatabase.esc(sample.condition)}</td><th>Jenis sampel</th><td>${window.AppDatabase.esc(sample.sampleType)}</td></tr><tr><th>Jumlah sampel</th><td>${window.AppDatabase.esc(sample.sampleCount || '-')}</td><th>Jumlah asesor sensori</th><td>${stats.n}</td></tr><tr><th>Suhu ruangan</th><td>${window.AppDatabase.esc(sample.roomTemp || '-')} °C</td><th>Suhu sampel</th><td>${window.AppDatabase.esc(sample.sampleTemp || '-')} °C</td></tr><tr><th>Nama pemohon</th><td>${window.AppDatabase.esc(sample.applicant)}</td><th>Wadah</th><td>${window.AppDatabase.esc(sample.container || '-')}</td></tr><tr><th>Persiapan</th><td colspan="3">${window.AppDatabase.esc(sample.notes || window.AppDatabase.testGuidance[sample.location] || '-')}</td></tr></tbody></table></div><h4 style="margin-top:18px">B. Data Hasil Pengujian (Matriks Respon)</h4><div class="scroll"><table><thead><tr><th style="width:34px">No</th><th style="width:120px">Panelis/Asesor</th><th>Nilai Parameter</th><th style="width:64px">Rerata</th></tr></thead><tbody>${matrixRows || '<tr><td colspan="4">Belum ada data penilaian.</td></tr>'}</tbody></table></div><h4 style="margin-top:18px">C. Analisis Statistik Uji t-Satu Sampel</h4><p>Nilai akhir dihitung dari rerata nilai setiap panelis/asesor. Jika lebih dari satu panelis menilai sampel yang sama, seluruh rerata panelis dirata-ratakan kembali menjadi nilai mutu sampel.</p><div class="scroll"><table><tbody><tr><th>Rerata (x̄)</th><td>${window.AppDatabase.fmt(stats.avg)}</td><th>Standar deviasi (s)</th><td>${window.AppDatabase.fmt(stats.deviation)}</td></tr><tr><th>Rentang skor</th><td>${stats.range}</td><th>n / df</th><td>${stats.n} / ${stats.df >= 0 ? stats.df : '-'}</td></tr><tr><th>Standar mutu (μ)</th><td>${window.AppDatabase.fmt(stats.standard, 1)}</td><th>t hitung</th><td>${stats.tHitung === null ? '-' : window.AppDatabase.fmt(stats.tHitung, 3)}</td></tr><tr><th>t tabel satu sisi α 5%</th><td>${stats.critical === null ? '-' : window.AppDatabase.fmt(stats.critical, 3)}</td><th>Keputusan</th><td>${window.AppDatabase.esc(stats.tDecision)}</td></tr></tbody></table></div><h4 style="margin-top:18px">D. Kesimpulan Kategori Mutu dan Rekomendasi</h4><p><strong class="${stats.pass ? '' : 'pill fail'}">${stats.pass ? 'Memenuhi standar mutu' : 'Perlu tindak lanjut'}</strong></p><p>${window.AppDatabase.esc(recommendation)}</p><div class="signature"><div></div><div class="signature-card"><div class="signature-title">Penanggung Jawab Mutu</div><div class="signature-name">${window.AppDatabase.esc(officer)}</div><div class="signature-nip">${window.AppDatabase.esc(officerNip)}</div></div></div></div>`;
  }

  function bindEvents() {
    document.getElementById('reportSample').addEventListener('change', () => {
      window.AppDatabase.setReportCalculated(false);
      renderReport();
    });
    document.getElementById('qualityOfficer').addEventListener('input', renderReport);
    document.getElementById('qualityOfficerNip').addEventListener('input', renderReport);
    document.getElementById('calculateReportBtn').addEventListener('click', () => {
      if (!document.getElementById('reportSample').value) {
        alert('Pilih sampel terlebih dahulu.');
        return;
      }
      window.AppDatabase.setReportCalculated(true);
      renderReport();
    });
    document.getElementById('printBtn').addEventListener('click', () => {
      if (!window.AppDatabase.getReportCalculated()) {
        alert('Tekan tombol Hitung Hasil terlebih dahulu sebelum mencetak laporan.');
        return;
      }
      window.print();
    });
  }

  window.MenuReports = { render: renderReport, bindEvents };
})();

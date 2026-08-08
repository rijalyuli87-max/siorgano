(function () {
  function renderSamples() {
    const rows = document.getElementById('sampleRows');
    const samples = window.AppDatabase.getSamples();
    if (!samples.length) {
      rows.innerHTML = '<tr><td colspan="7"><div class="empty">Belum ada sampel. Tambahkan data sampel pertama untuk mulai pengujian.</div></td></tr>';
      window.AppDatabase.renderPagination('samples', 0, renderSamples);
      return;
    }
    rows.innerHTML = window.AppDatabase.paginatedItems('samples', samples).map((sample) => {
      const stats = window.AppDatabase.statsForSample(sample.code);
      const badge = stats.n ? `<span class="pill ${stats.pass ? '' : 'warn'}">${stats.n} panelis, rerata ${window.AppDatabase.fmt(stats.avg)}</span>` : '<span class="pill warn">Belum diuji</span>';
      return `<tr>
        <td><strong>${window.AppDatabase.esc(sample.code)}</strong><br>${badge}</td>
        <td>${window.AppDatabase.esc(sample.commodity)}</td>
        <td>${window.AppDatabase.esc(sample.applicant)}</td>
        <td>${window.AppDatabase.esc(sample.sampleType)}</td>
        <td>${window.AppDatabase.esc(sample.condition)}</td>
        <td>${window.AppDatabase.esc(sample.location)}</td>
        <td>
          <div class="actions" style="margin:0">
            <button class="btn secondary" onclick='editSample(${window.AppDatabase.jsArg(sample.code)})'>Edit</button>
            <button class="btn danger" onclick='deleteSample(${window.AppDatabase.jsArg(sample.code)})'>Hapus</button>
          </div>
        </td>
      </tr>`;
    }).join('');
    window.AppDatabase.renderPagination('samples', samples.length, renderSamples);
  }

  function bindEvents() {
    const form = document.getElementById('sampleForm');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = window.AppDatabase.formData(form);
      const duplicate = window.AppDatabase.getSamples().some((sample) => sample.code === data.code && sample.code !== window.AppDatabase.getEditingSampleCode());
      if (duplicate) {
        alert('Kode sampel sudah digunakan.');
        return;
      }
      if (window.AppDatabase.getEditingSampleCode()) {
        window.AppDatabase.updateSample(window.AppDatabase.getEditingSampleCode(), data);
      } else {
        window.AppDatabase.addSample(data);
      }
      window.AppDatabase.resetEditingSample();
      form.reset();
      form.elements.date.value = window.AppDatabase.today();
      form.elements.sampleCount.value = 1;
      form.elements.qualityStandard.value = 7;
      document.getElementById('saveSampleBtn').lastChild.textContent = ' Simpan Sampel';
      window.AppDatabase.saveDb();
    });

    document.getElementById('resetSampleBtn').addEventListener('click', () => {
      window.AppDatabase.resetEditingSample();
      form.reset();
      form.elements.date.value = window.AppDatabase.today();
      form.elements.sampleCount.value = 1;
      form.elements.qualityStandard.value = 7;
      document.getElementById('saveSampleBtn').lastChild.textContent = ' Simpan Sampel';
    });
  }

  window.editSample = function (code) {
    const sample = window.AppDatabase.sampleByCode(code);
    if (!sample) return;
    window.AppDatabase.setEditingSampleCode(code);
    const form = document.getElementById('sampleForm');
    Object.entries(sample).forEach(([key, value]) => {
      if (form.elements[key]) form.elements[key].value = value;
    });
    document.getElementById('saveSampleBtn').lastChild.textContent = ' Perbarui Sampel';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  window.deleteSample = function (code) {
    if (!confirm(`Hapus sampel ${code} dan seluruh data pengujiannya?`)) return;
    window.AppDatabase.deleteSample(code);
  };

  window.MenuSamples = { render: renderSamples, bindEvents };
})();

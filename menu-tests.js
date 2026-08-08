(function () {
  function renderRubric() {
    const wrap = document.getElementById('rubricWrap');
    const select = document.getElementById('testForm').elements.sampleCode;
    const code = select.value;
    const rubric = window.AppDatabase.rubricForSample(code);
    if (!code) {
      wrap.innerHTML = '<div class="empty">Tambahkan sampel terlebih dahulu sebelum mengisi penilaian.</div>';
      return;
    }
    wrap.innerHTML = rubric.map((criterion, index) => {
      const key = `c${index}`;
      const opts = criterion.options.map(([score, text]) => `
        <label class="option">
          <span><input type="radio" name="${key}" value="${score}" required> <span class="score-badge">${score}</span></span>
          <span>${window.AppDatabase.esc(text)}</span>
        </label>`).join('');
      return `<div class="criterion">
        <div class="criterion-head"><span>${window.AppDatabase.esc(criterion.group)} - ${window.AppDatabase.esc(criterion.name)}</span><span>Nilai</span></div>
        <div class="options">${opts}</div>
      </div>`;
    }).join('');
  }

  function renderMatrix() {
    const wrap = document.getElementById('responseMatrix');
    const tests = window.AppDatabase.getTests();
    if (!tests.length) {
      wrap.innerHTML = '<div class="empty">Belum ada data penilaian panelis.</div>';
      return;
    }
    const rows = window.AppDatabase.paginatedItems('matrix', tests).map((test) => {
      const sample = window.AppDatabase.sampleByCode(test.sampleCode);
      const rubric = window.AppDatabase.rubricForSample(test.sampleCode);
      const scores = rubric.map((criterion, index) => `<div>${window.AppDatabase.esc(criterion.group)} - ${window.AppDatabase.esc(criterion.name)}: <strong>${window.AppDatabase.esc(test.scores?.[`c${index}`] ?? '-')}</strong></div>`).join('');
      return `<tr>
        <td>${window.AppDatabase.esc(test.sampleCode)}</td>
        <td>${window.AppDatabase.esc(sample?.commodity || '-')}</td>
        <td>${window.AppDatabase.esc(test.panelist)}</td>
        <td>${window.AppDatabase.esc(test.date)}</td>
        <td>${scores}</td>
        <td><strong>${window.AppDatabase.fmt(window.AppDatabase.testAverage(test))}</strong></td>
        <td><button class="btn danger" onclick='deleteTest(${window.AppDatabase.jsArg(test.id)})'>Hapus</button></td>
      </tr>`;
    }).join('');
    wrap.innerHTML = `<div class="scroll"><table><thead><tr><th>Kode</th><th>Komoditi</th><th>Panelis</th><th>Tanggal</th><th>Skor Parameter</th><th>Rerata Panelis</th><th>Aksi</th></tr></thead><tbody>${rows}</tbody></table></div><div id="matrixPagination"></div>`;
    window.AppDatabase.renderPagination('matrix', tests.length, renderMatrix);
  }

  function bindEvents() {
    const form = document.getElementById('testForm');
    const select = form.elements.sampleCode;
    select.addEventListener('change', renderRubric);

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = window.AppDatabase.formData(form);
      const panelistName = form.elements.panelistId.selectedOptions[0]?.textContent.replace(/\s*\([^)]*\)\s*$/, '').trim() || data.panelist || '';
      const alreadyTested = window.AppDatabase.getTests().some((test) => test.sampleCode === data.sampleCode && (test.panelistId === data.panelistId || (!test.panelistId && test.panelist === panelistName)));
      if (alreadyTested) {
        alert('Anda sudah melakukan pengujian pada sampel ini.');
        return;
      }
      const rubric = window.AppDatabase.rubricForSample(data.sampleCode);
      const scores = {};
      rubric.forEach((_, index) => {
        scores[`c${index}`] = Number(data[`c${index}`]);
      });
      window.AppDatabase.addTest({ id: window.AppDatabase.uid(), sampleCode: data.sampleCode, panelistId: data.panelistId, panelist: panelistName, date: data.date || window.AppDatabase.today(), scores });
      form.reset();
      form.elements.date.value = window.AppDatabase.today();
      form.elements.sampleCode.value = data.sampleCode;
      renderRubric();
    });

    document.getElementById('resetTestBtn').addEventListener('click', () => {
      const selected = form.elements.sampleCode.value;
      form.reset();
      form.elements.date.value = window.AppDatabase.today();
      form.elements.sampleCode.value = selected;
      renderRubric();
    });
  }

  window.deleteTest = function (id) {
    if (!confirm('Hapus data penilaian ini?')) return;
    window.AppDatabase.deleteTest(id);
  };

  window.MenuTests = { render: () => { renderRubric(); renderMatrix(); }, bindEvents };
})();

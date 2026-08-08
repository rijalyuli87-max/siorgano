(function () {
  const STORAGE_KEY = 'organoleptik-sni-2346-app-v1';
  const state = {
    db: loadDb(),
    editingSampleCode: null,
    editingTestId: null,
    reportCalculated: false,
    finalReportCalculated: false
  };

  const rubrics = {
    'Ikan Segar': [
      { group: 'Kenampakan', name: 'Mata', options: [[9, 'Bola mata cembung, jernih dan mengkilap'], [7, 'Bola mata rata, sedikit keruh'], [5, 'Bola mata cekung, keruh']] },
      { group: 'Bau', name: 'Aroma', options: [[9, 'Sangat segar'], [7, 'Segar'], [5, 'Netral atau asam']] },
      { group: 'Tekstur', name: 'Kepadatan', options: [[9, 'Padat dan kompak'], [7, 'Padat'], [5, 'Kurang padat']] }
    ],
    'Ikan Beku': [
      { group: 'Kenampakan', name: 'Frozen block', options: [[9, 'Rata, bening, seluruh permukaan dilapisi es'], [7, 'Kurang rata'], [5, 'Tidak rata']] },
      { group: 'Bau', name: 'Aroma', options: [[9, 'Segar'], [7, 'Netral'], [5, 'Apek']] },
      { group: 'Tekstur', name: 'Elastisitas', options: [[9, 'Kompak'], [7, 'Cukup kompak'], [5, 'Lunak']] }
    ],
    'Ikan Asin Kering': [
      { group: 'Kenampakan', name: 'Visual', options: [[9, 'Bersih dan cerah'], [7, 'Cukup cerah'], [5, 'Kusam']] },
      { group: 'Bau', name: 'Aroma', options: [[9, 'Spesifik jenis kuat'], [7, 'Spesifik jenis kurang kuat'], [5, 'Tengik']] },
      { group: 'Tekstur', name: 'Kekeringan', options: [[9, 'Padat dan kering'], [7, 'Padat'], [5, 'Rapuh']] }
    ],
    'Ubur-ubur Asin': [
      { group: 'Kenampakan', name: 'Warna dan kebersihan', options: [[9, 'Cerah, coklat kekuningan, bersih, terang'], [7, 'Cerah, coklat muda, bersih'], [5, 'Coklat muda'], [3, 'Coklat muda, kusam'], [1, 'Coklat tua']] },
      { group: 'Bau', name: 'Aroma', options: [[9, 'Spesifik ubur-ubur asin'], [7, 'Kurang spesifik ubur-ubur asin'], [5, 'Netral'], [3, 'Agak apak'], [1, 'Apak, busuk']] },
      { group: 'Tekstur', name: 'Elastisitas', options: [[9, 'Sangat elastis'], [7, 'Elastis'], [5, 'Tidak elastis'], [3, 'Agak rapuh'], [1, 'Rapuh']] }
    ],
    'Gurita Mentah Beku': [
      { group: 'Dalam keadaan beku', name: 'Lapisan es', options: [[9, 'Rata, bening, seluruh permukaan dilapisi es'], [7, 'Tidak rata, bening, bagian permukaan produk yang tidak dilapisi es kurang lebih 30%'], [5, 'Tidak rata, bagian permukaan yang tidak dilapisi es kurang dari 50%']] },
      { group: 'Dalam keadaan beku', name: 'Pengeringan (dehidrasi)', options: [[9, 'Tidak ada pengeringan pada permukaan produk'], [7, 'Pengeringan pada permukaan produk kurang lebih 30%'], [5, 'Pengeringan pada permukaan produk kurang dari 50%']] },
      { group: 'Dalam keadaan beku', name: 'Perubahan warna (diskolorasi)', options: [[9, 'Belum mengalami perubahan warna pada permukaan produk'], [7, 'Perubahan warna pada permukaan produk kurang lebih 30%'], [5, 'Perubahan warna pada permukaan produk kurang dari 50%']] },
      { group: 'Sesudah dilelehkan (thawing)', name: 'Kenampakan', options: [[9, 'Mulut tentakel (mulut hisap) terbuka dan menonjol, warna spesifik jenis, cemerlang'], [7, 'Mulut tentakel terbuka dan rata, warna spesifik jenis, kurang cemerlang'], [5, 'Mulut tentakel rata warna spesifik berubah menjadi merah muda (pink)']] },
      { group: 'Sesudah dilelehkan (thawing)', name: 'Bau', options: [[9, 'Bau sangat segar spesifik produk'], [7, 'Bau segar spesifik produk'], [5, 'Mulai tercium bau busuk']] },
      { group: 'Sesudah dilelehkan (thawing)', name: 'Tekstur', options: [[9, 'Elastis dan padat'], [7, 'Kurang elastis dan kurang padat'], [5, 'Tidak elastis dan agak lunak']] }
    ]
  };

  const testGuidance = {
    Laboratorium: 'Contoh disajikan dalam bilik pencicipan, dilengkapi air minum dan peralatan sesuai prosedur.',
    Lapang: 'Contoh disajikan dalam wadah berwarna netral dengan tisu dan peralatan sesuai kebutuhan.'
  };

  function today() { return new Date().toISOString().slice(0, 10); }
  function uid() { return Math.random().toString(36).slice(2) + Date.now().toString(36); }

  function loadDb() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return parsed && Array.isArray(parsed.samples) && Array.isArray(parsed.tests) ? parsed : { samples: [], tests: [] };
    } catch {
      return { samples: [], tests: [] };
    }
  }

  function saveDb() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.db));
    window.dispatchEvent(new CustomEvent('database:changed'));
  }

  function getDb() { return state.db; }
  function getSamples() { return state.db.samples; }
  function getTests() { return state.db.tests; }
  function sampleByCode(code) { return state.db.samples.find((sample) => sample.code === code); }
  function testsForSample(code) { return state.db.tests.filter((test) => test.sampleCode === code); }
  function rubricForSample(code) { const sample = sampleByCode(code); return rubrics[sample?.sampleType] || []; }
  function numberValue(value, fallback = 0) { const parsed = Number(String(value ?? '').replace(',', '.')); return Number.isFinite(parsed) ? parsed : fallback; }
  function mean(values) { return values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0; }
  function sd(values) { if (values.length < 2) return 0; const avg = mean(values); const variance = values.reduce((sum, value) => sum + Math.pow(value - avg, 2), 0) / (values.length - 1); return Math.sqrt(variance); }
  function scoreValues(test) { return Object.values(test.scores || {}).map(Number).filter(Number.isFinite); }
  function testAverage(test) { const values = scoreValues(test); return values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0; }
  function samplePanelistMeans(code) { return testsForSample(code).map(testAverage).filter(Number.isFinite); }
  function fmt(value, digits = 2) { return Number.isFinite(value) ? value.toFixed(digits) : '-'; }
  function fmtId(value, digits = 2) { return Number.isFinite(value) ? value.toFixed(digits).replace('.', ',') : '-'; }
  function esc(value) { return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char])); }
  function jsArg(value) { return JSON.stringify(String(value ?? '')).replace(/</g, '\\u003c'); }
  const PAGE_SIZES = [10, 20, 30, 50, 100];
  const paginationState = {
    samples: { page: 1, size: 10 },
    matrix: { page: 1, size: 10 },
    results: { page: 1, size: 10 },
    reportResults: { page: 1, size: 10 }
  };
  function paginatedItems(key, items) {
    const state = paginationState[key];
    const totalPages = Math.max(1, Math.ceil(items.length / state.size));
    state.page = Math.min(Math.max(1, state.page), totalPages);
    const start = (state.page - 1) * state.size;
    return items.slice(start, start + state.size);
  }
  function renderPagination(key, total, renderFn) {
    const container = document.getElementById(`${key}Pagination`);
    if (!container) return;
    if (!total) {
      container.innerHTML = '';
      return;
    }
    const state = paginationState[key];
    const totalPages = Math.max(1, Math.ceil(total / state.size));
    state.page = Math.min(Math.max(1, state.page), totalPages);
    const start = (state.page - 1) * state.size + 1;
    const end = Math.min(total, state.page * state.size);
    const options = PAGE_SIZES.map((size) => `<option value="${size}" ${size === state.size ? 'selected' : ''}>${size}</option>`).join('');
    container.innerHTML = `<div class="pagination" data-pagination-key="${esc(key)}"><label>Page Size:<select data-pagination-size="${esc(key)}">${options}</select></label><span>${start} to ${end} of ${total}</span><span class="pagination-pages"><button class="pagination-button" type="button" data-pagination-page="1" ${state.page <= 1 ? 'disabled' : ''} title="Halaman pertama">|&lt;</button><button class="pagination-button" type="button" data-pagination-page="${state.page - 1}" ${state.page <= 1 ? 'disabled' : ''} title="Halaman sebelumnya">&lt;</button><strong>Page ${state.page} of ${totalPages}</strong><button class="pagination-button" type="button" data-pagination-page="${state.page + 1}" ${state.page >= totalPages ? 'disabled' : ''} title="Halaman berikutnya">&gt;</button><button class="pagination-button" type="button" data-pagination-page="${totalPages}" ${state.page >= totalPages ? 'disabled' : ''} title="Halaman terakhir">&gt;|</button></span></div>`;
    container.querySelector('[data-pagination-size]')?.addEventListener('change', (event) => {
      state.size = Number(event.target.value) || 10;
      state.page = 1;
      renderFn();
    });
    container.querySelectorAll('[data-pagination-page]').forEach((button) => {
      button.addEventListener('click', () => {
        state.page = Number(button.dataset.paginationPage) || 1;
        renderFn();
      });
    });
  }
  function resetPagination(key) {
    if (paginationState[key]) paginationState[key].page = 1;
  }
  function setTablePage(key, page, renderFn) {
    if (!paginationState[key]) return;
    paginationState[key].page = Number(page) || 1;
    renderFn();
  }
  function setTablePageSize(key, size, renderFn) {
    if (!paginationState[key]) return;
    paginationState[key].size = Number(size) || 10;
    paginationState[key].page = 1;
    renderFn();
  }
  function tCriticalOneTail005(df) { const table = { 1: 6.314, 2: 2.920, 3: 2.353, 4: 2.132, 5: 2.015, 6: 1.943, 7: 1.895, 8: 1.860, 9: 1.833, 10: 1.812, 11: 1.796, 12: 1.782, 13: 1.771, 14: 1.761, 15: 1.753, 16: 1.746, 17: 1.740, 18: 1.734, 19: 1.729, 20: 1.725, 21: 1.721, 22: 1.717, 23: 1.714, 24: 1.711, 25: 1.708, 26: 1.706, 27: 1.703, 28: 1.701, 29: 1.699, 30: 1.697 }; if (df < 1) return null; if (df <= 30) return table[df]; if (df <= 40) return 1.684; if (df <= 60) return 1.671; if (df <= 120) return 1.658; return 1.645; }
  function statsForSample(code) {
    const sample = sampleByCode(code);
    const values = samplePanelistMeans(code);
    const avg = mean(values);
    const deviation = sd(values);
    const standard = numberValue(sample?.qualityStandard, 7);
    const n = values.length;
    const tHitung = n > 1 && deviation > 0 ? (avg - standard) / (deviation / Math.sqrt(n)) : null;
    const df = n - 1;
    const critical = tCriticalOneTail005(df);
    const tDecision = tHitung === null || critical === null ? 'Data belum cukup untuk uji t' : (tHitung < -critical ? 'Tolak H0: rata-rata lebih kecil dari standar mutu' : 'Gagal menolak H0: memenuhi standar mutu');
    const sdOk = deviation < 1;
    const pass = n > 1 && avg + 0.000001 >= standard && sdOk && !(tHitung !== null && critical !== null && tHitung < -critical);
    return { values, avg, deviation, standard, n, tHitung, df, critical, range: values.length ? `${Math.min(...values).toFixed(2)} - ${Math.max(...values).toFixed(2)}` : '-', sdOk, pass, tDecision };
  }

  function parameterSummaryForSample(code) {
    const sample = sampleByCode(code);
    const rubric = rubrics[sample?.sampleType] || [];
    const tests = testsForSample(code);
    const standard = numberValue(sample?.qualityStandard, 7);
    const groups = [];
    const order = ['Kenampakan', 'Daging', 'Bau', 'Textur', 'Rasa', 'Jamur', 'Pengeringan', 'Perubahan Warna'];
    rubric.forEach((criterion, index) => {
      const key = (criterion.group || '').toLowerCase().includes('kenampakan') ? 'Kenampakan' : (criterion.group || '').toLowerCase().includes('bau') ? 'Bau' : (criterion.group || '').toLowerCase().includes('tekstur') ? 'Textur' : (criterion.group || '').toLowerCase().includes('daging') ? 'Daging' : (criterion.group || '').toLowerCase().includes('rasa') ? 'Rasa' : (criterion.group || '').toLowerCase().includes('jamur') ? 'Jamur' : (criterion.group || '').toLowerCase().includes('pengeringan') ? 'Pengeringan' : (criterion.group || '').toLowerCase().includes('warna') ? 'Perubahan Warna' : String(criterion.group || '').trim();
      let group = groups.find((item) => item.name === key);
      if (!group) { group = { name: key, indexes: [] }; groups.push(group); }
      group.indexes.push(index);
    });
    return groups.map((group) => {
      const assessorScores = tests.map((test) => {
        const values = group.indexes.map((index) => Number(test.scores?.[`c${index}`])).filter(Number.isFinite); return values.length ? mean(values) : null; 
      }).filter((value) => value !== null);
      const avg = mean(assessorScores);
      const deviation = sd(assessorScores);
      const range = assessorScores.length ? `${Math.min(...assessorScores).toFixed(0)} - ${Math.max(...assessorScores).toFixed(0)}` : '-';
      const pass = assessorScores.length > 0 && avg + 0.000001 >= standard;
      return { parameter: group.name, assessors: assessorScores.length, avg, deviation, range, conclusion: pass ? 'Memenuhi' : 'Tidak Memenuhi' };
    }).sort((a, b) => {
      const indexA = order.indexOf(a.parameter); const indexB = order.indexOf(b.parameter); return (indexA === -1 ? 99 : indexA) - (indexB === -1 ? 99 : indexB);
    });
  }

  function addSample(data) { state.db.samples.push(data); saveDb(); }
  function updateSample(code, data) { state.db.samples = state.db.samples.map((sample) => sample.code === code ? data : sample); state.db.tests = state.db.tests.map((test) => test.sampleCode === code ? { ...test, sampleCode: data.code } : test); saveDb(); }
  function deleteSample(code) { state.db.samples = state.db.samples.filter((sample) => sample.code !== code); state.db.tests = state.db.tests.filter((test) => test.sampleCode !== code); saveDb(); }
  function addTest(data) { state.db.tests.push(data); saveDb(); }
  function deleteTest(id) { state.db.tests = state.db.tests.filter((test) => test.id !== id); saveDb(); }

  function buildSamplesExcelHtml() {
    const rows = getSamples().map((sample) => `<tr><td>${esc(sample.code)}</td><td>${esc(sample.commodity)}</td><td>${esc(sample.applicant)}</td><td>${esc(sample.sampleType)}</td><td>${esc(sample.container)}</td><td>${esc(sample.condition)}</td><td>${esc(sample.location)}</td><td>${esc(sample.date)}</td><td>${esc(sample.roomTemp)}</td><td>${esc(sample.sampleTemp)}</td><td>${esc(sample.sampleCount)}</td><td>${fmtId(numberValue(sample.qualityStandard, 7), 1)}</td><td>${esc(sample.notes)}</td></tr>`).join('');
    return `<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:Arial,sans-serif}table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:6px;font-size:12px}th{background:#d9eaf7;font-weight:bold}</style></head><body><h1>Data Sampel</h1><table><thead><tr><th>Kode Sampel</th><th>Nama Komoditi</th><th>Nama Pemohon</th><th>Jenis Sampel</th><th>Wadah</th><th>Kondisi Sampel</th><th>Lokasi</th><th>Tanggal</th><th>Suhu Ruangan</th><th>Suhu Sampel</th><th>Jumlah Sampel</th><th>Standar Mutu</th><th>Catatan</th></tr></thead><tbody>${rows || '<tr><td colspan="13">Belum ada data sampel.</td></tr>'}</tbody></table></body></html>`;
  }

  function normalizeImportHeader(value) { return String(value || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function cellText(cell) { return String(cell?.textContent || '').replace(/\u00a0/g, ' ').trim(); }
  function mapSampleImportRow(headers, cells) {
    const aliases = {
      code: ['kode sampel', 'kode'],
      commodity: ['nama komoditi', 'komoditi', 'produk/komoditi', 'produk yang diuji'],
      applicant: ['nama pemohon', 'pemohon', 'nama pemohon / perusahaan'],
      sampleType: ['jenis sampel', 'jenis'],
      container: ['wadah'],
      condition: ['kondisi sampel', 'kondisi'],
      location: ['lokasi', 'lokasi pengambilan data'],
      date: ['tanggal', 'tanggal pengujian'],
      roomTemp: ['suhu ruangan', 'suhu ruangan (c)', 'suhu ruangan (°c)'],
      sampleTemp: ['suhu sampel', 'suhu sampel (c)', 'suhu sampel (°c)'],
      sampleCount: ['jumlah sampel'],
      qualityStandard: ['standar mutu', 'standar mutu minimum'],
      notes: ['catatan', 'persiapan']
    };
    const sample = {};
    Object.entries(aliases).forEach(([field, names]) => {
      const index = headers.findIndex((header) => names.includes(header));
      sample[field] = index >= 0 ? cellText(cells[index]) : '';
    });
    sample.code = sample.code.trim();
    return sample.code ? sample : null;
  }
  function parseSampleExcelText(text) {
    const parsed = new DOMParser().parseFromString(text, 'text/html');
    const tables = Array.from(parsed.querySelectorAll('table'));
    for (const table of tables) {
      const headers = Array.from(table.querySelectorAll('thead th')).map((cell) => normalizeImportHeader(cellText(cell)));
      if (!headers.includes('kode sampel')) continue;
      return Array.from(table.querySelectorAll('tbody tr')).map((row) => mapSampleImportRow(headers, Array.from(row.children))).filter(Boolean);
    }
    const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    if (!lines.length) return [];
    const delimiter = lines[0].includes(';') ? ';' : ',';
    const headers = lines[0].split(delimiter).map(normalizeImportHeader);
    if (!headers.includes('kode sampel')) return [];
    return lines.slice(1).map((line) => mapSampleImportRow(headers, line.split(delimiter).map((value) => ({ textContent: value })))).filter(Boolean);
  }
  function mergeImportedSamples(importedSamples) {
    const defaults = { commodity: '', applicant: '', sampleType: Object.keys(rubrics)[0] || '', container: '', condition: 'Segar', location: 'Laboratorium', date: today(), roomTemp: '', sampleTemp: '', sampleCount: '1', qualityStandard: '7', notes: '' };
    let added = 0;
      let skipped = 0;
    importedSamples.forEach((sample) => {
      const normalized = { ...defaults, ...sample, code: sample.code.trim() };
      const existingIndex = state.db.samples.findIndex((item) => item.code === normalized.code);
      if (existingIndex >= 0) {
        skipped += 1;
      } else {
        state.db.samples.push(normalized);
        added += 1;
      }
    });
    saveDb();
    return { added, skipped };
  }

  function buildResultsExcelHtml() {
    const rows = getSamples().filter((sample) => testsForSample(sample.code).length > 0).map((sample) => {
      const stats = statsForSample(sample.code);
      return `<tr><td>${esc(sample.code)}</td><td>${esc(sample.commodity)}</td><td>${stats.n}</td><td>${fmtId(stats.avg)}</td><td>${esc(stats.pass ? 'Memenuhi' : 'Tidak Memenuhi')}</td></tr>`;
    }).join('');
    return `<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:Arial,sans-serif}table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:6px;font-size:12px}th{background:#d9eaf7;font-weight:bold}</style></head><body><h1>Hasil Data Sampel</h1><table><thead><tr><th>Kode</th><th>Komoditi</th><th>Jumlah Panelis</th><th>Rerata</th><th>Kesimpulan</th></tr></thead><tbody>${rows || '<tr><td colspan="5">Belum ada sampel yang diuji.</td></tr>'}</tbody></table></body></html>`;
  }

  function buildExcelHtml() {
    const sampleRows = getSamples().map((sample) => {
      const stats = statsForSample(sample.code);
      return `<tr><td>${esc(sample.code)}</td><td>${esc(sample.commodity)}</td><td>${esc(sample.applicant)}</td><td>${esc(sample.sampleType)}</td><td>${esc(sample.container)}</td><td>${esc(sample.condition)}</td><td>${esc(sample.location)}</td><td>${esc(sample.date)}</td><td>${esc(sample.roomTemp)}</td><td>${esc(sample.sampleTemp)}</td><td>${esc(sample.sampleCount)}</td><td>${fmtId(numberValue(sample.qualityStandard, 7), 1)}</td><td>${fmtId(stats.avg)}</td><td>${fmtId(stats.deviation)}</td><td>${esc(stats.range)}</td><td>${esc(stats.pass ? 'Memenuhi' : 'Tidak Memenuhi')}</td><td>${esc(sample.notes)}</td></tr>`;
    }).join('');

    const testRows = getTests().map((test) => {
      const sample = sampleByCode(test.sampleCode);
      const rubric = rubricForSample(test.sampleCode);
      const scores = rubric.map((criterion, index) => `${criterion.group} - ${criterion.name}: ${test.scores?.[`c${index}`] ?? '-'}`).join('; ');
      return `<tr><td>${esc(test.sampleCode)}</td><td>${esc(sample?.commodity || '')}</td><td>${esc(sample?.sampleType || '')}</td><td>${esc(test.panelist)}</td><td>${esc(test.date)}</td><td>${esc(scores)}</td><td>${fmtId(testAverage(test))}</td></tr>`;
    }).join('');

    const summaryRows = getSamples().flatMap((sample) => parameterSummaryForSample(sample.code).map((row) => `<tr><td>${esc(sample.code)}</td><td>${esc(sample.commodity)}</td><td>${esc(row.parameter)}</td><td>${row.assessors}</td><td>${fmtId(row.avg)}</td><td>${fmtId(row.deviation)}</td><td>${esc(row.range)}</td><td>${esc(row.conclusion)}</td></tr>`)).join('');

    return `<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:Arial,sans-serif}table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:6px;font-size:12px}th{background:#d9eaf7;font-weight:bold}</style></head><body><h1>Database Pengujian Organoleptik</h1><h2>Data Sampel</h2><table><thead><tr><th>Kode Sampel</th><th>Nama Komoditi</th><th>Nama Pemohon</th><th>Jenis Sampel</th><th>Wadah</th><th>Kondisi Sampel</th><th>Lokasi</th><th>Tanggal</th><th>Suhu Ruangan</th><th>Suhu Sampel</th><th>Jumlah Sampel</th><th>Standar Mutu</th><th>Rerata</th><th>Standar Deviasi</th><th>Rentang Skor</th><th>Kesimpulan</th><th>Catatan</th></tr></thead><tbody>${sampleRows || '<tr><td colspan="17">Belum ada data sampel.</td></tr>'}</tbody></table><h2>Data Pengujian Panelis</h2><table><thead><tr><th>Kode Sampel</th><th>Komoditi</th><th>Jenis Sampel</th><th>Panelis</th><th>Tanggal</th><th>Skor Parameter</th><th>Rerata Panelis</th></tr></thead><tbody>${testRows || '<tr><td colspan="7">Belum ada data pengujian.</td></tr>'}</tbody></table><h2>Ringkasan Hasil Pengujian Sensori</h2><table><thead><tr><th>Kode Sampel</th><th>Komoditi</th><th>Parameter / Atribut</th><th>Jumlah Asesor</th><th>Rerata Skor</th><th>Standar Deviasi</th><th>Rentang Skor</th><th>Kesimpulan Statistik</th></tr></thead><tbody>${summaryRows || '<tr><td colspan="8">Belum ada ringkasan hasil.</td></tr>'}</tbody></table></body></html>`;
  }

  function buildReportResultsExcel() {
    const rows = getSamples().filter((sample) => testsForSample(sample.code).length > 0).map((sample) => {
      const stats = statsForSample(sample.code);
      return `<tr><td>${esc(sample.code)}</td><td>${esc(sample.commodity)}</td><td>${esc(sample.applicant)}</td><td>${fmtId(stats.avg)}</td><td>${fmtId(stats.deviation)}</td><td>${esc(stats.range)}</td><td>${esc(stats.pass ? 'Memenuhi' : 'Tidak Memenuhi')}</td></tr>`;
    }).join('');

    return `<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:Arial,sans-serif}table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:6px}</style></head><body><h1>Hasil Data Laporan Hasil Uji</h1><table><thead><tr><th>Kode Sampel</th><th>Komoditi</th><th>Pemohon</th><th>Rerata</th><th>Standar Deviasi</th><th>Rentang</th><th>Kesimpulan</th></tr></thead><tbody>${rows || '<tr><td colspan="7">Belum ada laporan hasil uji.</td></tr>'}</tbody></table></body></html>`;
  }

  function formData(form) { return Object.fromEntries(new FormData(form).entries()); }
  function fillSelectOptions(select) {
    if (!select) return;
    if (select.name === 'sampleType') {
      select.innerHTML = Object.keys(rubrics).map((type) => `<option>${type}</option>`).join('');
      return;
    }
    const options = getSamples().map((sample) => `<option value="${esc(sample.code)}">${esc(sample.code)} - ${esc(sample.commodity)}</option>`).join('');
    select.innerHTML = options || '<option value="">Belum ada sampel</option>';
    if (!select.value && getSamples()[0]) select.value = getSamples()[0].code;
  }

  function populateSampleSelects() {
    const selects = [document.getElementById('testForm')?.elements?.sampleCode, document.getElementById('reportSample'), document.getElementById('finalReportSample')].filter(Boolean);
    selects.forEach((select) => fillSelectOptions(select));
  }
  function getMetrics() { return { samples: state.db.samples.length, tests: state.db.tests.length, pass: state.db.samples.filter((sample) => statsForSample(sample.code).pass).length }; }

  window.AppDatabase = {
    STORAGE_KEY,
    rubrics,
    testGuidance,
    today,
    uid,
    state,
    loadDb,
    saveDb,
    getDb,
    getSamples,
    getTests,
    sampleByCode,
    testsForSample,
    rubricForSample,
    testAverage,
    fmt,
    fmtId,
    esc,
    jsArg,
    paginatedItems,
    renderPagination,
    resetPagination,
    numberValue,
    statsForSample,
    parameterSummaryForSample,
    addSample,
    updateSample,
    deleteSample,
    addTest,
    deleteTest,
    formData,
    fillSelectOptions,
    populateSampleSelects,
    getMetrics,
    buildExcelHtml,
    buildSamplesExcelHtml,
    parseSampleExcelText,
    mergeImportedSamples,
    buildResultsExcelHtml,
    buildReportResultsExcel,
    setEditingSampleCode(code) { state.editingSampleCode = code; },
    getEditingSampleCode() { return state.editingSampleCode; },
    resetEditingSample() { state.editingSampleCode = null; },
    setReportCalculated(value) { state.reportCalculated = value; },
    getReportCalculated() { return state.reportCalculated; },
    setFinalReportCalculated(value) { state.finalReportCalculated = value; },
    getFinalReportCalculated() { return state.finalReportCalculated; }
  };
})();

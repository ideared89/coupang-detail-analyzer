(() => {
  const state = {
    modes: { 1: 'url', 2: 'url' },
    fileHtml: { 1: '', 2: '' },
    samples: [],
    lastReport: null,
  };

  const els = {
    form: document.getElementById('analyzeForm'),
    keyword: document.getElementById('keywordInput'),
    url1: document.getElementById('url1'),
    url2: document.getElementById('url2'),
    html1: document.getElementById('html1'),
    html2: document.getElementById('html2'),
    file1: document.getElementById('file1'),
    file2: document.getElementById('file2'),
    fileStatus1: document.getElementById('fileStatus1'),
    fileStatus2: document.getElementById('fileStatus2'),
    alertBox: document.getElementById('alertBox'),
    btnAnalyze: document.getElementById('btnAnalyze'),
    btnReset: document.getElementById('btnReset'),
    btnExportMd: document.getElementById('btnExportMd'),
    btnExportJson: document.getElementById('btnExportJson'),
    sampleButtons: document.getElementById('sampleButtons'),
    resultsSection: document.getElementById('resultsSection'),
    reportTitle: document.getElementById('reportTitle'),
    reportTimestamp: document.getElementById('reportTimestamp'),
    kpiStrip: document.getElementById('kpiStrip'),
    productCards: document.getElementById('productCards'),
    keywordMatrix: document.getElementById('keywordMatrix'),
    checklistTableBody: document.querySelector('#checklistTable tbody'),
    insightsList: document.getElementById('insightsList'),
  };

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtPrice(val) {
    return typeof val === 'number' ? `${val.toLocaleString('ko-KR')}원` : '가격 미확인';
  }

  function fmtNum(val, suffix = '') {
    return typeof val === 'number' ? `${val.toLocaleString('ko-KR')}${suffix}` : '-';
  }

  function showAlert(msg) {
    els.alertBox.textContent = msg;
    els.alertBox.classList.remove('hidden');
  }

  function hideAlert() {
    els.alertBox.textContent = '';
    els.alertBox.classList.add('hidden');
  }

  function setMode(slot, mode) {
    state.modes[slot] = mode;
    document.querySelectorAll(`.mode-tab[data-slot="${slot}"]`).forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });
    document.querySelectorAll(`.mode-pane[data-slot="${slot}"]`).forEach((pane) => {
      pane.classList.toggle('active', pane.dataset.pane === mode);
    });
  }

  document.querySelectorAll('.mode-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      setMode(Number(btn.dataset.slot), btn.dataset.mode);
    });
  });

  [1, 2].forEach((slot) => {
    const fileInput = els[`file${slot}`];
    const statusEl = els[`fileStatus${slot}`];
    fileInput.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const text = await file.text();
      state.fileHtml[slot] = text;
      statusEl.textContent = `${file.name} (${Math.round(file.size / 1024)} KB 로드됨)`;
    });
  });

  async function loadSamples() {
    try {
      const res = await fetch('/api/samples');
      const data = await res.json();
      state.samples = data.samples || [];
      els.sampleButtons.innerHTML = state.samples
        .map(
          (s) =>
            `<button type="button" class="sample-chip" data-sample-id="${escapeHtml(s.id)}">${escapeHtml(s.keyword)}</button>`
        )
        .join('');

      els.sampleButtons.querySelectorAll('.sample-chip').forEach((btn) => {
        btn.addEventListener('click', () => applySample(btn.dataset.sampleId));
      });
    } catch {
      // ignore
    }
  }

  function applySample(sampleId) {
    const sample = state.samples.find((s) => s.id === sampleId);
    if (!sample) return;
    hideAlert();
    els.keyword.value = sample.keyword;
    sample.products.forEach((p, idx) => {
      const slot = idx + 1;
      setMode(slot, 'html');
      els[`url${slot}`].value = p.url || '';
      els[`html${slot}`].value = p.html.trim();
    });
    runAnalysis();
  }

  function buildPayload() {
    const products = [1, 2].map((slot) => {
      const mode = state.modes[slot];
      if (mode === 'url') {
        return { mode: 'url', url: els[`url${slot}`].value.trim(), label: `첫 번째 줄 상품 #${slot}` };
      }
      if (mode === 'file') {
        return { mode: 'html', html: state.fileHtml[slot], url: els[`url${slot}`].value.trim(), label: `첫 번째 줄 상품 #${slot}` };
      }
      return { mode: 'html', html: els[`html${slot}`].value.trim(), url: els[`url${slot}`].value.trim(), label: `첫 번째 줄 상품 #${slot}` };
    });

    return {
      keyword: els.keyword.value.trim(),
      products,
    };
  }

  async function runAnalysis() {
    hideAlert();
    const payload = buildPayload();
    if (!payload.keyword) {
      showAlert('분석할 품목(키워드)을 입력해주세요.');
      return;
    }

    els.btnAnalyze.disabled = true;
    els.btnAnalyze.querySelector('.btn-label').textContent = '상세페이지 분석 중...';

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        const warningMsg = data.warnings?.[0]?.message;
        showAlert(warningMsg ? `${data.error} — ${warningMsg}` : data.error || '분석에 실패했습니다.');
        return;
      }

      state.lastReport = data;
      renderReport(data);
      els.btnExportMd.disabled = false;
      els.btnExportJson.disabled = false;
      els.resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      showAlert(`서버 통신 중 오류가 발생했습니다: ${err.message}`);
    } finally {
      els.btnAnalyze.disabled = false;
      els.btnAnalyze.querySelector('.btn-label').textContent = '두 상품 상세페이지 분석하기';
    }
  }

  function renderReport(data) {
    const [p1, p2] = data.products;
    const comp = data.comparison;

    els.resultsSection.classList.remove('hidden');
    els.reportTitle.textContent = `'${data.keyword}' 첫 번째 줄 상위 2개 상품 분석`;
    els.reportTimestamp.textContent = new Date(data.analyzedAt).toLocaleString('ko-KR');

    // KPI strip
    const cheaperLabel =
      comp.cheaperProduct === 1 ? '상품 #1 우위' : comp.cheaperProduct === 2 ? '상품 #2 우위' : '동일 가격';
    const reviewGap =
      p1.reviewCount !== null && p2.reviewCount !== null
        ? `${Math.abs(p1.reviewCount - p2.reviewCount).toLocaleString('ko-KR')}건`
        : '-';

    els.kpiStrip.innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">가격 격차</div>
        <div class="kpi-value">${comp.priceDiff !== null ? fmtPrice(comp.priceDiff) : '-'}</div>
        <div class="kpi-sub">${escapeHtml(cheaperLabel)}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">리뷰 수 격차</div>
        <div class="kpi-value">${escapeHtml(reviewGap)}</div>
        <div class="kpi-sub">#1 ${fmtNum(p1.reviewCount)} vs #2 ${fmtNum(p2.reviewCount)}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">상세페이지 완성도</div>
        <div class="kpi-value">${p1.score}점 vs ${p2.score}점</div>
        <div class="kpi-sub">상품 #${comp.scoreLeader} 구성 우위</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">공통 핵심 키워드</div>
        <div class="kpi-value">${comp.commonKeywords.length}개</div>
        <div class="kpi-sub">${escapeHtml(comp.commonKeywords.slice(0, 3).join(', ') || '공통 키워드 없음')}</div>
      </div>
    `;

    // Product Cards
    els.productCards.innerHTML = data.products
      .map((p, idx) => {
        const slot = idx + 1;
        const uspTags =
          p.usps.length > 0
            ? p.usps
                .map((u) => `<span class="tag tag-usp">${escapeHtml(u.category)} (${u.mentions})</span>`)
                .join('')
            : '<span class="tag">추출된 소구점 없음</span>';

        const headingItems =
          p.headings.length > 0
            ? p.headings.map((h) => `<li>${escapeHtml(h)}</li>`).join('')
            : '<li>추출된 섹션 헤드라인 없음</li>';

        const specRows =
          p.specs.length > 0
            ? p.specs
                .slice(0, 6)
                .map(
                  (s) =>
                    `<div class="spec-row"><span class="spec-key">${escapeHtml(s.label)}</span><span class="spec-val">${escapeHtml(s.value)}</span></div>`
                )
                .join('')
            : '<div class="spec-row"><span class="spec-key">스펙 정보</span><span class="spec-val">표 형식 스펙 미감지</span></div>';

        return `
          <article class="product-card">
            <div class="product-card-top">
              <div>
                <span class="slot-badge slot-${slot}">0${slot} · 첫 번째 줄 상품 #${slot}</span>
                <h3 class="product-title">${escapeHtml(p.title)}</h3>
                <div class="product-brand">${escapeHtml(p.brand)}</div>
              </div>
              <div class="score-pill">
                <span class="score-num">${p.score}</span>
                <span class="score-caption">완성도 / 100</span>
              </div>
            </div>

            <div class="price-row">
              <span class="price-sale">${fmtPrice(p.price)}</span>
              ${p.originalPrice ? `<span class="price-origin">${fmtPrice(p.originalPrice)}</span>` : ''}
              ${p.discountRate ? `<span class="discount-badge">-${p.discountRate}%</span>` : ''}
              <span class="delivery-badge">${escapeHtml(p.delivery)}</span>
            </div>

            <div class="metrics-grid">
              <div class="metric-box">
                <div class="metric-box-label">평점</div>
                <div class="metric-box-val">${p.rating !== null ? `★ ${p.rating}` : '-'}</div>
              </div>
              <div class="metric-box">
                <div class="metric-box-label">상품평</div>
                <div class="metric-box-val">${fmtNum(p.reviewCount, '건')}</div>
              </div>
              <div class="metric-box">
                <div class="metric-box-label">상세 이미지</div>
                <div class="metric-box-val">${fmtNum(p.imageCount, '장')}</div>
              </div>
            </div>

            <div>
              <h4 class="sub-block-title">핵심 소구점 (USP)</h4>
              <div class="tag-list">${uspTags}</div>
            </div>

            <div>
              <h4 class="sub-block-title">상세페이지 주요 헤드라인</h4>
              <ul class="heading-list">${headingItems}</ul>
            </div>

            <div>
              <h4 class="sub-block-title">핵심 스펙 요약</h4>
              <div class="spec-list">${specRows}</div>
            </div>
          </article>
        `;
      })
      .join('');

    // Keyword Matrix
    const renderKwTags = (list, cls = '') =>
      list.length > 0
        ? list.map((w) => `<span class="tag ${cls}">${escapeHtml(w)}</span>`).join('')
        : '<span class="tag">없음</span>';

    els.keywordMatrix.innerHTML = `
      <div class="kw-col">
        <h4>공통 필수 키워드</h4>
        <div class="tag-list">${renderKwTags(comp.commonKeywords, 'tag-common')}</div>
      </div>
      <div class="kw-col">
        <h4>상품 #1 단독 강조 키워드</h4>
        <div class="tag-list">${renderKwTags(comp.uniqueKeywords.product1)}</div>
      </div>
      <div class="kw-col">
        <h4>상품 #2 단독 강조 키워드</h4>
        <div class="tag-list">${renderKwTags(comp.uniqueKeywords.product2)}</div>
      </div>
    `;

    // Checklist Table
    const rows = [
      ['핵심 스펙/속성 표', 'hasSpecs'],
      ['KC·HACCP 등 안전/인증 정보', 'hasCertification'],
      ['사용법·활용 가이드', 'hasUsageGuide'],
      ['배송·교환·A/S 정책', 'hasShippingPolicy'],
      ['충분한 상세 이미지 (5장 이상)', 'hasRichImages'],
      ['높은 사회적 증거 (리뷰/평점)', 'hasSocialProof'],
    ];

    els.checklistTableBody.innerHTML = rows
      .map(([label, key]) => {
        const c1 = p1.checklist[key];
        const c2 = p2.checklist[key];
        return `
          <tr>
            <td>${escapeHtml(label)}</td>
            <td class="${c1 ? 'status-yes' : 'status-no'}">${c1 ? '● 포함됨' : '○ 미확인'}</td>
            <td class="${c2 ? 'status-yes' : 'status-no'}">${c2 ? '● 포함됨' : '○ 미확인'}</td>
          </tr>
        `;
      })
      .join('');

    // Insights
    els.insightsList.innerHTML = comp.insights
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join('');
  }

  function buildMarkdownReport(data) {
    const [p1, p2] = data.products;
    const comp = data.comparison;
    return [
      `# 쿠팡 첫 번째 줄 상위 2개 상품 상세페이지 분석 리포트`,
      `- **품목**: ${data.keyword}`,
      `- **분석 시각**: ${new Date(data.analyzedAt).toLocaleString('ko-KR')}`,
      '',
      `## 1. 기본 정보 비교`,
      `| 항목 | 상품 #1 | 상품 #2 |`,
      `| --- | --- | --- |`,
      `| 상품명 | ${p1.title} | ${p2.title} |`,
      `| 판매가 | ${fmtPrice(p1.price)} | ${fmtPrice(p2.price)} |`,
      `| 배송 | ${p1.delivery} | ${p2.delivery} |`,
      `| 평점 / 리뷰 | ${p1.rating ?? '-'} / ${fmtNum(p1.reviewCount, '건')} | ${p2.rating ?? '-'} / ${fmtNum(p2.reviewCount, '건')} |`,
      `| 상세 이미지 수 | ${p1.imageCount}장 | ${p2.imageCount}장 |`,
      `| 상세페이지 완성도 | ${p1.score}점 | ${p2.score}점 |`,
      '',
      `## 2. 공통 & 차별화 키워드`,
      `- **공통 키워드**: ${comp.commonKeywords.join(', ') || '없음'}`,
      `- **상품 #1 단독**: ${comp.uniqueKeywords.product1.join(', ') || '없음'}`,
      `- **상품 #2 단독**: ${comp.uniqueKeywords.product2.join(', ') || '없음'}`,
      '',
      `## 3. 벤치마킹 전략 인사이트`,
      ...comp.insights.map((line) => `- ${line}`),
    ].join('\n');
  }

  els.form.addEventListener('submit', (e) => {
    e.preventDefault();
    runAnalysis();
  });

  els.btnReset.addEventListener('click', () => {
    els.form.reset();
    state.fileHtml = { 1: '', 2: '' };
    els.fileStatus1.textContent = '선택된 파일 없음';
    els.fileStatus2.textContent = '선택된 파일 없음';
    state.lastReport = null;
    els.resultsSection.classList.add('hidden');
    els.btnExportMd.disabled = true;
    els.btnExportJson.disabled = true;
    hideAlert();
  });

  els.btnExportMd.addEventListener('click', async () => {
    if (!state.lastReport) return;
    const md = buildMarkdownReport(state.lastReport);
    await navigator.clipboard.writeText(md);
    const prev = els.btnExportMd.textContent;
    els.btnExportMd.textContent = '복사 완료!';
    setTimeout(() => {
      els.btnExportMd.textContent = prev;
    }, 1600);
  });

  els.btnExportJson.addEventListener('click', () => {
    if (!state.lastReport) return;
    const blob = new Blob([JSON.stringify(state.lastReport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `coupang-analysis-${state.lastReport.keyword}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  loadSamples();
})();

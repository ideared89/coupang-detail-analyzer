const express = require('express');
const path = require('path');
const { fetchCoupangUrl, analyzeHtml, compareProducts } = require('./src/analyzer');
const { SAMPLES } = require('./src/samples');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '15mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'coupang-detail-analyzer', timestamp: new Date().toISOString() });
});

app.get('/api/samples', (_req, res) => {
  res.json({
    samples: SAMPLES.map(({ id, keyword, description, products }) => ({
      id,
      keyword,
      description,
      products,
    })),
  });
});

app.post('/api/analyze', async (req, res) => {
  try {
    const { keyword = '', products = [] } = req.body || {};
    if (!Array.isArray(products) || products.length !== 2) {
      return res.status(400).json({
        error: '첫 번째 줄 상품 2개의 입력 데이터가 필요합니다.',
      });
    }

    const analyzed = [];
    const warnings = [];

    for (let i = 0; i < 2; i += 1) {
      const item = products[i] || {};
      const slotLabel = `첫 번째 줄 상품 #${i + 1}`;
      let html = (item.html || '').trim();
      let sourceMode = item.mode || (html ? 'html' : 'url');

      if (!html && item.url) {
        const fetched = await fetchCoupangUrl(item.url.trim());
        if (!fetched.ok) {
          warnings.push({
            slot: i + 1,
            label: slotLabel,
            url: item.url.trim(),
            blocked: Boolean(fetched.blocked),
            message: fetched.error,
          });
          return res.status(422).json({
            error: `${slotLabel} URL을 직접 가져오지 못했습니다.`,
            warnings,
          });
        }
        html = fetched.html;
        sourceMode = 'url';
      }

      if (!html) {
        return res.status(400).json({
          error: `${slotLabel}의 URL 또는 HTML 내용을 입력해주세요.`,
        });
      }

      const result = analyzeHtml(html, {
        label: item.label || slotLabel,
        url: item.url || null,
        mode: sourceMode,
      });
      analyzed.push(result);
    }

    const comparison = compareProducts(keyword.trim(), analyzed[0], analyzed[1]);

    return res.json({
      ok: true,
      analyzedAt: new Date().toISOString(),
      keyword: keyword.trim() || '미지정 품목',
      products: analyzed,
      comparison,
      warnings,
    });
  } catch (err) {
    console.error('[analyze error]', err);
    return res.status(500).json({
      error: '분석 처리 중 오류가 발생했습니다.',
      detail: err.message,
    });
  }
});

app.listen(PORT, () => {
  console.log(`IdeaRed Coupang Detail Analyzer running on http://localhost:${PORT}`);
});

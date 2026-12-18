const cheerio = require('cheerio');

const USP_PATTERNS = [
  { key: 'KC/안전인증', regex: /(KC\s*인증|안전\s*인증|HACCP|GMP|식약처|FDA|친환경\s*인증|무독성|시험성적서)/gi },
  { key: '국내생산/정품', regex: /(국내\s*생산|국내\s*제조|국산|공식\s*정품|본사\s*직영|정품\s*보장)/gi },
  { key: 'A/S·보증', regex: /(무상\s*A\/?S|품질\s*보증|1년\s*보증|2년\s*보증|교환\s*보장|책임\s*환불)/gi },
  { key: '가성비/혜택', regex: /(가성비|1\+1|사은품|증정|추가\s*할인|특가|대용량|묶음)/gi },
  { key: '초경량/휴대성', regex: /(초경량|가벼운|컴팩트|휴대용|접이식|슬림|원터치)/gi },
  { key: '고성능/강력', regex: /(강력한|초강력|고출력|고속\s*충전|BLDC|저소음|방수|IPX\d|내구성)/gi },
  { key: '로켓/빠른배송', regex: /(로켓\s*배송|로켓\s*와우|로켓\s*직구|당일\s*발송|내일\s*도착|무료\s*배송)/gi },
  { key: '프리미엄/디자인', regex: /(프리미엄|고급|미니멀|인체공학|감성|특허|수상|1위)/gi },
];

const STOPWORDS = new Set([
  '상품', '상세', '페이지', '쿠팡', '구매', '배송', '안내', '정보', '제품', '사용', '가능',
  '확인', '경우', '있습니다', '합니다', '하는', '있는', '대한', '통해', '위해', '모든', '및',
  '또는', '그리고', '입니다', '고객', '문의', '교환', '반품', '취소', '결제', '할인', '가격',
  '원', '개', '세트', '옵션', '선택', '이미지', '보기', '더보기', '상세정보', '필수', '표기',
]);

function parseNumber(text) {
  if (!text) return null;
  const cleaned = String(text).replace(/[^0-9.]/g, '');
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

function cleanText(text) {
  return String(text || '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchCoupangUrl(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept:
          'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
        'Cache-Control': 'no-cache',
      },
    });

    const html = await res.text();
    const lower = html.toLowerCase();
    const isBlocked =
      res.status === 403 ||
      res.status === 429 ||
      res.status >= 500 ||
      lower.includes('access denied') ||
      lower.includes('akamai') ||
      lower.includes('captcha') ||
      html.length < 1500;

    if (isBlocked) {
      return {
        ok: false,
        blocked: true,
        status: res.status,
        error:
          '쿠팡 보안 정책(봇 차단)으로 서버에서 직접 페이지를 가져올 수 없습니다. 브라우저에서 해당 상품 페이지를 연 뒤 HTML 소스 복사(Ctrl+U → Ctrl+A → Ctrl+C) 또는 페이지 저장(Ctrl+S)으로 HTML을 입력해주세요.',
      };
    }

    return { ok: true, html, status: res.status };
  } catch (err) {
    return {
      ok: false,
      blocked: true,
      status: 0,
      error:
        err.name === 'AbortError'
          ? '요청 시간이 초과되었습니다. 쿠팡 봇 차단 가능성이 높으니 HTML 붙여넣기 모드를 이용해주세요.'
          : `URL 요청에 실패했습니다 (${err.message}). HTML 붙여넣기 모드를 이용해주세요.`,
    };
  } finally {
    clearTimeout(timeout);
  }
}

function extractJsonLd($) {
  let productLd = null;
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const raw = $(el).contents().text();
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const items = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of items) {
        if (item && (item['@type'] === 'Product' || item['@type'] === 'Offer')) {
          productLd = item;
        }
      }
    } catch {
      // ignore invalid JSON-LD
    }
  });
  return productLd;
}

function extractKeywords(text) {
  const counts = new Map();
  const tokens = text.match(/[가-힣A-Za-z0-9]{2,}/g) || [];
  for (const raw of tokens) {
    const token = raw.toLowerCase();
    if (STOPWORDS.has(token) || /^\d+$/.test(token)) continue;
    counts.set(token, (counts.get(token) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([word, count]) => ({ word, count }));
}

function analyzeHtml(html, meta = {}) {
  const $ = cheerio.load(html || '');
  const ld = extractJsonLd($);

  // Title
  const title =
    cleanText($('.prod-buy-header__title, h1.prod-buy-header__title, h1').first().text()) ||
    cleanText($('meta[property="og:title"]').attr('content')) ||
    cleanText(ld?.name) ||
    cleanText($('title').text().replace(/\s*[-|]\s*쿠팡.*$/, '')) ||
    meta.label ||
    '상품명 미확인';

  // Prices
  const salePriceText =
    cleanText($('.total-price strong, .prod-sale-price .total-price, .price-value').first().text()) ||
    (ld?.offers?.price ? String(ld.offers.price) : '');
  const originPriceText = cleanText($('.origin-price, .prod-origin-price .origin-price').first().text());
  const discountText = cleanText($('.discount-rate, .prod-origin-price .discount-rate').first().text());

  const price = parseNumber(salePriceText);
  const originalPrice = parseNumber(originPriceText);
  let discountRate = parseNumber(discountText);
  if (!discountRate && price && originalPrice && originalPrice > price) {
    discountRate = Math.round(((originalPrice - price) / originalPrice) * 100);
  }

  // Rating & Reviews
  let rating = null;
  const ratingStyle = $('.rating-star-num').first().attr('style') || '';
  const widthMatch = ratingStyle.match(/width\s*:\s*([\d.]+)%/i);
  if (widthMatch) {
    rating = Number(((parseFloat(widthMatch[1]) / 100) * 5).toFixed(1));
  } else if (ld?.aggregateRating?.ratingValue) {
    rating = Number(parseFloat(ld.aggregateRating.ratingValue).toFixed(1));
  } else {
    const ratingText = cleanText($('.rating-value, [data-rating]').first().text());
    const parsedRating = parseNumber(ratingText);
    if (parsedRating && parsedRating <= 5) rating = parsedRating;
  }

  const reviewCountText =
    cleanText($('.count, .prod-review-count, [data-review-count]').first().text()) ||
    (ld?.aggregateRating?.reviewCount ? String(ld.aggregateRating.reviewCount) : '');
  const reviewCount = parseNumber(reviewCountText);

  // Brand / Seller
  const brand =
    cleanText($('.prod-brand-name, .brand-name, [data-brand]').first().text()) ||
    cleanText(ld?.brand?.name || ld?.brand) ||
    '브랜드 정보 없음';

  // Delivery badges
  const fullBodyText = cleanText($('body').text());
  let delivery = '일반배송';
  if (/로켓\s*와우|rocket\s*wow/i.test(fullBodyText)) delivery = '로켓와우';
  else if (/로켓\s*직구/i.test(fullBodyText)) delivery = '로켓직구';
  else if (/로켓\s*배송|rocket/i.test(fullBodyText)) delivery = '로켓배송';
  else if (/무료\s*배송/i.test(fullBodyText)) delivery = '무료배송';

  // Detail area
  const $detailRoot = $(
    '#productDetail, .product-detail-content-inside, .prod-description, main, article'
  ).first();
  const $scope = $detailRoot.length ? $detailRoot : $('body');

  // Remove scripts/styles from text extraction
  const $clone = cheerio.load($scope.html() || '');
  $clone('script, style, noscript').remove();
  const detailText = cleanText($clone.text());

  // Images in detail page
  const detailImages = [];
  $scope.find('img').each((_, img) => {
    const src = $(img).attr('src') || $(img).attr('data-src') || '';
    const alt = cleanText($(img).attr('alt'));
    if (src || alt) detailImages.push({ src, alt });
  });

  // Headings / sections
  const headings = [];
  $scope.find('h1, h2, h3, h4, .detail-section-title, .subType-TEXT strong').each((_, el) => {
    const t = cleanText($(el).text());
    if (t.length >= 2 && t.length <= 80 && !headings.includes(t)) {
      headings.push(t);
    }
  });

  // Specs / attributes
  const specs = [];
  $('.prod-attr-item, .prod-description-attribute li, table tr').each((_, el) => {
    const cells = $(el).find('th, td');
    if (cells.length >= 2) {
      const k = cleanText(cells.eq(0).text());
      const v = cleanText(cells.eq(1).text());
      if (k && v && k.length <= 40 && v.length <= 120) {
        specs.push({ label: k, value: v });
      }
    } else {
      const text = cleanText($(el).text());
      if (text.includes(':') && text.length <= 120) {
        const [k, ...rest] = text.split(':');
        if (k.trim() && rest.join(':').trim()) {
          specs.push({ label: k.trim(), value: rest.join(':').trim() });
        }
      }
    }
  });

  // Options
  const options = [];
  $('.prod-option__item, .option-item, select option').each((_, el) => {
    const t = cleanText($(el).text());
    if (t && t.length <= 60 && !options.includes(t)) options.push(t);
  });

  // USPs
  const usps = [];
  for (const pattern of USP_PATTERNS) {
    const matches = fullBodyText.match(pattern.regex);
    if (matches && matches.length > 0) {
      usps.push({
        category: pattern.key,
        mentions: matches.length,
        examples: [...new Set(matches.map((m) => cleanText(m)))].slice(0, 3),
      });
    }
  }
  usps.sort((a, b) => b.mentions - a.mentions);

  // Keywords
  const keywords = extractKeywords(detailText || fullBodyText);

  // Checklist
  const checklist = {
    hasSpecs: specs.length >= 2,
    hasCertification: /(KC|HACCP|GMP|인증|시험성적서|안전)/i.test(fullBodyText),
    hasUsageGuide: /(사용\s*방법|사용법|섭취\s*방법|조립\s*방법|관리\s*방법|TIP)/i.test(fullBodyText),
    hasShippingPolicy: /(배송|교환|반품|환불|A\/S|보증)/i.test(fullBodyText),
    hasRichImages: detailImages.length >= 5,
    hasSocialProof: (reviewCount || 0) >= 100 || (rating || 0) >= 4.5,
  };

  // Completeness score (0 - 100)
  let score = 20;
  if (price) score += 10;
  if (rating && reviewCount) score += 12;
  if (checklist.hasSpecs) score += 12;
  if (checklist.hasCertification) score += 10;
  if (checklist.hasUsageGuide) score += 10;
  if (checklist.hasShippingPolicy) score += 8;
  if (detailImages.length >= 8) score += 10;
  else if (detailImages.length >= 3) score += 6;
  if (usps.length >= 3) score += 8;
  score = Math.min(100, score);

  return {
    title,
    url: meta.url || null,
    brand,
    price,
    originalPrice,
    discountRate,
    delivery,
    rating,
    reviewCount,
    imageCount: detailImages.length,
    textLength: detailText.length,
    headings: headings.slice(0, 8),
    specs: specs.slice(0, 10),
    options: options.slice(0, 8),
    usps,
    keywords,
    checklist,
    score,
    sourceMode: meta.mode || 'html',
  };
}

function compareProducts(keyword, p1, p2) {
  const insights = [];

  // Price comparison
  let priceDiff = null;
  let cheaperProduct = null;
  if (p1.price && p2.price) {
    priceDiff = Math.abs(p1.price - p2.price);
    if (p1.price < p2.price) {
      cheaperProduct = 1;
      insights.push(
        `가격 경쟁력은 상품 #1이 ${priceDiff.toLocaleString('ko-KR')}원 더 유리합니다. 상위 노출 1~2위 간 가격 포지셔닝 차이를 참고해 진입 가격대를 설정하세요.`
      );
    } else if (p2.price < p1.price) {
      cheaperProduct = 2;
      insights.push(
        `가격 경쟁력은 상품 #2가 ${priceDiff.toLocaleString('ko-KR')}원 더 유리합니다. 상품 #1은 프리미엄 소구 또는 리뷰 신뢰도로 가격 방어를 하고 있는지 확인하세요.`
      );
    } else {
      insights.push('두 상품의 판매가가 동일하여, 배송 조건과 상세페이지 설득력이 전환율을 좌우합니다.');
    }
  }

  // Review & rating
  if (p1.reviewCount !== null && p2.reviewCount !== null) {
    const leader = p1.reviewCount >= p2.reviewCount ? '#1' : '#2';
    const gap = Math.abs(p1.reviewCount - p2.reviewCount);
    insights.push(
      `리뷰 수 기준 사회적 증거는 상품 ${leader}이 ${gap.toLocaleString('ko-KR')}건 앞서고 있습니다. 초기 진입 시 체험단·포토리뷰 확보 전략이 필수입니다.`
    );
  }

  // Detail richness
  const scoreLeader = p1.score >= p2.score ? '#1' : '#2';
  insights.push(
    `상세페이지 완성도 점수는 상품 #1(${p1.score}점) vs 상품 #2(${p2.score}점)로, 상품 ${scoreLeader}의 정보 구성이 더 탄탄합니다.`
  );

  // Keyword overlap & differentiation
  const k1 = new Set(p1.keywords.map((k) => k.word));
  const k2 = new Set(p2.keywords.map((k) => k.word));
  const commonKeywords = [...k1].filter((w) => k2.has(w));
  const unique1 = [...k1].filter((w) => !k2.has(w)).slice(0, 6);
  const unique2 = [...k2].filter((w) => !k1.has(w)).slice(0, 6);

  if (commonKeywords.length > 0) {
    insights.push(
      `'${keyword || '해당 품목'}' 상위 2개 상품 모두 [${commonKeywords.slice(0, 4).join(', ')}] 키워드를 공통으로 강조하고 있어, 상세페이지 상단 필수 소구점으로 반영해야 합니다.`
    );
  }

  // Missing elements opportunity
  const missingBoth = [];
  if (!p1.checklist.hasCertification && !p2.checklist.hasCertification) missingBoth.push('안전/인증 정보');
  if (!p1.checklist.hasUsageGuide && !p2.checklist.hasUsageGuide) missingBoth.push('사용법·활용 가이드');
  if (!p1.checklist.hasSpecs && !p2.checklist.hasSpecs) missingBoth.push('핵심 스펙 비교표');
  if (missingBoth.length > 0) {
    insights.push(
      `두 상품 모두 [${missingBoth.join(', ')}] 표현이 약합니다. 이 영역을 보강하면 차별화된 상세페이지를 만들 수 있습니다.`
    );
  }

  return {
    keyword: keyword || '미지정 품목',
    priceDiff,
    cheaperProduct,
    scoreDiff: Math.abs(p1.score - p2.score),
    scoreLeader: p1.score >= p2.score ? 1 : 2,
    commonKeywords,
    uniqueKeywords: { product1: unique1, product2: unique2 },
    insights,
  };
}

module.exports = {
  fetchCoupangUrl,
  analyzeHtml,
  compareProducts,
};

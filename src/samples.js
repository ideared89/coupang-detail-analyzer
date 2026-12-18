const SAMPLES = [
  {
    id: 'cordless-vacuum',
    keyword: '무선 청소기',
    description: '쿠팡 첫 번째 줄 상위 2개 무선 청소기 상세페이지 샘플',
    products: [
      {
        label: '첫 번째 줄 상품 #1',
        url: 'https://www.coupang.com/vp/products/sample-vacuum-1',
        html: `
          <html>
            <head><title>에어포스 프로 BLDC 무선 청소기 35000Pa - 쿠팡</title></head>
            <body>
              <h1 class="prod-buy-header__title">에어포스 프로 BLDC 초경량 무선 청소기 35000Pa 물걸레 겸용</h1>
              <span class="prod-brand-name">에어포스 코리아</span>
              <div class="prod-origin-price"><span class="origin-price">249,000원</span><span class="discount-rate">36%</span></div>
              <div class="total-price"><strong>159,000원</strong></div>
              <span class="rating-star-num" style="width: 96%"></span>
              <span class="count">4,820개 상품평</span>
              <div class="prod-delivery-badge">로켓배송 · 내일(토) 도착 보장 · 무료배송</div>
              <div class="prod-option__item">본품 + 물걸레 키트</div>
              <div class="prod-option__item">본품 + 거치대 풀패키지</div>
              <div id="productDetail">
                <h2>초강력 35000Pa BLDC 모터로 미세먼지까지 완벽 흡입</h2>
                <h3>1.1kg 초경량 인체공학 설계 · 손목 부담 최소화</h3>
                <h3>KC 인증 및 H13 헤파필터 5중 여과 시스템</h3>
                <h3>사용 방법 및 원터치 먼지통 관리 가이드</h3>
                <p>국내 공식 정품, 2년 무상 A/S 보증, 저소음 58dB 설계로 밤에도 조용하게 사용할 수 있습니다. 최대 50분 연속 사용 가능한 대용량 착탈식 배터리와 고속 충전 거치대를 제공합니다. 배송 및 교환 반품 안내: 로켓와우 회원 무료 반품 지원.</p>
                <table>
                  <tr><th>흡입력</th><td>35,000Pa (BLDC 모터)</td></tr>
                  <tr><th>무게</th><td>1.1kg 초경량</td></tr>
                  <tr><th>배터리 사용시간</th><td>최대 50분 (에코 모드)</td></tr>
                  <tr><th>필터</th><td>H13 등급 헤파필터 (물세척 가능)</td></tr>
                  <tr><th>인증정보</th><td>KC 전기용품 안전인증 완료</td></tr>
                  <tr><th>A/S 보증</th><td>본사 직영 2년 무상 A/S</td></tr>
                </table>
                <img src="/img/1.jpg" alt="BLDC 흡입력 테스트" />
                <img src="/img/2.jpg" alt="초경량 1.1kg 무게 비교" />
                <img src="/img/3.jpg" alt="H13 헤파필터 구조" />
                <img src="/img/4.jpg" alt="물걸레 브러시 장착" />
                <img src="/img/5.jpg" alt="LED 헤드라이트" />
                <img src="/img/6.jpg" alt="배터리 충전 거치대" />
                <img src="/img/7.jpg" alt="사용 방법 가이드" />
                <img src="/img/8.jpg" alt="KC 인증서" />
                <img src="/img/9.jpg" alt="구성품 안내" />
              </div>
            </body>
          </html>
        `,
      },
      {
        label: '첫 번째 줄 상품 #2',
        url: 'https://www.coupang.com/vp/products/sample-vacuum-2',
        html: `
          <html>
            <head><title>클린원 스테이션 올인원 무선 청소기 - 쿠팡</title></head>
            <body>
              <h1 class="prod-buy-header__title">클린원 자동 먼지비움 스테이션 무선 청소기 28000Pa</h1>
              <span class="prod-brand-name">클린원</span>
              <div class="prod-origin-price"><span class="origin-price">199,000원</span><span class="discount-rate">35%</span></div>
              <div class="total-price"><strong>129,000원</strong></div>
              <span class="rating-star-num" style="width: 92%"></span>
              <span class="count">1,940개 상품평</span>
              <div class="prod-delivery-badge">로켓와우 · 무료배송</div>
              <div class="prod-option__item">화이트 단일 구성</div>
              <div id="productDetail">
                <h2>가성비 끝판왕 자동 먼지비움 스테이션 기본 포함</h2>
                <h3>원터치 먼지 비움으로 손에 먼지 묻지 않는 위생 관리</h3>
                <h3>미니멀 화이트 감성 디자인</h3>
                <p>가성비 무선 청소기 1위, 사은품 전용 먼지봉투 3매 증정! 1년 품질 보증 및 국내 A/S 센터 운영. 컴팩트한 거치형 스테이션으로 좁은 원룸에도 깔끔하게 보관할 수 있습니다. 배송 및 교환 안내 확인 필수.</p>
                <table>
                  <tr><th>흡입력</th><td>28,000Pa</td></tr>
                  <tr><th>무게</th><td>1.45kg</td></tr>
                  <tr><th>스테이션</th><td>자동 먼지비움 + 충전 동시 지원</td></tr>
                  <tr><th>구성품</th><td>본품, 스테이션, 틈새노즐, 먼지봉투 3매</td></tr>
                </table>
                <img src="/img/a1.jpg" alt="자동 먼지비움 스테이션" />
                <img src="/img/a2.jpg" alt="미니멀 인테리어 연출" />
                <img src="/img/a3.jpg" alt="가성비 구성품" />
                <img src="/img/a4.jpg" alt="틈새 노즐 활용" />
                <img src="/img/a5.jpg" alt="스펙 요약" />
              </div>
            </body>
          </html>
        `,
      },
    ],
  },
  {
    id: 'protein-shake',
    keyword: '단백질 쉐이크',
    description: '쿠팡 첫 번째 줄 상위 2개 단백질 쉐이크 상세페이지 샘플',
    products: [
      {
        label: '첫 번째 줄 상품 #1',
        url: 'https://www.coupang.com/vp/products/sample-protein-1',
        html: `
          <html>
            <head><title>프로핏 분리유청 WPI 단백질 쉐이크 초코 2kg - 쿠팡</title></head>
            <body>
              <h1 class="prod-buy-header__title">프로핏 분리유청 WPI 저당 단백질 쉐이크 딥초코 2kg 대용량</h1>
              <span class="prod-brand-name">프로핏 뉴트리션</span>
              <div class="prod-origin-price"><span class="origin-price">68,000원</span><span class="discount-rate">28%</span></div>
              <div class="total-price"><strong>48,900원</strong></div>
              <span class="rating-star-num" style="width: 96%"></span>
              <span class="count">12,450개 상품평</span>
              <div class="prod-delivery-badge">로켓배송 · 무료배송</div>
              <div class="prod-option__item">딥초코 2kg</div>
              <div class="prod-option__item">곡물라떼 2kg</div>
              <div class="prod-option__item">바닐라 2kg</div>
              <div id="productDetail">
                <h2>1회 섭취 시 단백질 26g · 당류 1g 저당 설계</h2>
                <h3>HACCP 인증 국내 생산 시설 제조 · 유당불내증 완화 WPI</h3>
                <h3>섭취 방법 및 운동 전후 활용 TIP</h3>
                <p>식약처 기준 준수, HACCP 인증 국내 제조 시설에서 안전하게 생산합니다. 찬물에도 뭉침 없이 부드럽게 녹는 프리미엄 원료와 대용량 2kg 가성비 구성. 교환 및 반품 배송 안내를 확인하세요.</p>
                <table>
                  <tr><th>1회 단백질 함량</th><td>26g (WPI 분리유청 85%)</td></tr>
                  <tr><th>당류</th><td>1g (저당 설계)</td></tr>
                  <tr><th>용량</th><td>2kg (약 66회분)</td></tr>
                  <tr><th>인증</th><td>HACCP 인증 / 국내 생산</td></tr>
                </table>
                <img src="/img/p1.jpg" alt="단백질 26g 영양성분" />
                <img src="/img/p2.jpg" alt="WPI 분리유청 비교" />
                <img src="/img/p3.jpg" alt="찬물 용해도 테스트" />
                <img src="/img/p4.jpg" alt="HACCP 인증서" />
                <img src="/img/p5.jpg" alt="섭취 방법 가이드" />
                <img src="/img/p6.jpg" alt="맛 비교표" />
                <img src="/img/p7.jpg" alt="원재료 표기" />
                <img src="/img/p8.jpg" alt="패키지 안내" />
              </div>
            </body>
          </html>
        `,
      },
      {
        label: '첫 번째 줄 상품 #2',
        url: 'https://www.coupang.com/vp/products/sample-protein-2',
        html: `
          <html>
            <head><title>데일리밀 식물성 단백질 쉐이크 파우치 14입 - 쿠팡</title></head>
            <body>
              <h1 class="prod-buy-header__title">데일리밀 식사대용 식물성 단백질 쉐이크 40g x 14포 휴대용 파우치</h1>
              <span class="prod-brand-name">데일리밀</span>
              <div class="prod-origin-price"><span class="origin-price">42,000원</span><span class="discount-rate">31%</span></div>
              <div class="total-price"><strong>28,900원</strong></div>
              <span class="rating-star-num" style="width: 94%"></span>
              <span class="count">6,310개 상품평</span>
              <div class="prod-delivery-badge">로켓와우 · 무료배송</div>
              <div class="prod-option__item">흑임자 14포</div>
              <div class="prod-option__item">미숫가루 14포</div>
              <div id="productDetail">
                <h2>물만 부어 바로 흔들어 마시는 휴대용 파우치</h2>
                <h3>1+1 행사 시 추가 할인 · 바쁜 직장인 아침 식사대용</h3>
                <h3>섭취 방법: 절취선을 뜯고 물 180ml를 부어 흔드세요</h3>
                <p>속이 편안한 100% 식물성 분리대두단백 + 식이섬유 + 11종 비타민 미네랄. HACCP 인증 국내 생산, 쉐이커 설거지 필요 없는 초경량 파우치 타입. 무료배송 및 빠른 로켓와우 배송.</p>
                <table>
                  <tr><th>단백질 함량</th><td>20g / 1포(40g)</td></tr>
                  <tr><th>칼로리</th><td>155kcal</td></tr>
                  <tr><th>구성</th><td>40g x 14포 (개별 파우치)</td></tr>
                  <tr><th>특징</th><td>비건·식물성 단백질, 크런치 토핑</td></tr>
                </table>
                <img src="/img/m1.jpg" alt="파우치 휴대성" />
                <img src="/img/m2.jpg" alt="바삭한 크런치 토핑" />
                <img src="/img/m3.jpg" alt="섭취 방법" />
                <img src="/img/m4.jpg" alt="영양성분표" />
                <img src="/img/m5.jpg" alt="HACCP 인증" />
                <img src="/img/m6.jpg" alt="맛별 리뷰" />
              </div>
            </body>
          </html>
        `,
      },
    ],
  },
];

module.exports = { SAMPLES };

# IdeaRed · 쿠팡 첫 번째 줄 상품 상세페이지 분석기

품목(키워드) 기준으로 쿠팡 검색 결과 첫 번째 줄 상위 2개 상품의 상세페이지를 비교·분석하는 웹 애플리케이션입니다.

## 주요 기능

- **3가지 입력 모드 지원**: 상품 URL 직접 입력, HTML 소스 붙여넣기(`Ctrl+U`), 저장된 HTML 파일(`.html`) 업로드
- **쿠팡 봇 차단 대응**: 서버에서 직접 URL을 가져오지 못할 경우 즉시 안내하고 HTML 입력 방식으로 전환 가능
- **상세페이지 자동 해부**:
  - 판매가·정가·할인율·배송 조건(로켓배송/로켓와우/무료배송)·평점·리뷰 수 비교
  - 상세페이지 이미지 수, 주요 헤드라인, 핵심 스펙 표 추출
  - 소구점(USP) 카테고리 자동 탐지(KC/HACCP 인증, 국내생산, A/S, 가성비 등)
  - 공통 필수 키워드 vs 상품별 단독 키워드 매트릭스
  - 전환율 핵심 구성 요소 6종 체크리스트 및 100점 기준 완성도 점수
  - IdeaRed 벤치마킹 전략 인사이트 자동 생성
- **리포트 내보내기**: Markdown 클립보드 복사 및 JSON 파일 다운로드
- **샘플 데이터 내장**: `무선 청소기`, `단백질 쉐이크` 샘플로 즉시 테스트 가능

## 아이디어레드 서버 배포 방법

### 1) Node.js로 직접 실행 (권장)
```bash
git clone https://github.com/ideared89/coupang-detail-analyzer.git
cd coupang-detail-analyzer
npm install
PORT=3000 npm start
```
PM2를 사용하는 경우:
```bash
pm2 start server.js --name coupang-detail-analyzer
```

### 2) Docker로 실행
```bash
docker build -t coupang-detail-analyzer .
docker run -d -p 3000:3000 --name coupang-detail-analyzer --restart unless-stopped coupang-detail-analyzer
```

접속 주소: `http://<서버-IP-또는-도메인>:3000`

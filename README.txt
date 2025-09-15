사이트 구성(v3)
- overview.html : 개요
- use.html      : 활용(큰 그래프: 최근 7일/3개월)
- dashboard.html: 대시보드(이미지 업로드/미리보기 + 구역 비교 + 이벤트 로그)
- settings.html : 설정
- styles.css    : 공통 스타일


연결 방법
- FastAPI 서버 실행: `python API.py` (또는 `uvicorn API:app --reload`)
- 브라우저에서 settings.html 열어 API 주소를 `http://127.0.0.1:8000` 등으로 저장
- dashboard.html / use.html이 API에 연결되어 카드/그래프가 갱신됩니다.

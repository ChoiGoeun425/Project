async function loadZoneCards() {
  try {
    const response = await fetch((window.API_BASE || 'http://127.0.0.1:8000') + "/zone-cards");
    const data = await response.json();

    const container = document.getElementById("zoneCards");
    if(!container) return;
    container.innerHTML = data.map(item => `
      <div class="zcard">
        <div class="zname">${item.zone} (${item.zone_code})</div>
        <div class="znum">${item.no_wear_today}건 <span class="zmeta">오늘 미착용</span></div>
        <div class="zmeta">월간 착용률: <span class="${(item.monthly_wear_rate_pct ?? 0) >= 95 ? 'zgood':'zbad'}">${(item.monthly_wear_rate_pct ?? 0).toFixed(1)}%</span>
          <span class="zmeta">(표본 n=${item.monthly_sample_n ?? 0})</span>
        </div>
      </div>
    `).join("");
  } catch (error) {
    console.error("API 연결 실패:", error);
    const el = document.getElementById("zoneCards");
    if(el) el.innerText = "데이터를 불러올 수 없습니다.";
  }
}
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", loadZoneCards);
else loadZoneCards();

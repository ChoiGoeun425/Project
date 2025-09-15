/* use.js — bars rise vertically only, no horizontal slide (Chart.js v4-safe) */
document.addEventListener('DOMContentLoaded', () => {
  // 상단 API_BASE 표시
  const apiShow = document.getElementById('apiShow');
  if (apiShow && typeof window.API_BASE !== 'undefined') {
    apiShow.textContent = window.API_BASE;
  }

  // ===== 캔버스 컨텍스트 =====
  const barCtx  = document.getElementById('barChart').getContext('2d');
  const lineCtx = document.getElementById('lineChart').getContext('2d');

  // ===== 공통 애니메이션: 가로(x) 끄고 세로(y)만 바닥선에서 ↑ =====
  const verticalRiseOnly = {
    // 가로/폭 이동 보간 끔 → "옆에서 들어오는 느낌" 제거
    x:     { duration: 0 },
    x2:    { duration: 0 },
    width: { duration: 0 },
    // 세로는 항상 0(바닥선) 픽셀에서 시작하도록
    y: {
      from: (ctx) => {
        const scale = ctx?.chart?.scales?.y;
        return scale ? scale.getPixelForValue(0) : undefined; // scale 없으면 기본값 사용
      },
      duration: 700,
      easing: 'easeOutCubic'
    }
  };

  // ===== 막대 차트 =====
  const barChart = new Chart(barCtx, {
    type: 'bar',
    data: {
      labels: [],
      datasets: [
        { label: 'A', data: [], borderWidth: 1 },
        { label: 'B', data: [], borderWidth: 1 },
        { label: 'C', data: [], borderWidth: 1 },
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { stacked: false },
        y: { stacked: false, beginAtZero: true, reverse: false }
      },
      animation:  { duration: 700, easing: 'easeOutCubic' },
      animations: verticalRiseOnly
    }
  });

  // ===== 꺾은선 차트 (가로 슬라이드 억제만 적용) =====
  const lineChart = new Chart(lineCtx, {
    type: 'line',
    data: {
      labels: [],
      datasets: [
        { label: 'A', data: [], tension: 0.3, fill: false, borderWidth: 2, pointRadius: 2 },
        { label: 'B', data: [], tension: 0.3, fill: false, borderWidth: 2, pointRadius: 2 },
        { label: 'C', data: [], tension: 0.3, fill: false, borderWidth: 2, pointRadius: 2 },
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'top' } },
      scales: { y: { beginAtZero: true } },
      animation:  { duration: 700, easing: 'easeOutCubic' },
      animations: {
        x: { duration: 0 },
        x2: { duration: 0 },
      }
    }
  });

  // ===== 버튼 =====
  const btnDaily      = document.getElementById('btnDaily');
  const btnMonthly    = document.getElementById('btnMonthly');
  const btnReloadBar  = document.getElementById('btnReloadBar');
  const btnReloadLine = document.getElementById('btnReloadLine');

  btnDaily.addEventListener('click', () => {
    btnDaily.classList.add('active');
    btnMonthly.classList.remove('active');
    loadBarDaily();
  });
  btnMonthly.addEventListener('click', () => {
    btnMonthly.classList.add('active');
    btnDaily.classList.remove('active');
    loadBarMonthly();
  });
  btnReloadBar.addEventListener('click', () => {
    if (btnDaily.classList.contains('active')) loadBarDaily();
    else loadBarMonthly();
  });
  btnReloadLine.addEventListener('click', loadLine);

  // ===== 초기 로드 =====
  loadBarDaily();
  loadLine();

  // ======== 데이터 로더 ========
  async function loadBarDaily(){
    const status = document.getElementById('barStatus');
    if (status) status.textContent = '불러오는 중.';
    try {
      const days   = lastNDatesKST(7);
      const labels = days.map(d => mmdd(d));
      const ymds   = days.map(d => d.toISOString().slice(0,10));
      const urls   = ymds.map(ymd => `${API_BASE}/metrics/daily?target_date=${ymd}`);

      const results = await Promise.all(urls.map(u =>
        fetch(u).then(r => { if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
      ));

      const acc = { A: [], B: [], C: [] };
      for (const arr of results) {
        const by = mapByZoneCode(arr);
        ['A','B','C'].forEach(k => acc[k].push(Number(by[k]?.cnt_no_wear || 0)));
      }

      barChart.data.labels = labels;
      barChart.data.datasets[0].data = acc.A;
      barChart.data.datasets[1].data = acc.B;
      barChart.data.datasets[2].data = acc.C;
      barChart.update(); // ← 각 칸에서 수직으로만 상승
      if (status) status.textContent = '완료';
    } catch (e) {
      console.error(e);
      if (status) status.textContent = '오류';
      alert('일별 데이터를 불러오지 못했습니다.');
    }
  }

  async function loadBarMonthly(){
    const status = document.getElementById('barStatus');
    if (status) status.textContent = '불러오는 중.';
    try {
      const yms    = lastNMonthsKST(3);
      const labels = yms.map(s => s.slice(5)); // 'MM'
      const urls   = yms.map(ym => `${API_BASE}/metrics/monthly?ym=${ym}`);

      const results = await Promise.all(urls.map(u =>
        fetch(u).then(r => { if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
      ));

      const acc = { A: [], B: [], C: [] };
      for (const arr of results) {
        const by = mapByZoneCode(arr);
        ['A','B','C'].forEach(k => acc[k].push(Number(by[k]?.total_no_wear || 0)));
      }

      barChart.data.labels = labels;
      barChart.data.datasets[0].data = acc.A;
      barChart.data.datasets[1].data = acc.B;
      barChart.data.datasets[2].data = acc.C;
      barChart.update(); // ← 수직만 애니
      if (status) status.textContent = '완료';
    } catch (e) {
      console.error(e);
      if (status) status.textContent = '오류';
      alert('월별 데이터를 불러오지 못했습니다.');
    }
  }

  async function loadLine(){
    const status = document.getElementById('lineStatus');
    if (status) status.textContent = '불러오는 중.';
    try {
      const yms    = lastNMonthsKST(3);
      const labels = yms.map(s => s.slice(5)); // 'MM'
      const urls   = yms.map(ym => `${API_BASE}/metrics/monthly?ym=${ym}`);

      const results = await Promise.all(urls.map(u =>
        fetch(u).then(r => { if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
      ));

      const acc = { A: [], B: [], C: [] };
      for (const arr of results) {
        const by = mapByZoneCode(arr);
        ['A','B','C'].forEach(k => acc[k].push(Number(by[k]?.total_no_wear || 0)));
      }

      lineChart.data.labels = labels;
      lineChart.data.datasets[0].data = acc.A;
      lineChart.data.datasets[1].data = acc.B;
      lineChart.data.datasets[2].data = acc.C;
      lineChart.update(); // ← 가로 슬라이드 억제
      if (status) status.textContent = '완료';
    } catch (e) {
      console.error(e);
      if (status) status.textContent = '오류';
      alert('꺾은선 데이터를 불러오지 못했습니다.');
    }
  }

  // ===== helpers =====
  function mapByZoneCode(arr){
    const out = {};
    for(const row of arr){
      let code = String(row.zone || row.zone_code || '').trim();
      const m = code.match(/[ABC]/i);
      code = m ? m[0].toUpperCase() : code.toUpperCase();
      out[code] = row;
    }
    return out;
  }
});

// ===== 날짜 유틸 =====
function nowKST(){
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset()*60000;
  return new Date(utc + 9*3600*1000);
}
function lastNDatesKST(n){
  const t = nowKST(); t.setHours(0,0,0,0);
  const a = [];
  for(let i=n-1;i>=0;i--){ const d=new Date(t); d.setDate(t.getDate()-i); a.push(d); }
  return a;
}
function lastNMonthsKST(n){
  const t = nowKST(); const y=t.getFullYear(), m=t.getMonth()+1;
  const a=[]; for(let i=n-1;i>=0;i--){ const d=new Date(y, m-1-i, 1); const ym=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'); a.push(ym); }
  return a;
}
function mmdd(d){
  const mm = String(d.getMonth()+1).padStart(2,'0');
  const dd = String(d.getDate()).padStart(2,'0');
  return mm + '/' + dd;
}

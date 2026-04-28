/* ─── Yield Prediction Page ───────────────────────────────── */
function renderYield(container) {
  container.innerHTML = `
    <div class="page-header">
      <div><h2>Yield Prediction</h2><p class="subtitle">LSTM-powered forecasting across all sectors</p></div>
      <div class="header-actions">
        <button class="btn btn-primary"><i data-lucide="refresh-cw"></i> Run Model</button>
        <button class="btn btn-secondary"><i data-lucide="download"></i> Export CSV</button>
      </div>
    </div>
    <div class="page-body">
      <div class="stat-grid" id="yield-stats"></div>
      <div class="grid-2-1 mb-6">
        <div class="card"><div class="card-header"><div><h3>LSTM Yield Forecast — 2026</h3><p style="font-size:11px;color:#94a3b8;">Dashed = predicted future yield</p></div><span class="badge badge-green">Live Model</span></div>
          <div class="card-body"><div class="chart-container" style="height:300px;"><canvas id="yield-chart"></canvas></div></div></div>
        <div class="card"><div class="card-header"><h3>Sector Health Radar</h3></div>
          <div class="card-body"><div class="chart-container" style="height:300px;"><canvas id="radar-chart"></canvas></div></div></div>
      </div>
      <div class="card"><div class="card-header"><h3>Sector-wise Yield Breakdown</h3><span style="font-size:11px;color:#94a3b8;">Updated: Today 03:00 AM</span></div>
        <div class="card-body" style="padding:0;overflow-x:auto;"><table class="data-table" id="yield-table"><thead><tr></tr></thead><tbody></tbody></table></div></div>
    </div>`;
  lucide.createIcons();

  // Stats
  const stats = [
    {l:'Total Est. Yield',v:'6,200 t',s:'+5.2% vs LY',c:'#059669'},
    {l:'Model Accuracy',v:'94.2%',s:'LSTM R² score',c:'#4f46e5'},
    {l:'Growth Rate',v:'+8.3%',s:'vs forecast',c:'#059669'},
    {l:'At-Risk Area',v:'45 ha',s:'-12% this week',c:'#d97706'}
  ];
  document.getElementById('yield-stats').innerHTML = stats.map((s,i)=>`
    <div class="stat-card anim-slide anim-delay-${i+1}">
      <p class="stat-label">${s.l}</p><p class="stat-value" style="color:${s.c}">${s.v}</p>
      <p style="font-size:11px;color:#94a3b8;margin-top:4px;">${s.s}</p></div>`).join('');

  // Yield chart
  fetch('/api/yield').then(r=>r.json()).then(data => {
    createAreaChart(document.getElementById('yield-chart'),
      data.map(d=>d.month), [
        { label:'LSTM Predicted', data:data.map(d=>d.predicted), borderColor:COLORS.emerald, backgroundColor:COLORS.emeraldLight, borderDash:[5,3] },
        { label:'Actual Yield', data:data.map(d=>d.actual), borderColor:COLORS.indigo, backgroundColor:COLORS.indigoLight }
      ]);
  });

  // Radar chart
  fetch('/api/radar').then(r=>r.json()).then(data => {
    createRadarChart(document.getElementById('radar-chart'),
      data.map(d=>d.metric), [
        { label:'Sector A', data:data.map(d=>d.A), borderColor:COLORS.emerald, backgroundColor:'rgba(16,185,129,.15)' },
        { label:'Sector C', data:data.map(d=>d.C), borderColor:COLORS.red, backgroundColor:'rgba(239,68,68,.15)' }
      ]);
  });

  // Table
  fetch('/api/sectors').then(r=>r.json()).then(data => {
    const thead = document.querySelector('#yield-table thead tr');
    thead.innerHTML = ['Sector','Area (ha)','Health Score','Predicted Yield (t)','Status','Action'].map(h=>`<th>${h}</th>`).join('');
    const tbody = document.querySelector('#yield-table tbody');
    tbody.innerHTML = data.map(row => {
      const barColor = row.health>=85?'#10b981':row.health>=70?'#f59e0b':'#ef4444';
      const badgeCls = row.status==='Healthy'?'badge-green':row.status==='At Risk'?'badge-amber':'badge-red';
      return `<tr><td style="font-weight:500;color:#1e293b;">${row.sector}</td><td>${row.area}</td>
        <td><div class="health-bar"><div class="health-bar-fill" style="width:${row.health}%;background:${barColor};"></div></div>${row.health}%</td>
        <td style="font-weight:500;">${row.predicted.toLocaleString()}</td>
        <td><span class="badge ${badgeCls}">${row.status}</span></td>
        <td><button class="btn btn-sm btn-secondary">View Details</button></td></tr>`;
    }).join('');
  });
}

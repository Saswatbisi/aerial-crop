/* ─── Dashboard Page ─────────────────────────────────────── */
function renderDashboard(container) {
  container.innerHTML = `
    <div class="page-header">
      <div><h2>Farm Overview</h2><p class="subtitle">Live monitoring · Last updated just now</p></div>
      <div class="header-actions">
        <button class="btn btn-primary" id="btn-open-camera"><i data-lucide="camera"></i> Take Field Photo</button>
        <button class="btn btn-secondary" id="btn-notif"><i data-lucide="bell"></i></button>
      </div>
    </div>
    <div class="page-body">
      <div class="stat-grid" id="dash-stats"></div>
      <div class="grid-2-1 mb-6">
        <div class="card" id="dash-imagery-card">
          <div class="card-header"><h3><i data-lucide="camera"></i> Drone Imagery Analysis</h3>
            <div class="tab-bar" id="imagery-tabs">
              <button class="tab-btn active" data-tab="rgb">RGB (Visual)</button>
              <button class="tab-btn" data-tab="multi">Multispectral</button>
              <button class="tab-btn" data-tab="thermal">Thermal</button>
            </div>
          </div>
          <div class="card-body" style="padding:0;">
            <div class="imagery-viewport" id="dash-imagery" style="height:340px;">
              <img id="dash-imagery-img" src="https://picsum.photos/seed/farm/1000/600" referrerpolicy="no-referrer" alt="Drone imagery" />
              <div class="scan-line"></div>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><h3><i data-lucide="shield-alert"></i> AI Stress Detection</h3></div>
          <div class="card-body" id="dash-alerts-feed" style="overflow-y:auto;max-height:300px;"></div>
          <div style="padding:16px 20px;border-top:1px solid #f1f5f9;">
            <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px;">
              <span style="color:#64748b;">CNN Model Confidence</span>
              <span style="font-weight:600;color:#1e293b;">94.2%</span>
            </div>
            <div class="progress-bar"><div class="progress-bar-fill" style="width:94.2%;background:#10b981;"></div></div>
          </div>
        </div>
      </div>
      <div class="grid-2">
        <div class="card"><div class="card-header"><h3><i data-lucide="trending-up"></i> LSTM Yield Prediction</h3><p style="font-size:11px;color:#94a3b8;">Actual vs Predicted</p></div>
          <div class="card-body"><div class="chart-container" style="height:260px;"><canvas id="dash-yield-chart"></canvas></div></div></div>
        <div class="card"><div class="card-header"><h3><i data-lucide="bar-chart-3"></i> Geospatial Stress Analysis</h3><p style="font-size:11px;color:#94a3b8;">Stress factors by sector</p></div>
          <div class="card-body"><div class="chart-container" style="height:260px;"><canvas id="dash-stress-chart"></canvas></div></div></div>
      </div>
    </div>`;
  lucide.createIcons();

  // Stats
  const stats = [
    { title:'Total Monitored Area', value:'1,240 ha', change:'+0%', icon:'map', trend:'' },
    { title:'Overall Crop Health', value:'92%', change:'+2.4%', icon:'activity', trend:'up' },
    { title:'Stressed Area', value:'45 ha', change:'-12%', icon:'alert-triangle', trend:'up' },
    { title:'Est. Yield (tons)', value:'6,200', change:'+5.2%', icon:'trending-up', trend:'up' }
  ];
  document.getElementById('dash-stats').innerHTML = stats.map((s,i) => `
    <div class="stat-card anim-slide anim-delay-${i+1}">
      <div class="stat-top"><div><p class="stat-label">${s.title}</p><p class="stat-value">${s.value}</p></div>
        <div class="stat-icon"><i data-lucide="${s.icon}"></i></div></div>
      <div><span class="stat-change ${s.trend}">${s.change}</span><span class="stat-change-label">vs last week</span></div>
    </div>`).join('');
  lucide.createIcons();

  // Imagery tabs
  const imgFilters = { rgb:'none', multi:'hue-rotate(90deg) saturate(2) contrast(1.25)', thermal:'hue-rotate(180deg) invert(1) saturate(2)' };
  document.querySelectorAll('#imagery-tabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#imagery-tabs .tab-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('dash-imagery-img').style.filter = imgFilters[btn.dataset.tab];
    });
  });

  // Camera button
  document.getElementById('btn-open-camera')?.addEventListener('click', openCamera);

  // Alerts feed
  fetch('/api/alerts').then(r=>r.json()).then(alerts => {
    const iconMap = { droplets:'droplets', leaf:'leaf', 'alert-triangle':'alert-triangle', thermometer:'thermometer', bug:'bug' };
    document.getElementById('dash-alerts-feed').innerHTML = alerts.slice(0,3).map(a => `
      <div style="display:flex;align-items:flex-start;gap:12px;padding:12px;border-radius:10px;border:1px solid #f1f5f9;margin-bottom:8px;background:#fafafa;">
        <div class="alert-icon ${a.color}"><i data-lucide="${a.icon}"></i></div>
        <div style="flex:1;min-width:0;">
          <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
            <span style="font-size:13px;font-weight:600;color:#1e293b;">${a.type}</span>
            <span style="font-size:10px;color:#94a3b8;">${a.time}</span></div>
          <p style="font-size:11px;color:#64748b;margin-bottom:4px;">Detected in ${a.sector}</p>
          <span class="badge ${a.severity==='High'?'badge-red':a.severity==='Medium'?'badge-amber':'badge-green'}">${a.severity} Severity</span>
        </div>
      </div>`).join('');
    lucide.createIcons();
  });

  // Yield chart
  fetch('/api/yield').then(r=>r.json()).then(data => {
    createAreaChart(document.getElementById('dash-yield-chart'),
      data.map(d=>d.month), [
        { label:'LSTM Predicted', data:data.map(d=>d.predicted), borderColor:COLORS.emerald, backgroundColor:COLORS.emeraldLight, borderDash:[5,3] },
        { label:'Actual Yield', data:data.map(d=>d.actual), borderColor:COLORS.indigo, backgroundColor:COLORS.indigoLight }
      ]);
  });

  // Stress chart
  fetch('/api/stress').then(r=>r.json()).then(data => {
    createBarChart(document.getElementById('dash-stress-chart'),
      data.map(d=>d.sector), [
        { label:'Water Stress', data:data.map(d=>d.waterStress), backgroundColor:COLORS.blue, borderRadius:{ bottomLeft:4, bottomRight:4 } },
        { label:'Nutrient Deficiency', data:data.map(d=>d.nutrientDeficiency), backgroundColor:COLORS.amber },
        { label:'Disease Risk', data:data.map(d=>d.disease), backgroundColor:COLORS.red, borderRadius:{ topLeft:4, topRight:4 } }
      ]);
  });
}

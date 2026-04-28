/* ─── Geospatial Map Page ────────────────────────────────── */
function renderMap(container) {
  container.innerHTML = `
    <div class="page-header">
      <div><h2>Geospatial Map</h2><p class="subtitle">Interactive satellite & NDVI layer viewer</p></div>
      <div class="header-actions">
        <div class="tab-bar" id="map-layers"><button class="tab-btn active" data-layer="ndvi">NDVI</button><button class="tab-btn" data-layer="thermal">Thermal</button><button class="tab-btn" data-layer="moisture">Moisture</button></div>
        <button class="btn btn-primary"><i data-lucide="download"></i> Export Map</button>
      </div>
    </div>
    <div class="page-body"><div class="grid-2-1">
      <div class="card" style="overflow:hidden;">
        <div class="map-container" id="map-view">
          <img id="map-img" src="https://picsum.photos/seed/satellite/1200/700" referrerpolicy="no-referrer" alt="Satellite" />
          <svg id="map-svg" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>
          <div class="map-legend"><p class="map-legend-title">Legend — <span id="map-layer-name">NDVI</span></p>
            <div class="map-legend-item"><div class="map-legend-dot" style="background:#10b981"></div><span>High Health</span></div>
            <div class="map-legend-item"><div class="map-legend-dot" style="background:#f59e0b"></div><span>Medium Health</span></div>
            <div class="map-legend-item"><div class="map-legend-dot" style="background:#ef4444"></div><span>Low Health</span></div>
          </div>
        </div>
      </div>
      <div><div class="card mb-6"><div class="card-header"><h3>Sector Summary</h3></div><div class="card-body" id="map-sectors"></div></div>
        <div class="card"><div class="card-header"><h3>Coverage Stats</h3></div><div class="card-body" id="map-stats"></div></div>
      </div>
    </div></div>`;
  lucide.createIcons();

  const layerFilters = { ndvi:'hue-rotate(90deg) saturate(1.5)', thermal:'hue-rotate(200deg) invert(1) saturate(2)', moisture:'hue-rotate(240deg) saturate(1.5)' };
  document.querySelectorAll('#map-layers .tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#map-layers .tab-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('map-img').style.filter = layerFilters[btn.dataset.layer];
      document.getElementById('map-layer-name').textContent = btn.textContent;
    });
  });
  document.getElementById('map-img').style.filter = layerFilters.ndvi;

  fetch('/api/map-sectors').then(r=>r.json()).then(sectors => {
    const svg = document.getElementById('map-svg');
    svg.innerHTML = sectors.map(s => `
      <g data-id="${s.id}">
        <rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" fill="${s.color}" fill-opacity="0.35" stroke="${s.color}" stroke-width="0.5" style="cursor:pointer;transition:fill-opacity .2s" />
        <text x="${s.x+s.w/2}" y="${s.y+s.h/2-3}" text-anchor="middle" fill="white" font-size="3.5" font-weight="bold">Sector ${s.id}</text>
        <text x="${s.x+s.w/2}" y="${s.y+s.h/2+5}" text-anchor="middle" fill="white" font-size="3">Health: ${s.health}%</text>
      </g>`).join('');

    // Hover interaction
    svg.querySelectorAll('g').forEach(g => {
      g.addEventListener('mouseenter', () => { g.querySelector('rect').setAttribute('fill-opacity','0.55'); highlightSector(g.dataset.id); });
      g.addEventListener('mouseleave', () => { g.querySelector('rect').setAttribute('fill-opacity','0.35'); unhighlightSector(); });
    });

    // Sector summary sidebar
    document.getElementById('map-sectors').innerHTML = sectors.map(s => {
      const status = s.health>=85?'Healthy':s.health>=70?'At Risk':'Critical';
      const badge = s.health>=85?'badge-green':s.health>=70?'badge-amber':'badge-red';
      return `<div class="sector-summary-item" data-id="${s.id}">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <span style="font-size:13px;font-weight:600;color:#1e293b;">Sector ${s.id}</span>
          <span class="badge ${badge}">${status}</span></div>
        <div style="display:flex;align-items:center;gap:8px;">
          <div class="health-bar"><div class="health-bar-fill" style="width:${s.health}%;background:${s.color};"></div></div>
          <span style="font-size:12px;color:#64748b;">${s.health}%</span></div></div>`;
    }).join('');

    document.querySelectorAll('.sector-summary-item').forEach(item => {
      item.addEventListener('mouseenter', () => highlightSector(item.dataset.id));
      item.addEventListener('mouseleave', unhighlightSector);
    });

    document.getElementById('map-stats').innerHTML = [
      ['Total Area','1,240 ha'],['Healthy Zones','840 ha (67.7%)'],['At Risk','200 ha (16.1%)'],['Critical','200 ha (16.1%)'],['Last Scan','Today 06:30 AM']
    ].map(([k,v])=>`<div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:8px;"><span style="color:#64748b;">${k}</span><span style="font-weight:500;color:#1e293b;">${v}</span></div>`).join('');
  });
}

function highlightSector(id) {
  document.querySelectorAll('.sector-summary-item').forEach(el => el.classList.toggle('hovered', el.dataset.id===id));
  document.querySelectorAll('#map-svg g').forEach(g => { if(g.dataset.id===id) g.querySelector('rect').setAttribute('fill-opacity','0.55'); });
}
function unhighlightSector() {
  document.querySelectorAll('.sector-summary-item').forEach(el => el.classList.remove('hovered'));
  document.querySelectorAll('#map-svg rect').forEach(r => r.setAttribute('fill-opacity','0.35'));
}

/* ─── Drone Imagery Page ─────────────────────────────────── */
function renderImagery(container) {
  container.innerHTML = `
    <div class="page-header">
      <div><h2>Drone Imagery</h2><p class="subtitle">Real-time aerial capture and AI analysis</p></div>
      <div class="header-actions">
        <button class="btn btn-primary" id="btn-refresh-img"><i data-lucide="refresh-cw"></i> Refresh</button>
        <button class="btn btn-secondary"><i data-lucide="download"></i> Export</button>
      </div>
    </div>
    <div class="page-body">
      <div class="grid-2-1 mb-6">
        <div class="card">
          <div class="card-header"><h3><i data-lucide="camera"></i> Drone Imagery Analysis</h3>
            <div class="tab-bar" id="img-tabs"><button class="tab-btn active" data-tab="rgb">RGB</button><button class="tab-btn" data-tab="multi">Multispectral</button><button class="tab-btn" data-tab="thermal">Thermal</button></div>
          </div>
          <div class="card-body" style="padding:0;"><div class="imagery-viewport" style="height:420px;" id="img-viewport">
            <img id="img-main" src="https://picsum.photos/seed/farm/1000/600" referrerpolicy="no-referrer" alt="Drone" />
            <div class="scan-line"></div>
            <div id="img-annotations"></div>
          </div></div>
        </div>
        <div>
          <div class="card mb-6"><div class="card-header"><h3><i data-lucide="layers"></i> AI Detections</h3></div>
            <div class="card-body" id="img-detections"></div></div>
          <div class="card"><div class="card-header"><h3><i data-lucide="activity"></i> Flight Stats</h3></div>
            <div class="card-body" id="img-flight"></div></div>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><h3><i data-lucide="upload-cloud"></i> Upload Crop Image for Analysis</h3></div>
        <div class="card-body">
          <div class="upload-zone" id="upload-zone">
            <i data-lucide="cloud-upload"></i>
            <p>Drag & drop crop images here, or click to browse</p>
            <p class="upload-hint">Supports JPEG, PNG, WebP, TIFF — Max 10MB</p>
            <input type="file" id="file-input" accept="image/*" style="display:none;" />
          </div>
          <div id="upload-progress" style="display:none;margin-top:16px;">
            <div class="progress-bar"><div class="progress-bar-fill" id="upload-bar" style="width:0%;background:#10b981;"></div></div>
            <p style="font-size:12px;color:#64748b;margin-top:8px;" id="upload-status">Uploading...</p>
          </div>
          <div id="upload-result" style="display:none;margin-top:16px;"></div>
        </div>
      </div>
    </div>`;
  lucide.createIcons();

  // Imagery tabs
  const filters = { rgb:'none', multi:'hue-rotate(90deg) saturate(2) contrast(1.25)', thermal:'hue-rotate(180deg) invert(1) saturate(2)' };
  const annotations = {
    multi: `<div class="imagery-annotation" style="top:25%;left:33%;width:60px;height:60px;border-color:#ef4444;background:rgba(239,68,68,.2);"><span style="background:#ef4444;">Stress: 85%</span></div>
      <div class="imagery-annotation" style="bottom:33%;right:25%;width:90px;height:75px;border-color:#f59e0b;background:rgba(245,158,11,.2);"><span style="background:#f59e0b;">Stress: 60%</span></div>`,
    thermal: `<div class="imagery-annotation" style="top:33%;right:33%;width:75px;height:75px;border-color:#3b82f6;background:rgba(59,130,246,.2);"><span style="background:#3b82f6;">42°C</span></div>`,
    rgb: ''
  };
  document.querySelectorAll('#img-tabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#img-tabs .tab-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('img-main').style.filter = filters[btn.dataset.tab];
      document.getElementById('img-annotations').innerHTML = annotations[btn.dataset.tab] || '';
    });
  });

  // Detections
  document.getElementById('img-detections').innerHTML = [
    {l:'Water Stress Zones',c:3,bg:'#f59e0b'},{l:'Nutrient Deficiency',c:5,bg:'#ea580c'},{l:'Disease Hotspots',c:2,bg:'#ef4444'},{l:'Healthy Regions',c:18,bg:'#10b981'}
  ].map(d=>`<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
    <div style="display:flex;align-items:center;gap:8px;"><div style="width:10px;height:10px;border-radius:50%;background:${d.bg};"></div><span style="font-size:13px;color:#475569;">${d.l}</span></div>
    <span style="font-size:13px;font-weight:600;color:#1e293b;">${d.c}</span></div>`).join('');

  // Flight stats
  document.getElementById('img-flight').innerHTML = [
    ['Coverage','100%'],['Altitude','120m AGL'],['Resolution','2.4 cm/px'],['Last Flight','Today 06:30'],['Duration','47 min'],['Battery Used','82%']
  ].map(([k,v])=>`<div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:8px;"><span style="color:#64748b;">${k}</span><span style="font-weight:500;color:#1e293b;">${v}</span></div>`).join('');

  // Upload zone
  const zone = document.getElementById('upload-zone');
  const fileInput = document.getElementById('file-input');
  zone.addEventListener('click', () => fileInput.click());
  zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag-active'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('drag-active'));
  zone.addEventListener('drop', e => { e.preventDefault(); zone.classList.remove('drag-active'); if(e.dataTransfer.files.length) uploadAndAnalyze(e.dataTransfer.files[0]); });
  fileInput.addEventListener('change', () => { if(fileInput.files.length) uploadAndAnalyze(fileInput.files[0]); });
}

function uploadAndAnalyze(file) {
  const progress = document.getElementById('upload-progress');
  const bar = document.getElementById('upload-bar');
  const status = document.getElementById('upload-status');
  const result = document.getElementById('upload-result');
  progress.style.display = 'block'; result.style.display = 'none';

  // Simulate progress
  let pct = 0;
  const interval = setInterval(() => { pct = Math.min(pct+Math.random()*15, 90); bar.style.width = pct+'%'; }, 200);

  const fd = new FormData();
  fd.append('image', file);
  fetch('/api/analyze', { method:'POST', body:fd })
    .then(r => r.json())
    .then(data => {
      clearInterval(interval); bar.style.width = '100%'; status.textContent = 'Analysis complete!';
      if (data.success) {
        const a = data.analysis;
        const badgeCls = a.classification==='Healthy'?'badge-green':a.classification==='Diseased'?'badge-red':a.classification==='Water-Stressed'?'badge-amber':'badge-purple';
        result.style.display = 'block';
        result.innerHTML = `<div class="card anim-slide"><div class="card-body" style="display:flex;gap:20px;">
          <img src="${a.imageUrl}" style="width:200px;height:150px;object-fit:cover;border-radius:10px;background:#f1f5f9;" alt="Analyzed" />
          <div style="flex:1;"><div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
            <span class="badge ${badgeCls}" style="font-size:13px;padding:5px 14px;">${a.classification}</span>
            <span style="font-size:13px;color:#64748b;">Confidence: <strong>${a.confidence}%</strong></span>
            <span style="font-size:13px;color:#64748b;">NDVI: <strong>${a.ndviScore}</strong></span></div>
            <p style="font-size:13px;color:#475569;margin-bottom:8px;"><strong>Sector:</strong> ${a.sector} · <strong>Stress:</strong> ${a.stressLevel}</p>
            <p style="font-size:12px;color:#64748b;"><strong>Issues:</strong> ${a.detectedIssues.join(', ')}</p>
          </div></div></div>`;
        lucide.createIcons();
      }
    })
    .catch(err => { clearInterval(interval); status.textContent = 'Error: '+err.message; });
}

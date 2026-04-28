/* ─── Image Analysis Page ────────────────────────────────── */
function renderAnalysis(container) {
  container.innerHTML = `
    <div class="page-header">
      <div><h2>Image Analysis</h2><p class="subtitle">Upload a plant image to analyze health conditions with AI</p></div>
      <div class="header-actions">
        <button class="btn btn-primary" onclick="openCamera()"><i data-lucide="camera"></i> Use Camera</button>
      </div>
    </div>
    <div class="page-body">

      <!-- ─── Upload Hero Section ──────────────────────────── -->
      <div class="card mb-6 upload-hero anim-slide" id="upload-section">
        <div class="card-body" style="padding:0;">
          <div class="upload-zone-hero" id="analysis-upload-zone">
            <input type="file" id="analysis-file-input" accept="image/*" style="display:none;" />
            <div class="upload-zone-content" id="upload-default-content">
              <div class="upload-icon-ring">
                <i data-lucide="leaf" class="upload-leaf-icon"></i>
              </div>
              <h3 class="upload-title">Upload Plant Image</h3>
              <p class="upload-desc">Drag & drop a crop or plant image here to analyze its health</p>
              <div class="upload-or">
                <span>or</span>
              </div>
              <button class="btn btn-primary btn-upload-browse" id="btn-browse-file">
                <i data-lucide="upload-cloud"></i> Browse Files
              </button>
              <p class="upload-hint">Supports JPEG, PNG, WebP, TIFF — Max 10MB</p>
            </div>

            <!-- Preview state -->
            <div id="upload-preview-state" style="display:none;">
              <div class="upload-preview-layout">
                <div class="upload-preview-img-wrap">
                  <img id="upload-preview-img" alt="Preview" />
                  <button class="btn-remove-img" id="btn-remove-img"><i data-lucide="x"></i></button>
                </div>
                <div class="upload-preview-info">
                  <p class="preview-filename" id="preview-filename"></p>
                  <p class="preview-filesize" id="preview-filesize"></p>
                  <button class="btn btn-primary btn-analyze-lg" id="btn-run-analysis">
                    <i data-lucide="microscope"></i> Analyze Plant Health
                  </button>
                  <button class="btn btn-secondary" id="btn-choose-another">
                    <i data-lucide="image-plus"></i> Choose Another
                  </button>
                </div>
              </div>
            </div>

            <!-- Loading state -->
            <div id="upload-loading-state" style="display:none;">
              <div class="analysis-progress">
                <div class="analysis-spinner-ring">
                  <div class="spinner-lg"></div>
                </div>
                <h3 class="analyzing-title">Analyzing Plant Health...</h3>
                <div class="analysis-steps" id="analysis-steps">
                  <div class="step active" id="step-1"><i data-lucide="check-circle"></i> <span>Image uploaded</span></div>
                  <div class="step" id="step-2"><i data-lucide="circle"></i> <span>Running CNN classification</span></div>
                  <div class="step" id="step-3"><i data-lucide="circle"></i> <span>Computing NDVI index</span></div>
                  <div class="step" id="step-4"><i data-lucide="circle"></i> <span>Generating stress heatmap</span></div>
                  <div class="step" id="step-5"><i data-lucide="circle"></i> <span>Preparing recommendations</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ─── Analysis Result ──────────────────────────────── -->
      <div id="analysis-result-section" style="display:none;"></div>

      <!-- ─── Past Analyses ────────────────────────────────── -->
      <div id="past-analyses-section">
        <h3 style="font-size:16px;font-weight:600;color:#1e293b;margin-bottom:16px;display:flex;align-items:center;gap:8px;">
          <i data-lucide="history"></i> Previous Analyses
        </h3>
        <div id="analysis-list"></div>
      </div>

    </div>`;
  lucide.createIcons();
  initUploadZone();
  loadPastAnalyses();
}

/* ─── Upload Zone Initialization ─────────────────────────── */
function initUploadZone() {
  const zone = document.getElementById('analysis-upload-zone');
  const fileInput = document.getElementById('analysis-file-input');
  let selectedFile = null;

  // Browse button
  document.getElementById('btn-browse-file').addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput.click();
  });

  // Click on zone
  zone.addEventListener('click', (e) => {
    if (e.target.closest('#upload-preview-state') || e.target.closest('#upload-loading-state')) return;
    if (document.getElementById('upload-default-content').style.display !== 'none') {
      fileInput.click();
    }
  });

  // Drag events
  zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('drag-active'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('drag-active'));
  zone.addEventListener('drop', (e) => {
    e.preventDefault(); zone.classList.remove('drag-active');
    if (e.dataTransfer.files.length) showPreview(e.dataTransfer.files[0]);
  });

  // File input change
  fileInput.addEventListener('change', () => { if (fileInput.files.length) showPreview(fileInput.files[0]); });

  // Show preview
  function showPreview(file) {
    selectedFile = file;
    const reader = new FileReader();
    reader.onload = (e) => {
      document.getElementById('upload-preview-img').src = e.target.result;
      document.getElementById('preview-filename').textContent = file.name;
      document.getElementById('preview-filesize').textContent = formatFileSize(file.size);
      document.getElementById('upload-default-content').style.display = 'none';
      document.getElementById('upload-preview-state').style.display = 'block';
      document.getElementById('upload-loading-state').style.display = 'none';
      lucide.createIcons();
    };
    reader.readAsDataURL(file);
  }

  // Remove image
  document.getElementById('btn-remove-img').addEventListener('click', (e) => {
    e.stopPropagation();
    resetUpload();
  });

  // Choose another
  document.getElementById('btn-choose-another').addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput.value = '';
    fileInput.click();
  });

  // Analyze button
  document.getElementById('btn-run-analysis').addEventListener('click', (e) => {
    e.stopPropagation();
    if (selectedFile) runAnalysis(selectedFile);
  });

  function resetUpload() {
    selectedFile = null;
    fileInput.value = '';
    document.getElementById('upload-default-content').style.display = 'block';
    document.getElementById('upload-preview-state').style.display = 'none';
    document.getElementById('upload-loading-state').style.display = 'none';
    document.getElementById('analysis-result-section').style.display = 'none';
  }

  // Make resetUpload accessible
  window._resetAnalysisUpload = resetUpload;
}

/* ─── Run Analysis ───────────────────────────────────────── */
function runAnalysis(file) {
  // Show loading
  document.getElementById('upload-default-content').style.display = 'none';
  document.getElementById('upload-preview-state').style.display = 'none';
  document.getElementById('upload-loading-state').style.display = 'block';
  document.getElementById('analysis-result-section').style.display = 'none';
  lucide.createIcons();

  // Animate steps
  const steps = ['step-2', 'step-3', 'step-4', 'step-5'];
  let stepIdx = 0;
  const stepInterval = setInterval(() => {
    if (stepIdx < steps.length) {
      const el = document.getElementById(steps[stepIdx]);
      if (el) {
        el.classList.add('active');
        el.querySelector('i').setAttribute('data-lucide', 'check-circle');
        lucide.createIcons();
      }
      stepIdx++;
    }
  }, 500);

  const fd = new FormData();
  fd.append('image', file);

  fetch('/api/analyze', { method: 'POST', body: fd })
    .then(r => r.json())
    .then(data => {
      clearInterval(stepInterval);
      // Complete all steps
      steps.forEach(s => {
        const el = document.getElementById(s);
        if (el) { el.classList.add('active'); el.querySelector('i')?.setAttribute('data-lucide', 'check-circle'); }
      });
      lucide.createIcons();

      setTimeout(() => {
        if (data.success) {
          showAnalysisResult(data.analysis);
        } else {
          document.getElementById('upload-loading-state').style.display = 'none';
          document.getElementById('upload-default-content').style.display = 'block';
          alert('Analysis failed: ' + (data.error || 'Unknown error'));
        }
      }, 600);
    })
    .catch(err => {
      clearInterval(stepInterval);
      document.getElementById('upload-loading-state').style.display = 'none';
      document.getElementById('upload-default-content').style.display = 'block';
      alert('Error: ' + err.message);
    });
}

/* ─── Show Analysis Result ───────────────────────────────── */
function showAnalysisResult(a) {
  // Hide upload section, show result
  document.getElementById('upload-section').style.display = 'none';
  const resultEl = document.getElementById('analysis-result-section');
  resultEl.style.display = 'block';

  const badgeCls = { 'Healthy':'badge-green','Diseased':'badge-red','Water-Stressed':'badge-amber','Nutrient-Deficient':'badge-purple' }[a.classification] || 'badge-blue';
  const statusColor = { 'Healthy':'#10b981','Diseased':'#ef4444','Water-Stressed':'#f59e0b','Nutrient-Deficient':'#8b5cf6' }[a.classification] || '#64748b';
  const statusEmoji = { 'Healthy':'Thriving','Diseased':'Needs Attention','Water-Stressed':'Dehydrated','Nutrient-Deficient':'Underfed' }[a.classification] || '';
  const ndviColor = a.ndviScore > 0.6 ? '#10b981' : a.ndviScore > 0.4 ? '#f59e0b' : '#ef4444';
  const ndviLabel = a.ndviScore > 0.6 ? 'Good Vegetation' : a.ndviScore > 0.4 ? 'Moderate Stress' : 'Severe Stress';
  const date = a.analysisDate ? new Date(a.analysisDate).toLocaleDateString('en-US', { weekday:'short', year:'numeric', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' }) : 'Just now';

  resultEl.innerHTML = `
    <!-- Back / New Analysis Bar -->
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;" class="anim-fade">
      <button class="btn btn-secondary" onclick="newAnalysis()"><i data-lucide="arrow-left"></i> New Analysis</button>
      <span style="font-size:12px;color:#94a3b8;">${date}</span>
    </div>

    <!-- Classification Hero Banner -->
    <div class="result-hero anim-slide" style="background:linear-gradient(135deg, ${statusColor}15, ${statusColor}08);border:1px solid ${statusColor}30;border-radius:16px;padding:28px 32px;margin-bottom:24px;display:flex;align-items:center;gap:24px;flex-wrap:wrap;">
      <img src="${a.imageUrl}" alt="Analyzed plant" style="width:140px;height:140px;object-fit:cover;border-radius:14px;border:3px solid ${statusColor}40;box-shadow:0 8px 24px ${statusColor}20;" onerror="this.src='https://picsum.photos/seed/${a._id || 'plant'}/300/300'" />
      <div style="flex:1;min-width:200px;">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px;">
          <span class="badge ${badgeCls}" style="font-size:16px;padding:8px 20px;">${a.classification}</span>
          <span style="font-size:14px;color:${statusColor};font-weight:600;">${statusEmoji}</span>
        </div>
        <p style="font-size:14px;color:#475569;margin-bottom:4px;">${a.sector} · ${a.fileName}</p>
        <p style="font-size:13px;color:#94a3b8;">Analyzed by AgriVision CNN Model</p>
      </div>
      <div style="display:flex;gap:24px;flex-wrap:wrap;">
        <div style="text-align:center;">
          <div style="font-size:32px;font-weight:800;color:${statusColor};">${a.confidence}%</div>
          <div style="font-size:11px;color:#94a3b8;margin-top:2px;">Confidence</div>
        </div>
        <div style="text-align:center;">
          <div style="font-size:32px;font-weight:800;color:${ndviColor};">${a.ndviScore}</div>
          <div style="font-size:11px;color:#94a3b8;margin-top:2px;">NDVI Score</div>
        </div>
      </div>
    </div>

    <!-- Metrics Row -->
    <div class="stat-grid anim-slide anim-delay-1" style="grid-template-columns:repeat(4, 1fr);margin-bottom:24px;">
      <div class="stat-card" style="border-left:4px solid ${statusColor};">
        <p class="stat-label">Classification</p>
        <p class="stat-value" style="font-size:20px;color:${statusColor};">${a.classification}</p>
      </div>
      <div class="stat-card" style="border-left:4px solid #10b981;">
        <p class="stat-label">Model Confidence</p>
        <p class="stat-value" style="font-size:20px;">${a.confidence}%</p>
        <div class="progress-bar" style="margin-top:8px;"><div class="progress-bar-fill" style="width:${a.confidence}%;background:#10b981;"></div></div>
      </div>
      <div class="stat-card" style="border-left:4px solid ${ndviColor};">
        <p class="stat-label">NDVI Index</p>
        <p class="stat-value" style="font-size:20px;color:${ndviColor};">${a.ndviScore}</p>
        <p style="font-size:11px;color:#94a3b8;margin-top:4px;">${ndviLabel}</p>
      </div>
      <div class="stat-card" style="border-left:4px solid ${a.stressLevel==='Low'?'#10b981':a.stressLevel==='Medium'?'#f59e0b':'#ef4444'};">
        <p class="stat-label">Stress Level</p>
        <p class="stat-value" style="font-size:20px;">${a.stressLevel}</p>
        <span class="badge ${a.stressLevel==='Low'?'badge-green':a.stressLevel==='Medium'?'badge-amber':'badge-red'}" style="margin-top:6px;">${a.stressLevel} Stress</span>
      </div>
    </div>

    <!-- Heatmap + Issues + Recommendations -->
    <div class="grid-2 anim-slide anim-delay-2" style="margin-bottom:24px;">
      <!-- Heatmap -->
      <div class="detail-panel">
        <div class="section">
          <div class="section-title"><i data-lucide="thermometer"></i> Stress Heatmap</div>
          <p style="font-size:12px;color:#94a3b8;margin-bottom:12px;">8×8 grid showing stress intensity across the analyzed area</p>
          <div class="heatmap-wrap"><canvas id="result-heatmap"></canvas></div>
          <div class="heatmap-legend"><span>Low Stress</span><div class="heatmap-legend-bar"></div><span>High Stress</span></div>
        </div>
      </div>

      <!-- Issues + Recommendations -->
      <div>
        <!-- Detected Issues -->
        <div class="detail-panel" style="margin-bottom:16px;">
          <div class="section">
            <div class="section-title"><i data-lucide="alert-circle"></i> Detected Issues (${a.detectedIssues.length})</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${a.detectedIssues.map(issue => `
                <div class="issue-tag"><i data-lucide="alert-triangle" style="width:12px;height:12px;flex-shrink:0;"></i> ${issue}</div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Recommendations -->
        <div class="detail-panel">
          <div class="section">
            <div class="section-title"><i data-lucide="lightbulb"></i> Actionable Recommendations</div>
            <ul class="rec-list">
              ${a.recommendations.map((rec, i) => `
                <li>
                  <div class="rec-number">${i + 1}</div>
                  <span>${rec}</span>
                </li>
              `).join('')}
            </ul>
          </div>
        </div>
      </div>
    </div>
  `;
  lucide.createIcons();

  // Draw heatmap
  if (a.heatmapData) {
    setTimeout(() => drawHeatmap(document.getElementById('result-heatmap'), a.heatmapData, 400, 400), 150);
  }

  // Scroll to top
  document.querySelector('.page-body').scrollTo({ top: 0, behavior: 'smooth' });

  // Refresh past analyses list
  loadPastAnalyses();
}

/* ─── New Analysis ───────────────────────────────────────── */
function newAnalysis() {
  document.getElementById('upload-section').style.display = 'block';
  document.getElementById('analysis-result-section').style.display = 'none';
  if (window._resetAnalysisUpload) window._resetAnalysisUpload();
}

/* ─── Past Analyses ──────────────────────────────────────── */
function loadPastAnalyses() {
  fetch('/api/analyses').then(r => r.json()).then(data => {
    const el = document.getElementById('analysis-list');
    if (!data.length) {
      el.innerHTML = `<div class="card" style="padding:40px;text-align:center;"><p style="color:#94a3b8;">No analyses yet. Upload a plant image above to get started.</p></div>`;
      return;
    }
    el.innerHTML = `<div class="analysis-grid">${data.map(a => {
      const badgeCls = { 'Healthy':'badge-green','Diseased':'badge-red','Water-Stressed':'badge-amber','Nutrient-Deficient':'badge-purple' }[a.classification] || 'badge-blue';
      const date = a.analysisDate ? new Date(a.analysisDate).toLocaleDateString('en-US', { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' }) : '';
      return `<div class="analysis-card anim-slide" onclick="viewPastAnalysis('${a._id}')">
        <img src="${a.imageUrl}" alt="${a.fileName}" onerror="this.src='https://picsum.photos/seed/${a._id}/400/250'" />
        <div class="analysis-card-body">
          <div class="analysis-card-title"><h4>${a.fileName}</h4><span class="badge ${badgeCls}">${a.classification}</span></div>
          <p style="font-size:11px;color:#94a3b8;">${a.sector} · ${date}</p>
          <div class="analysis-stats">
            <div class="analysis-stat"><div class="analysis-stat-value" style="color:#10b981;">${a.confidence}%</div><div class="analysis-stat-label">Confidence</div></div>
            <div class="analysis-stat"><div class="analysis-stat-value" style="color:#6366f1;">${a.ndviScore}</div><div class="analysis-stat-label">NDVI</div></div>
            <div class="analysis-stat"><div class="analysis-stat-value" style="color:${a.stressLevel==='Low'?'#10b981':a.stressLevel==='High'||a.stressLevel==='Critical'?'#ef4444':'#f59e0b'}">${a.stressLevel}</div><div class="analysis-stat-label">Stress</div></div>
          </div>
        </div></div>`;
    }).join('')}</div>`;
    lucide.createIcons();
  });
}

/* ─── View Past Analysis ─────────────────────────────────── */
function viewPastAnalysis(id) {
  fetch(`/api/analyses/${id}`).then(r => r.json()).then(a => {
    showAnalysisResult(a);
  });
}

/* ─── Utility ────────────────────────────────────────────── */
function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

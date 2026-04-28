/* ─── AgriVision AI — SPA Router ─────────────────────────── */
const pages = {
  dashboard: renderDashboard,
  map: renderMap,
  imagery: renderImagery,
  yield: renderYield,
  analysis: renderAnalysis,
  alerts: renderAlerts
};

let currentPage = null;

function navigate(page) {
  if (currentPage === page) return;
  currentPage = page;

  // Update sidebar active state
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.page === page);
  });

  // Destroy existing Chart.js instances
  Chart.helpers.each(Chart.instances, (instance) => { instance.destroy(); });

  // Render page
  const container = document.getElementById('page-container');
  container.innerHTML = '';
  if (pages[page]) pages[page](container);
}

// ─── Camera Modal Controls ───────────────────────────────────
let cameraStream = null;

function openCamera() {
  const modal = document.getElementById('camera-modal');
  modal.style.display = 'flex';
  document.getElementById('camera-view').style.display = 'block';
  document.getElementById('camera-preview').style.display = 'none';
  document.getElementById('camera-actions').style.display = 'flex';
  document.getElementById('captured-actions').style.display = 'none';
  document.getElementById('analysis-loading').style.display = 'none';
  document.getElementById('analysis-inline-result').style.display = 'none';
  startCamera();
  lucide.createIcons();
}

function closeCamera() {
  document.getElementById('camera-modal').style.display = 'none';
  stopCamera();
}

async function startCamera() {
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    document.getElementById('camera-video').srcObject = cameraStream;
  } catch (e) {
    document.getElementById('camera-body').innerHTML = `
      <div style="text-align:center;padding:48px;">
        <i data-lucide="alert-triangle" style="width:48px;height:48px;color:#f59e0b;margin-bottom:16px;display:inline-block;"></i>
        <p style="color:#334155;font-weight:500;margin-bottom:12px;">Could not access camera</p>
        <p style="color:#94a3b8;font-size:13px;">Please ensure camera permissions are granted.</p>
      </div>`;
    lucide.createIcons();
  }
}

function stopCamera() {
  if (cameraStream) { cameraStream.getTracks().forEach(t => t.stop()); cameraStream = null; }
}

function capturePhoto() {
  const video = document.getElementById('camera-video');
  const canvas = document.getElementById('camera-canvas');
  canvas.width = video.videoWidth; canvas.height = video.videoHeight;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(video, 0, 0);
  const dataUrl = canvas.toDataURL('image/jpeg');

  stopCamera();
  document.getElementById('camera-view').style.display = 'none';
  document.getElementById('camera-preview').style.display = 'block';
  document.getElementById('captured-image').src = dataUrl;
  document.getElementById('camera-actions').style.display = 'none';
  document.getElementById('captured-actions').style.display = 'flex';
  lucide.createIcons();
}

function retakePhoto() {
  document.getElementById('camera-view').style.display = 'block';
  document.getElementById('camera-preview').style.display = 'none';
  document.getElementById('camera-actions').style.display = 'flex';
  document.getElementById('captured-actions').style.display = 'none';
  document.getElementById('analysis-inline-result').style.display = 'none';
  startCamera();
}

function analyzeCapture() {
  const dataUrl = document.getElementById('captured-image').src;
  document.getElementById('captured-actions').style.display = 'none';
  document.getElementById('analysis-loading').style.display = 'block';

  fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageData: dataUrl })
  })
  .then(r => r.json())
  .then(data => {
    document.getElementById('analysis-loading').style.display = 'none';
    const result = document.getElementById('analysis-inline-result');
    result.style.display = 'block';

    if (data.success) {
      const a = data.analysis;
      const badgeCls = a.classification==='Healthy'?'badge-green':a.classification==='Diseased'?'badge-red':a.classification==='Water-Stressed'?'badge-amber':'badge-purple';
      result.innerHTML = `
        <div class="card anim-slide" style="margin-top:16px;">
          <div class="card-header"><h3><i data-lucide="check-circle" style="color:#10b981;"></i> Analysis Complete</h3></div>
          <div class="card-body">
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;flex-wrap:wrap;">
              <span class="badge ${badgeCls}" style="font-size:14px;padding:6px 16px;">${a.classification}</span>
              <span style="font-size:13px;color:#64748b;">Confidence: <strong>${a.confidence}%</strong></span>
              <span style="font-size:13px;color:#64748b;">NDVI: <strong>${a.ndviScore}</strong></span>
              <span style="font-size:13px;color:#64748b;">${a.sector}</span></div>
            <p style="font-size:13px;color:#475569;margin-bottom:12px;"><strong>Issues:</strong> ${a.detectedIssues.join(', ')}</p>
            <p style="font-size:13px;color:#475569;"><strong>Top Recommendation:</strong> ${a.recommendations[0]}</p>
            <div style="margin-top:16px;display:flex;gap:8px;">
              <button class="btn btn-primary" onclick="closeCamera();navigate('analysis');">View Full Report</button>
              <button class="btn btn-secondary" onclick="closeCamera();">Close</button></div>
          </div></div>`;
      lucide.createIcons();
    } else {
      result.innerHTML = `<p style="color:#ef4444;">Error: ${data.error || 'Analysis failed.'}</p>`;
    }
  })
  .catch(err => {
    document.getElementById('analysis-loading').style.display = 'none';
    document.getElementById('analysis-inline-result').style.display = 'block';
    document.getElementById('analysis-inline-result').innerHTML = `<p style="color:#ef4444;">Error: ${err.message}</p>`;
  });
}

// ─── Init ────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();

  // Sidebar navigation
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(item.dataset.page);
    });
  });

  // Camera modal controls
  document.getElementById('camera-close')?.addEventListener('click', closeCamera);
  document.getElementById('btn-capture')?.addEventListener('click', capturePhoto);
  document.getElementById('btn-retake')?.addEventListener('click', retakePhoto);
  document.getElementById('btn-analyze')?.addEventListener('click', analyzeCapture);

  // Close modal on overlay click
  document.getElementById('camera-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'camera-modal') closeCamera();
  });

  // Navigate to initial page from hash or default
  const hash = window.location.hash.replace('#', '') || 'dashboard';
  navigate(hash);
});

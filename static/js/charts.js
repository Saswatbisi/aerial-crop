/* ─── Chart.js Utility Wrappers ─────────────────────────── */
const COLORS = {
  emerald: '#10b981', emeraldLight: 'rgba(16,185,129,0.15)',
  indigo: '#6366f1', indigoLight: 'rgba(99,102,241,0.15)',
  amber: '#f59e0b', red: '#ef4444', blue: '#3b82f6',
  slate200: '#e2e8f0', slate50: '#f8fafc'
};

const chartDefaults = {
  responsive: true, maintainAspectRatio: false,
  plugins: {
    legend: { labels: { usePointStyle: true, pointStyle: 'circle', padding: 16, font: { family: "'Inter',sans-serif", size: 12 } } },
    tooltip: { backgroundColor: 'white', titleColor: '#1e293b', bodyColor: '#64748b', borderColor: '#e2e8f0', borderWidth: 1, padding: 12, cornerRadius: 8, titleFont: { family: "'Inter',sans-serif", weight: '600' }, bodyFont: { family: "'Inter',sans-serif" }, boxPadding: 4 }
  }
};

function createAreaChart(ctx, labels, datasets) {
  return new Chart(ctx, {
    type: 'line',
    data: { labels, datasets: datasets.map(ds => ({
      ...ds, fill: true, tension: 0.4, pointRadius: 3, pointHoverRadius: 6, borderWidth: 2
    }))},
    options: { ...chartDefaults, scales: {
      x: { grid: { display: false }, ticks: { font: { family: "'Inter'", size: 12 }, color: '#64748b' } },
      y: { grid: { color: '#f1f5f9' }, ticks: { font: { family: "'Inter'", size: 12 }, color: '#64748b' }, border: { display: false } }
    }}
  });
}

function createBarChart(ctx, labels, datasets) {
  return new Chart(ctx, {
    type: 'bar',
    data: { labels, datasets },
    options: { ...chartDefaults, scales: {
      x: { stacked: true, grid: { display: false }, ticks: { font: { family: "'Inter'", size: 12 }, color: '#64748b' } },
      y: { stacked: true, grid: { color: '#f1f5f9' }, ticks: { font: { family: "'Inter'", size: 12 }, color: '#64748b' }, border: { display: false } }
    }}
  });
}

function createRadarChart(ctx, labels, datasets) {
  return new Chart(ctx, {
    type: 'radar',
    data: { labels, datasets: datasets.map(ds => ({ ...ds, pointRadius: 3, pointHoverRadius: 6, borderWidth: 2, fill: true })) },
    options: { ...chartDefaults, scales: {
      r: { beginAtZero: true, max: 100, ticks: { font: { size: 10 }, color: '#94a3b8', backdropColor: 'transparent' }, grid: { color: '#f1f5f9' }, angleLines: { color: '#f1f5f9' }, pointLabels: { font: { family: "'Inter'", size: 11 }, color: '#64748b' } }
    }}
  });
}

function drawHeatmap(canvas, data, width, height) {
  if (!data || !data.grid) return;
  const ctx = canvas.getContext('2d');
  canvas.width = width; canvas.height = height;
  const cw = width / data.cols, ch = height / data.rows;
  for (let r = 0; r < data.rows; r++) {
    for (let c = 0; c < data.cols; c++) {
      const v = data.grid[r][c];
      ctx.fillStyle = stressColor(v);
      ctx.beginPath();
      roundRect(ctx, c*cw+1, r*ch+1, cw-2, ch-2, 4);
      ctx.fill();
      if (cw > 30) {
        ctx.fillStyle = v > 60 ? 'rgba(255,255,255,.9)' : 'rgba(0,0,0,.45)';
        ctx.font = `${Math.min(12,cw/3.5)}px Inter,sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(v, c*cw+cw/2, r*ch+ch/2);
      }
    }
  }
}

function stressColor(v) {
  if (v <= 25) { const t=v/25; return `rgb(${16+t*229},${185-t*27},${129-t*118})`; }
  if (v <= 60) { const t=(v-25)/35; return `rgb(${245-t*6},${158-t*90},${11+t*57})`; }
  const t=(v-60)/40; return `rgb(${239-t*40},${68-t*40},${68+t*20})`;
}

function roundRect(ctx,x,y,w,h,r) {
  ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
}

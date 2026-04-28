/* ─── Alerts Page ────────────────────────────────────────── */
function renderAlerts(container) {
  container.innerHTML = `
    <div class="page-header">
      <div><h2>Alerts & Notifications</h2><p class="subtitle" id="alerts-subtitle">Loading...</p></div>
      <div class="header-actions">
        <div class="tab-bar" id="alert-filters"><button class="tab-btn active" data-f="All">All</button><button class="tab-btn" data-f="High">High</button><button class="tab-btn" data-f="Medium">Medium</button><button class="tab-btn" data-f="Low">Low</button></div>
        <button class="btn btn-secondary" id="btn-resolve-all"><i data-lucide="check-circle"></i> Resolve All</button>
      </div>
    </div>
    <div class="page-body">
      <div class="grid-3 mb-6" id="alert-counters"></div>
      <div class="card"><div class="card-header"><h3>Alert Log</h3></div><div id="alert-list"></div></div>
    </div>`;
  lucide.createIcons();

  let resolved = [];
  let allAlerts = [];
  let currentFilter = 'All';

  fetch('/api/alerts').then(r=>r.json()).then(data => {
    allAlerts = data;
    document.getElementById('alerts-subtitle').textContent = `${data.length} active alerts`;

    // Counters
    const counts = { High:0, Medium:0, Low:0 };
    data.forEach(a => { if(counts[a.severity]!==undefined) counts[a.severity]++; });
    document.getElementById('alert-counters').innerHTML = [
      ['High Severity',counts.High,'#fef2f2','#fee2e2','#991b1b'],
      ['Medium Severity',counts.Medium,'#fffbeb','#fef3c7','#92400e'],
      ['Low Severity',counts.Low,'#ecfdf5','#d1fae5','#065f46']
    ].map(([l,c,bg,border,color])=>`<div style="background:${bg};border:1px solid ${border};border-radius:14px;padding:20px;">
      <p style="font-size:13px;font-weight:500;color:${color};opacity:.8;">${l}</p>
      <p style="font-size:30px;font-weight:700;color:${color};margin-top:4px;">${c}</p></div>`).join('');

    renderAlertList();

    // Filter buttons
    document.querySelectorAll('#alert-filters .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#alert-filters .tab-btn').forEach(b=>b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.f;
        renderAlertList();
      });
    });

    // Resolve all
    document.getElementById('btn-resolve-all').addEventListener('click', () => {
      resolved = allAlerts.map(a=>a.id);
      renderAlertList();
    });
  });

  function renderAlertList() {
    const filtered = allAlerts.filter(a => currentFilter==='All' || a.severity===currentFilter);
    document.getElementById('alert-list').innerHTML = filtered.map(a => {
      const isResolved = resolved.includes(a.id);
      return `<div class="alert-item${isResolved?' resolved':''}">
        <div class="alert-icon ${a.color}"><i data-lucide="${a.icon}"></i></div>
        <div class="alert-body">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:4px;">
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="alert-title">${a.type}</span>
              <span class="badge ${a.severity==='High'?'badge-red':a.severity==='Medium'?'badge-amber':'badge-green'}">${a.severity}</span></div>
            <span style="font-size:11px;color:#94a3b8;display:flex;align-items:center;gap:4px;"><i data-lucide="clock" style="width:12px;height:12px;"></i>${a.time}</span></div>
          <p style="font-size:13px;color:#64748b;">${a.sector} · ${a.desc}</p></div>
        <div class="alert-actions">
          ${isResolved ?
            '<span style="font-size:12px;color:#10b981;display:flex;align-items:center;gap:4px;"><i data-lucide="check-circle" style="width:14px;height:14px;"></i>Resolved</span>' :
            `<button class="btn btn-sm btn-primary" onclick="resolveAlert(${a.id})">Resolve</button><button class="btn btn-sm btn-secondary">Inspect</button>`}
        </div></div>`;
    }).join('');
    lucide.createIcons();
  }

  // Make resolve accessible
  window.resolveAlert = (id) => { resolved.push(id); renderAlertList(); };
}

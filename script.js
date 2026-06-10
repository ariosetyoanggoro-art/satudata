// ═══════════════════════════════════════════════
// Satu Data Tulungagung — Executive Dashboard JS
// ═══════════════════════════════════════════════

// ── Category Config ──
const CATEGORIES = {
    'Kesehatan':['kesehatan','puskesmas','sakit','balita','stunting','gizi','imunisasi','penyakit','persalinan','kematian-ibu','bblr','odgj','screening','kb','kelahiran','pasangan-subur','tenaga-kesehatan','kepuasan-masyarakat'],
    'Pendidikan':['pendidikan','guru','siswa','paud','sekolah','lembaga-paud','kesetaraan'],
    'Pertanian':['pertanian','kebun','sawah','pangan','benih','produksi-tanaman','perkebunan','lahan-sawah','lumbung','perikanan','peternakan','keswan'],
    'Ekonomi & Perdagangan':['ekonomi','perdagangan','koperasi','umkm','pad','ekspor','impor','belanja','pendapatan','pembiayaan','penerimaan','pengeluaran','penanaman-modal','keuangan'],
    'Infrastruktur':['pupr','infrastruktur','perumahan','rumah-tangga','jalan','sanitasi','air-minum','permukiman','telekomunikasi','fiber-optik','kereta','transportasi','limbah','menara'],
    'Sosial & Kependudukan':['sosial','bencana','terlantar','gelandangan','pengemis','disabilitas','pmks','kependudukan','administrasi','mobilitas','perlindungan','kemiskinan','pengaduan','kebutuhan-dasar'],
    'Pemerintahan':['pegawai','pns','kearsipan','sekretariat','dprd','kontak-opd','kepegawaian','persandian','pengelola'],
    'Lainnya':[]
};

const CAT_COLORS = {
    'Kesehatan':             { bg:'rgba(239,68,68,0.7)',   border:'#ef4444' },
    'Pendidikan':            { bg:'rgba(59,130,246,0.7)',  border:'#3b82f6' },
    'Pertanian':             { bg:'rgba(16,185,129,0.7)',  border:'#10b981' },
    'Ekonomi & Perdagangan': { bg:'rgba(245,158,11,0.7)', border:'#f59e0b' },
    'Infrastruktur':         { bg:'rgba(139,92,246,0.7)',  border:'#8b5cf6' },
    'Sosial & Kependudukan': { bg:'rgba(236,72,153,0.7)', border:'#ec4899' },
    'Pemerintahan':          { bg:'rgba(6,182,212,0.7)',   border:'#06b6d4' },
    'Lainnya':               { bg:'rgba(100,116,139,0.7)',border:'#64748b' },
};

const CAT_ICONS = {
    'Kesehatan':'🏥','Pendidikan':'🎓','Pertanian':'🌾',
    'Ekonomi & Perdagangan':'💰','Infrastruktur':'🏗️',
    'Sosial & Kependudukan':'👥','Pemerintahan':'🏛️','Lainnya':'📁'
};

// ── Helpers ──
function animateValue(el, end, duration = 1200) {
    let start = 0, startTs = null;
    const step = ts => {
        if (!startTs) startTs = ts;
        const p = Math.min((ts - startTs) / duration, 1);
        const ease = 1 - Math.pow(1 - p, 4);
        el.textContent = Math.floor(ease * end);
        if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
}

function classify(dataset) {
    const name = (dataset.name + ' ' + dataset.title).toLowerCase();
    for (const [cat, kws] of Object.entries(CATEGORIES)) {
        if (cat === 'Lainnya') continue;
        for (const kw of kws) { if (name.includes(kw)) return cat; }
    }
    return 'Lainnya';
}

function fmtDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    return d.toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric' });
}

function fmtSize(bytes) {
    if (!bytes) return '—';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
}

function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ── State ──
let allData = [];
let categorized = {};
let activeFilter = 'all';
let barChart, doughnutChart;

// ── Init ──
document.addEventListener('DOMContentLoaded', () => {
    allData = typeof DATASETS !== 'undefined' ? DATASETS : [];
    
    // Classify
    categorized = {};
    Object.keys(CATEGORIES).forEach(c => categorized[c] = []);
    allData.forEach(d => {
        d._cat = classify(d);
        categorized[d._cat].push(d);
    });

    renderStats();
    renderBarChart();
    renderDoughnutChart();
    renderFormatChart();
    renderTimelineChart();
    renderOrgGrid();
    buildFilterPills();
    renderTable();
    setupSearch();
    setupExport();
    setupModal();
});

// ── Stats ──
function renderStats() {
    animateValue(document.getElementById('totalDatasets'), allData.length);
    
    const totalRes = allData.reduce((s, d) => s + (d.resources ? d.resources.length : d.num_resources || 0), 0);
    animateValue(document.getElementById('totalResources'), totalRes);
    
    const orgs = new Set(allData.map(d => d.org).filter(Boolean));
    animateValue(document.getElementById('totalOrgs'), orgs.size);
    
    // Last updated
    const dates = allData.map(d => d.metadata_modified).filter(Boolean).sort().reverse();
    document.getElementById('lastUpdated').textContent = dates[0] ? fmtDate(dates[0]) : '—';

    // Category counts
    document.getElementById('catKesehatan').textContent = categorized['Kesehatan'].length;
    document.getElementById('catPendidikan').textContent = categorized['Pendidikan'].length;
    document.getElementById('catPertanian').textContent = categorized['Pertanian'].length;
    document.getElementById('catEkonomi').textContent = categorized['Ekonomi & Perdagangan'].length;
    document.getElementById('catInfra').textContent = categorized['Infrastruktur'].length;
    document.getElementById('catSosial').textContent = categorized['Sosial & Kependudukan'].length;
}

// ── Bar Chart (clickable) ──
function renderBarChart() {
    const ctx = document.getElementById('categoryChart').getContext('2d');
    const labels = Object.keys(categorized);
    const values = labels.map(c => categorized[c].length);

    Chart.defaults.font.family = "'Inter', sans-serif";
    Chart.defaults.color = '#94a3b8';

    barChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: 'Jumlah Dataset',
                data: values,
                backgroundColor: labels.map(c => CAT_COLORS[c].bg),
                borderColor: labels.map(c => CAT_COLORS[c].border),
                borderWidth: 1, borderRadius: 8, barPercentage: 0.65,
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            animation: { duration: 1500, easing: 'easeOutQuart' },
            onClick: (e, elements) => {
                if (elements.length > 0) {
                    const cat = labels[elements[0].index];
                    setFilter(cat);
                    scrollToSection('datasets-section');
                }
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(15,23,42,0.95)', titleColor: '#fff', bodyColor: '#cbd5e1',
                    borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, padding: 12, displayColors: true,
                    callbacks: { label: c => ` ${c.raw} Dataset` }
                }
            },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, border: { display: false }, ticks: { stepSize: 5 } },
                x: { grid: { display: false }, border: { display: false }, ticks: { maxRotation: 45, minRotation: 30, font: { size: 10 } } }
            }
        }
    });
}

// ── Doughnut Chart ──
function renderDoughnutChart() {
    const ctx = document.getElementById('doughnutChart').getContext('2d');
    const labels = Object.keys(categorized);
    const values = labels.map(c => categorized[c].length);

    doughnutChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels,
            datasets: [{ data: values, backgroundColor: labels.map(c => CAT_COLORS[c].bg), borderColor: 'rgba(11,17,32,0.8)', borderWidth: 3, hoverOffset: 8 }]
        },
        options: {
            responsive: true, maintainAspectRatio: false, cutout: '62%',
            animation: { duration: 1500, easing: 'easeOutQuart' },
            plugins: {
                legend: { position: 'bottom', labels: { padding: 12, usePointStyle: true, pointStyleWidth: 10, font: { size: 10 } } },
                tooltip: {
                    backgroundColor: 'rgba(15,23,42,0.95)', titleColor: '#fff', bodyColor: '#cbd5e1',
                    borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, padding: 12,
                    callbacks: { label: c => { const pct = ((c.raw / allData.length) * 100).toFixed(1); return ` ${c.label}: ${c.raw} (${pct}%)`; } }
                }
            }
        }
    });
}

// ── Format Chart ──
function renderFormatChart() {
    const ctx = document.getElementById('formatChart').getContext('2d');
    const fmtCount = {};
    allData.forEach(d => {
        (d.resources || []).forEach(r => {
            const f = (r.format || 'Lainnya').toUpperCase();
            fmtCount[f] = (fmtCount[f] || 0) + 1;
        });
    });
    const sorted = Object.entries(fmtCount).sort((a,b) => b[1] - a[1]);
    const colors = ['#3b82f6','#10b981','#f59e0b','#8b5cf6','#ef4444','#06b6d4','#64748b'];

    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: sorted.map(s => s[0]),
            datasets: [{ data: sorted.map(s => s[1]), backgroundColor: colors.slice(0, sorted.length), borderColor: 'rgba(11,17,32,0.8)', borderWidth: 3 }]
        },
        options: {
            responsive: true, maintainAspectRatio: false, cutout: '55%',
            plugins: {
                legend: { position: 'bottom', labels: { padding: 10, usePointStyle: true, font: { size: 10 } } },
                tooltip: { backgroundColor: 'rgba(15,23,42,0.95)', titleColor: '#fff', bodyColor: '#cbd5e1', padding: 10 }
            }
        }
    });
}

// ── Timeline Chart ──
function renderTimelineChart() {
    const ctx = document.getElementById('timelineChart').getContext('2d');
    const yearCount = {};
    allData.forEach(d => {
        if (d.metadata_created) {
            const y = new Date(d.metadata_created).getFullYear();
            yearCount[y] = (yearCount[y] || 0) + 1;
        }
    });
    const years = Object.keys(yearCount).sort();
    const gradient = ctx.createLinearGradient(0, 0, 0, 250);
    gradient.addColorStop(0, 'rgba(59,130,246,0.4)');
    gradient.addColorStop(1, 'rgba(59,130,246,0.02)');

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: years,
            datasets: [{
                label: 'Dataset Baru',
                data: years.map(y => yearCount[y]),
                borderColor: '#3b82f6', borderWidth: 2.5,
                backgroundColor: gradient, fill: true,
                tension: 0.4, pointRadius: 5, pointBackgroundColor: '#3b82f6',
                pointBorderColor: '#0b1120', pointBorderWidth: 2, pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            animation: { duration: 1500 },
            plugins: { legend: { display: false }, tooltip: { backgroundColor: 'rgba(15,23,42,0.95)', titleColor: '#fff', bodyColor: '#cbd5e1', padding: 10, callbacks: { label: c => ` ${c.raw} dataset dibuat` } } },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, border: { display: false }, ticks: { stepSize: 10 } },
                x: { grid: { display: false }, border: { display: false } }
            }
        }
    });
}

// ── Organization Grid ──
function renderOrgGrid() {
    const orgCount = {};
    allData.forEach(d => { if (d.org) orgCount[d.org] = (orgCount[d.org] || 0) + 1; });
    const sorted = Object.entries(orgCount).sort((a,b) => b[1] - a[1]);
    
    document.getElementById('orgCount').textContent = sorted.length + ' Organisasi';
    const grid = document.getElementById('orgGrid');
    grid.innerHTML = '';

    sorted.forEach(([name, count]) => {
        const initials = name.split(' ').filter(w => w.length > 2).slice(0, 2).map(w => w[0]).join('').toUpperCase();
        const card = document.createElement('div');
        card.className = 'org-card';
        card.innerHTML = `
            <div class="org-avatar">${initials}</div>
            <div class="org-name">${name}</div>
            <div class="org-count">${count}</div>
        `;
        grid.appendChild(card);
    });
}

// ── Filter Pills ──
function buildFilterPills() {
    const container = document.getElementById('filterPills');
    container.innerHTML = '<button class="pill active" data-filter="all">Semua</button>';
    Object.keys(CATEGORIES).forEach(cat => {
        if (cat === 'Lainnya' && categorized[cat].length === 0) return;
        const btn = document.createElement('button');
        btn.className = 'pill';
        btn.dataset.filter = cat;
        btn.textContent = cat;
        btn.addEventListener('click', () => setFilter(cat));
        container.appendChild(btn);
    });
    container.querySelector('[data-filter="all"]').addEventListener('click', () => setFilter('all'));
}

function setFilter(cat) {
    activeFilter = cat;
    document.querySelectorAll('.pill').forEach(p => p.classList.toggle('active', p.dataset.filter === cat));
    renderTable();
}

// ── Table ──
function renderTable() {
    const searchText = document.getElementById('searchInput').value.trim().toLowerCase();
    let filtered = activeFilter === 'all' ? [...allData] : allData.filter(d => d._cat === activeFilter);
    if (searchText) {
        filtered = filtered.filter(d => (d.title || d.name).toLowerCase().includes(searchText) || (d.org || '').toLowerCase().includes(searchText));
    }

    document.getElementById('filteredCount').textContent = `Menampilkan ${filtered.length} dari ${allData.length} dataset`;

    const tbody = document.getElementById('datasetTableBody');
    tbody.innerHTML = '';

    filtered.forEach((d, i) => {
        const cat = d._cat;
        const color = CAT_COLORS[cat];
        const icon = CAT_ICONS[cat];
        const formats = (d.resources || []).map(r => r.format || '').filter(Boolean);
        const uniqueFormats = [...new Set(formats.map(f => f.toUpperCase()))];

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="table-no">${i + 1}</td>
            <td class="table-name"><a href="https://opendata.tulungagung.go.id/dataset/${d.name}" target="_blank" rel="noopener">${d.title || d.name}</a></td>
            <td class="table-org">${d.org || '—'}</td>
            <td><span class="category-badge" style="background:${color.bg};border-color:${color.border}">${icon} ${cat}</span></td>
            <td class="format-badges">${uniqueFormats.map(f => `<span class="format-badge format-${f.toLowerCase() === 'csv' ? 'csv' : f.toLowerCase() === 'xlsx' ? 'xlsx' : f.toLowerCase() === 'json' ? 'json' : 'other'}">${f}</span>`).join('')}</td>
            <td class="table-date">${fmtDate(d.metadata_modified)}</td>
            <td><button class="btn-detail" data-idx="${allData.indexOf(d)}">Detail</button></td>
        `;
        tbody.appendChild(tr);
    });
}

// ── Search ──
function setupSearch() {
    let debounce;
    document.getElementById('searchInput').addEventListener('input', () => {
        clearTimeout(debounce);
        debounce = setTimeout(renderTable, 200);
    });
}

// ── Export CSV ──
function setupExport() {
    document.getElementById('btnExport').addEventListener('click', () => {
        const headers = ['No','Nama','Organisasi','Kategori','Format','Jumlah Resource','Dibuat','Diperbarui'];
        const rows = allData.map((d, i) => {
            const formats = [...new Set((d.resources || []).map(r => (r.format || '').toUpperCase()))].join('; ');
            return [i+1, `"${d.title || d.name}"`, `"${d.org || ''}"`, d._cat, formats, d.num_resources || 0, d.metadata_created ? d.metadata_created.split('T')[0] : '', d.metadata_modified ? d.metadata_modified.split('T')[0] : ''];
        });
        const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'satu_data_tulungagung_' + new Date().toISOString().split('T')[0] + '.csv';
        link.click();
    });
}

// ── Detail Modal ──
function setupModal() {
    const overlay = document.getElementById('modalOverlay');
    const body = document.getElementById('modalBody');

    document.getElementById('modalClose').addEventListener('click', () => overlay.classList.remove('open'));
    overlay.addEventListener('click', e => { if (e.target === overlay) overlay.classList.remove('open'); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') overlay.classList.remove('open'); });

    document.getElementById('datasetTableBody').addEventListener('click', e => {
        const btn = e.target.closest('.btn-detail');
        if (!btn) return;
        const d = allData[parseInt(btn.dataset.idx)];
        if (!d) return;

        const cat = d._cat;
        const color = CAT_COLORS[cat];

        body.innerHTML = `
            <h2 class="modal-title">${d.title || d.name}</h2>
            <div class="modal-org">🏢 ${d.org || 'Tidak diketahui'}</div>
            ${d.notes ? `<p class="modal-desc">${d.notes}</p>` : '<p class="modal-desc" style="color:var(--text-muted);font-style:italic;">Tidak ada deskripsi.</p>'}
            
            <div class="modal-meta">
                <div class="meta-item"><div class="meta-label">Kategori</div><div class="meta-value"><span class="category-badge" style="background:${color.bg};border-color:${color.border}">${CAT_ICONS[cat]} ${cat}</span></div></div>
                <div class="meta-item"><div class="meta-label">Jumlah Resource</div><div class="meta-value">${d.num_resources || (d.resources || []).length} file</div></div>
                <div class="meta-item"><div class="meta-label">Dibuat</div><div class="meta-value">${fmtDate(d.metadata_created)}</div></div>
                <div class="meta-item"><div class="meta-label">Terakhir Diperbarui</div><div class="meta-value">${fmtDate(d.metadata_modified)}</div></div>
                ${d.author ? `<div class="meta-item"><div class="meta-label">Author</div><div class="meta-value">${d.author}</div></div>` : ''}
                ${d.maintainer ? `<div class="meta-item"><div class="meta-label">Maintainer</div><div class="meta-value">${d.maintainer}</div></div>` : ''}
            </div>

            <h3 class="modal-resources-title">📎 Resources (${(d.resources || []).length} file)</h3>
            ${(d.resources || []).map(r => `
                <div class="resource-item">
                    <span class="format-badge format-${(r.format||'').toLowerCase() === 'csv' ? 'csv' : (r.format||'').toLowerCase() === 'xlsx' ? 'xlsx' : 'other'}" style="font-size:0.75rem;padding:0.25rem 0.5rem;">${(r.format || '?').toUpperCase()}</span>
                    <div class="resource-info">
                        <div class="resource-name">${r.name || 'Unnamed'}</div>
                        ${r.description ? `<div class="resource-desc">${r.description}</div>` : ''}
                    </div>
                    <div class="resource-size">${fmtSize(r.size)}</div>
                    <a href="${r.url}" target="_blank" rel="noopener" class="btn-download">⬇ Download</a>
                </div>
            `).join('')}

            ${d.tags && d.tags.length > 0 ? `<div class="modal-tags">${d.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>` : ''}
        `;
        overlay.classList.add('open');
    });
}

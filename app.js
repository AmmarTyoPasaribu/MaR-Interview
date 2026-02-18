// =============================================
// MaR Interview — SPA Application
// =============================================

const app = document.getElementById('app');
const navActions = document.getElementById('nav-actions');

// ── Router ──
function navigate(hash) { window.location.hash = hash; }
function getRoute() { return (window.location.hash || '#/').replace('#', ''); }

function matchRoute(pattern, path) {
    const pp = pattern.split('/'), pa = path.split('/');
    if (pp.length !== pa.length) return null;
    const params = {};
    for (let i = 0; i < pp.length; i++) {
        if (pp[i].startsWith(':')) params[pp[i].slice(1)] = pa[i];
        else if (pp[i] !== pa[i]) return null;
    }
    return params;
}

async function router() {
    const path = getRoute();
    let p;
    if (path === '/' || path === '') await pageHome();
    else if (path === '/templates/new') pageCreateTemplate();
    else if ((p = matchRoute('/templates/:id/leaderboard', path))) await pageLeaderboard(p.id);
    else if ((p = matchRoute('/templates/:id', path))) await pageTemplateDetail(p.id);
    else if ((p = matchRoute('/sessions/:id', path))) await pageSession(p.id);
    else app.innerHTML = `<div class="text-center py-24"><div class="text-5xl mb-4">🔍</div><h2 class="text-2xl font-extrabold mb-2">404</h2><p class="text-gray-400 mb-6">Halaman tidak ditemukan</p><button class="btn btn-primary" onclick="navigate('#/')">← Dashboard</button></div>`;
}

window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', router);

// ── Helpers ──
function showLoading() {
    app.innerHTML = `<div class="flex flex-col items-center py-24 animate-fade-in"><div class="w-7 h-7 border-[2.5px] border-gray-200 border-t-amber-500 rounded-full animate-spin"></div><p class="mt-3 text-xs text-gray-400 tracking-wide">Memuat...</p></div>`;
}
function fmtDate(d) { return d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'; }
function esc(s) { return s ? s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;') : ''; }

// ── Shared: Start Interview Modal ──
// Can be called from template detail or leaderboard
function openStartInterviewModal(templateId, templateTitle, afterNavigate) {
    const container = document.getElementById('detail-modal');
    container.innerHTML = `
        <div class="modal-overlay" id="modal-bg">
            <div class="card modal-box animate-fade-in">
                <div class="card-header">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-lg shadow-md shadow-amber-500/20">▶</div>
                        <div>
                            <h2 class="font-bold">Mulai Interview</h2>
                            <p class="text-xs text-gray-400">${esc(templateTitle)}</p>
                        </div>
                    </div>
                </div>
                <div class="card-body">
                    <div class="form-group">
                        <label class="form-label">Nama Interviewer</label>
                        <input type="text" class="form-input" id="m-iw" placeholder="Nama Anda..." autofocus>
                    </div>
                    <div class="form-group !mb-0">
                        <label class="form-label">Nama Kandidat</label>
                        <input type="text" class="form-input" id="m-cd" placeholder="Nama kandidat...">
                    </div>
                </div>
                <div class="px-6 pb-5 flex gap-2 justify-end">
                    <button class="btn btn-ghost" id="m-cancel">Batal</button>
                    <button class="btn btn-primary" id="m-go">▶ Mulai</button>
                </div>
            </div>
        </div>`;

    const close = () => { container.innerHTML = ''; };
    document.getElementById('m-cancel').onclick = close;
    document.getElementById('modal-bg').onclick = e => { if (e.target.id === 'modal-bg') close(); };

    document.getElementById('m-go').onclick = async () => {
        const iw = document.getElementById('m-iw').value.trim();
        const cd = document.getElementById('m-cd').value.trim();
        if (!iw || !cd) return;
        const b = document.getElementById('m-go');
        b.disabled = true; b.textContent = '⏳';
        try {
            const r = await fetch('/api/sessions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ template_id: templateId, candidate_name: cd, interviewer_name: iw })
            });
            const d = await r.json();
            if (!r.ok) throw Error(d.error);
            close();
            navigate(`#/sessions/${d.id}`);
        } catch (e) { alert(e.message); b.disabled = false; b.textContent = '▶ Mulai'; }
    };
}

// ══════════════════════════════════════════
// PAGE 1 — Dashboard
// ══════════════════════════════════════════
async function pageHome() {
    navActions.innerHTML = `<button class="btn btn-primary btn-sm" onclick="navigate('#/templates/new')">+ Buat Template</button>`;
    showLoading();
    try {
        const res = await fetch('/api/templates');
        const { templates = [] } = await res.json();

        if (!templates.length) {
            app.innerHTML = `
                <div class="animate-fade-in">
                    <div class="mb-10">
                        <h1 class="text-3xl font-extrabold tracking-tight mb-2">Dashboard</h1>
                        <p class="text-gray-400 text-sm">Kelola template interview dan mulai penilaian kandidat</p>
                    </div>
                    <div class="card card-body text-center py-20 max-w-md">
                        <div class="text-5xl mb-5">📋</div>
                        <h3 class="text-lg font-bold text-gray-700 mb-2">Belum ada template</h3>
                        <p class="text-sm text-gray-400 mb-6">Buat template interview pertama Anda untuk mulai menilai kandidat</p>
                        <button class="btn btn-primary mx-auto" onclick="navigate('#/templates/new')">+ Buat Template Pertama</button>
                    </div>
                </div>`;
            return;
        }

        const cards = templates.map(t => `
            <div class="card card-body card-link group animate-fade-in" onclick="navigate('#/templates/${t.id}')">
                <h3 class="font-bold text-gray-900 mb-1 group-hover:text-amber-600 transition-colors leading-snug">${esc(t.title)}</h3>
                <p class="text-sm text-gray-400 line-clamp-2 mb-4">${esc(t.description) || '<span class="italic">Tidak ada deskripsi</span>'}</p>
                <div class="flex justify-between items-center text-xs text-gray-400 pt-3 border-t border-gray-100">
                    <span>📅 ${fmtDate(t.created_at)}</span>
                    <span class="text-amber-600 font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">Detail <span>→</span></span>
                </div>
            </div>`).join('');

        app.innerHTML = `
            <div class="animate-fade-in">
                <div class="flex justify-between items-end flex-wrap gap-4 mb-8">
                    <div>
                        <h1 class="text-3xl font-extrabold tracking-tight mb-1">Dashboard</h1>
                        <p class="text-gray-400 text-sm">${templates.length} template tersedia</p>
                    </div>
                    <button class="btn btn-primary hidden sm:inline-flex" onclick="navigate('#/templates/new')">+ Buat Template Baru</button>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">${cards}</div>
            </div>`;
    } catch (e) {
        app.innerHTML = `<div class="alert alert-error animate-fade-in">⚠️ Gagal memuat: ${e.message}</div>`;
    }
}

// ══════════════════════════════════════════
// PAGE 2 — Create Template
// ══════════════════════════════════════════
function pageCreateTemplate() {
    navActions.innerHTML = `<button class="btn btn-ghost btn-sm" onclick="navigate('#/')">← Dashboard</button>`;
    let scale = 100, questions = [{ text: '' }];

    function stepScale() {
        const card = (val, label, desc) => `
            <div class="card card-body scale-card py-8 ${scale === val ? 'selected' : ''}" data-scale="${val}">
                <div class="text-4xl font-extrabold ${scale === val ? 'text-amber-600' : 'text-gray-800'} mb-2">0–${val}</div>
                <div class="font-semibold text-sm mb-1">${label}</div>
                <div class="text-xs text-gray-400">${desc}</div>
                ${scale === val ? '<div class="badge badge-amber mt-3 mx-auto">✓ Dipilih</div>' : ''}
            </div>`;

        app.innerHTML = `
            <div class="max-w-lg mx-auto pt-6 animate-fade-in">
                <div class="text-center mb-10">
                    <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-100 text-2xl mb-4">⚖️</div>
                    <h1 class="text-2xl font-extrabold mb-2">Pilih Skala Penilaian</h1>
                    <p class="text-gray-400 text-sm">Skala ini dipakai untuk semua pertanyaan</p>
                </div>
                <div class="grid grid-cols-2 gap-4 mb-8">
                    ${card(5, 'Skala Singkat', 'Penilaian cepat & sederhana')}
                    ${card(100, 'Skala Detail', 'Penilaian lebih granular')}
                </div>
                <div class="flex gap-3">
                    <button class="btn btn-ghost" onclick="navigate('#/')">Batal</button>
                    <button class="btn btn-primary flex-1" id="btn-next">Lanjut →</button>
                </div>
            </div>`;

        document.querySelectorAll('.scale-card').forEach(el => {
            el.onclick = () => { scale = parseInt(el.dataset.scale); stepScale(); };
        });
        document.getElementById('btn-next').onclick = stepForm;
    }

    function stepForm() {
        const qList = questions.map((q, i) => `
            <div class="card animate-fade-in">
                <div class="flex items-center gap-3 px-4 py-3">
                    <span class="q-num amber">${i + 1}</span>
                    <input type="text" class="form-input flex-1 q-input" data-i="${i}" value="${esc(q.text)}" placeholder="Tulis pertanyaan interview...">
                    ${questions.length > 1 ? `<button class="btn btn-ghost btn-sm q-del text-red-400 hover:text-red-600 hover:bg-red-50 !px-2" data-i="${i}">✕</button>` : ''}
                </div>
            </div>`).join('');

        app.innerHTML = `
            <div class="max-w-3xl mx-auto animate-fade-in">
                <div class="mb-6">
                    <button class="btn btn-ghost btn-sm mb-3" id="btn-back">← Ubah Skala</button>
                    <div class="flex items-center gap-3 flex-wrap">
                        <h1 class="text-2xl font-extrabold">Buat Template</h1>
                        <span class="badge badge-amber text-sm">Skala 0–${scale}</span>
                    </div>
                </div>

                <div class="card card-body mb-5">
                    <div class="form-group">
                        <label class="form-label">Judul Template <span class="text-red-400">*</span></label>
                        <input type="text" class="form-input" id="f-title" placeholder="Contoh: Interview Frontend Developer" autofocus>
                    </div>
                    <div class="form-group !mb-0">
                        <label class="form-label">Deskripsi <span class="text-gray-400 font-normal">(opsional)</span></label>
                        <textarea class="form-textarea" id="f-desc" placeholder="Keterangan singkat tentang template ini..." rows="2"></textarea>
                    </div>
                </div>

                <div class="mb-5">
                    <div class="flex items-center justify-between mb-3">
                        <h2 class="text-sm font-bold text-gray-500 uppercase tracking-wider">Pertanyaan</h2>
                        <span class="text-xs text-gray-400">${questions.length} soal</span>
                    </div>
                    <div class="space-y-2.5">${qList}</div>
                    <button class="btn btn-secondary btn-full mt-3 !border-dashed !border-gray-300" id="btn-add">+ Tambah Pertanyaan</button>
                </div>

                <div id="f-err" class="mb-4"></div>
                <div class="flex gap-3">
                    <button class="btn btn-ghost" onclick="navigate('#/')">Batal</button>
                    <button class="btn btn-primary flex-1" id="btn-save">💾 Simpan Template</button>
                </div>
            </div>`;

        document.getElementById('btn-back').onclick = stepScale;
        document.getElementById('btn-add').onclick = () => { questions.push({ text: '' }); stepForm(); };
        document.querySelectorAll('.q-input').forEach(el => { el.oninput = e => { questions[e.target.dataset.i].text = e.target.value; }; });
        document.querySelectorAll('.q-del').forEach(el => { el.onclick = e => { questions.splice(parseInt(e.target.dataset.i), 1); stepForm(); }; });

        document.getElementById('btn-save').onclick = async () => {
            const title = document.getElementById('f-title').value.trim();
            const desc = document.getElementById('f-desc').value.trim();
            const err = document.getElementById('f-err');

            if (!title) { err.innerHTML = '<div class="alert alert-error">⚠️ Judul wajib diisi</div>'; return; }
            if (questions.some(q => !q.text.trim())) { err.innerHTML = '<div class="alert alert-error">⚠️ Semua pertanyaan wajib diisi</div>'; return; }

            const btn = document.getElementById('btn-save');
            btn.disabled = true; btn.textContent = '⏳ Menyimpan...';
            try {
                const r = await fetch('/api/templates', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, description: desc, scale, questions: questions.map(q => ({ question_text: q.text })) }) });
                if (!r.ok) throw new Error('Gagal membuat template');
                navigate('#/');
            } catch (e) {
                err.innerHTML = `<div class="alert alert-error">⚠️ ${e.message}</div>`;
                btn.disabled = false; btn.textContent = '💾 Simpan Template';
            }
        };
    }

    stepScale();
}

// ══════════════════════════════════════════
// PAGE 3 — Template Detail
// ══════════════════════════════════════════
async function pageTemplateDetail(id) {
    navActions.innerHTML = `<button class="btn btn-ghost btn-sm" onclick="navigate('#/')">← Dashboard</button>`;
    showLoading();
    try {
        const res = await fetch(`/api/template-detail?id=${id}`);
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        const t = data.template, qs = data.questions || [];

        const qRows = qs.map((q, i) => `
            <div class="flex items-start gap-4 px-5 py-3.5 ${i < qs.length - 1 ? 'border-b border-gray-100' : ''}">
                <span class="q-num mt-0.5">${i + 1}</span>
                <span class="text-sm text-gray-600 leading-relaxed">${esc(q.question_text)}</span>
            </div>`).join('');

        app.innerHTML = `
            <div class="animate-fade-in">
                <button class="btn btn-ghost btn-sm mb-5" onclick="navigate('#/')">← Dashboard</button>
                <div class="flex justify-between items-start flex-wrap gap-4 mb-6">
                    <div class="flex-1 min-w-0">
                        <h1 class="text-2xl font-extrabold tracking-tight mb-1.5">${esc(t.title)}</h1>
                        <p class="text-sm text-gray-400 mb-3">${esc(t.description) || 'Tidak ada deskripsi'}</p>
                        <div class="flex gap-2 flex-wrap">
                            <span class="badge badge-amber">${qs.length} Pertanyaan</span>
                            <span class="badge badge-blue">Skala 0–${t.scale}</span>
                        </div>
                    </div>
                    <div class="flex gap-2 flex-wrap flex-shrink-0">
                        <button class="btn btn-danger btn-sm" id="btn-del">🗑 Hapus</button>
                        <button class="btn btn-secondary btn-sm" onclick="navigate('#/templates/${t.id}/leaderboard')">🏆 Leaderboard</button>
                        <button class="btn btn-primary btn-sm" id="btn-start">▶ Mulai Interview</button>
                    </div>
                </div>

                <div class="card overflow-hidden">
                    <div class="card-header"><h2 class="text-sm font-bold text-gray-500 uppercase tracking-wider">Daftar Pertanyaan</h2></div>
                    ${qRows}
                </div>
            </div>`;

        // Delete
        document.getElementById('btn-del').onclick = async () => {
            if (!confirm(`Hapus template "${t.title}" beserta semua data?\nAksi ini tidak bisa dibatalkan.`)) return;
            const b = document.getElementById('btn-del'); b.disabled = true; b.textContent = '⏳';
            try { const r = await fetch(`/api/template-delete?id=${t.id}`, { method: 'DELETE' }); if (!r.ok) throw Error(); navigate('#/'); } catch { alert('Gagal menghapus'); b.disabled = false; b.textContent = '🗑 Hapus'; }
        };

        // Start interview — use shared modal
        document.getElementById('btn-start').onclick = () => {
            openStartInterviewModal(t.id, t.title);
        };
    } catch (e) {
        app.innerHTML = `<div class="alert alert-error animate-fade-in">⚠️ ${e.message}</div>`;
    }
}

// ══════════════════════════════════════════
// PAGE 4 — Session (Scoring)
// ══════════════════════════════════════════
async function pageSession(id) {
    navActions.innerHTML = '';
    showLoading();
    try {
        const res = await fetch(`/api/session-detail?id=${id}`);
        const data = await res.json();
        if (data.error) throw new Error(data.error);

        const sess = data.session, qs = data.questions || [];
        const scale = sess.templates?.scale || 100;
        let idx = 0;
        const ans = {};
        qs.forEach(q => { ans[q.id] = { score: 0, notes: '' }; });

        function render() {
            const q = qs[idx], last = idx === qs.length - 1;
            const pct = ((idx + 1) / qs.length) * 100;
            const total = Object.values(ans).reduce((s, a) => s + a.score, 0);
            const max = qs.length * scale;

            app.innerHTML = `
                <div class="max-w-2xl mx-auto pb-28 animate-fade-in">
                    <div class="text-center mb-6">
                        <p class="text-xs text-gray-400 mb-1">Interviewer: <strong class="text-gray-500">${esc(sess.interviewer_name)}</strong></p>
                        <h1 class="text-2xl font-extrabold mb-2">${esc(sess.candidate_name)}</h1>
                        <div class="flex gap-2 justify-center flex-wrap">
                            <span class="badge badge-blue">${esc(sess.templates?.title || '')}</span>
                            <span class="badge badge-amber">0–${scale}</span>
                        </div>
                    </div>

                    <div class="mb-7">
                        <div class="flex justify-between text-xs mb-1.5">
                            <span class="text-gray-400">Soal <strong class="text-gray-600">${idx + 1}</strong> / ${qs.length}</span>
                            <span class="font-bold text-amber-600">${total} <span class="text-gray-400 font-normal">/ ${max}</span></span>
                        </div>
                        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
                    </div>

                    <div class="card card-body animate-slide-in">
                        <div class="flex items-start gap-3 mb-5">
                            <span class="q-num amber mt-0.5">${idx + 1}</span>
                            <h2 class="text-lg font-bold leading-relaxed">${esc(q.question_text)}</h2>
                        </div>

                        <div class="mb-5 bg-gray-50 rounded-xl p-4">
                            <div class="flex justify-between items-center mb-3">
                                <span class="text-sm font-semibold text-gray-600">Nilai</span>
                                <div class="text-right">
                                    <span class="text-2xl font-extrabold text-amber-600" id="sv">${ans[q.id].score}</span>
                                    <span class="text-sm text-gray-400 font-normal"> / ${scale}</span>
                                </div>
                            </div>
                            <input type="range" min="0" max="${scale}" step="${scale === 5 ? 1 : 5}" value="${ans[q.id].score}" id="slider" class="w-full">
                            <div class="flex justify-between text-[11px] text-gray-400 mt-1"><span>Kurang</span><span>Sempurna</span></div>
                        </div>

                        <div class="form-group !mb-0">
                            <label class="form-label">Catatan <span class="font-normal text-gray-400">(opsional)</span></label>
                            <textarea class="form-textarea" id="notes" placeholder="Tulis catatan..." rows="2">${esc(ans[q.id].notes)}</textarea>
                        </div>
                    </div>
                </div>

                <div class="bottom-bar">
                    <div class="bottom-bar-inner">
                        <button class="btn btn-secondary" id="b-prev" ${idx === 0 ? 'disabled' : ''}>←</button>
                        ${last
                            ? '<button class="btn btn-primary flex-1" id="b-done">✅ Simpan Hasil</button>'
                            : '<button class="btn btn-primary flex-1" id="b-next">Berikutnya →</button>'}
                    </div>
                </div>`;

            document.getElementById('slider').oninput = e => { ans[q.id].score = +e.target.value; document.getElementById('sv').textContent = e.target.value; };
            document.getElementById('notes').oninput = e => { ans[q.id].notes = e.target.value; };
            document.getElementById('b-prev')?.addEventListener('click', () => { if (idx > 0) { idx--; render(); } });
            document.getElementById('b-next')?.addEventListener('click', () => { idx++; render(); });

            document.getElementById('b-done')?.addEventListener('click', async () => {
                if (!confirm('Selesai menilai kandidat ini?')) return;
                const btn = document.getElementById('b-done'); btn.disabled = true; btn.textContent = '⏳ Menyimpan...';
                const totalScore = Object.values(ans).reduce((s, a) => s + a.score, 0);
                const payload = Object.entries(ans).map(([qid, a]) => ({ question_id: qid, score: a.score, notes: a.notes }));
                try {
                    const r = await fetch('/api/session-scores', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, scores: payload, total_score: totalScore }) });
                    if (!r.ok) throw Error('Gagal menyimpan');
                    navigate(`#/templates/${sess.template_id}/leaderboard`);
                } catch (e) { alert(e.message); btn.disabled = false; btn.textContent = '✅ Simpan Hasil'; }
            });
        }
        render();
    } catch (e) {
        app.innerHTML = `<div class="alert alert-error animate-fade-in">⚠️ ${e.message}</div>`;
    }
}

// ══════════════════════════════════════════
// PAGE 5 — Leaderboard
// ══════════════════════════════════════════
async function pageLeaderboard(tid) {
    navActions.innerHTML = `<button class="btn btn-ghost btn-sm" onclick="navigate('#/templates/${tid}')">← Template</button>`;
    showLoading();
    try {
        const res = await fetch(`/api/leaderboard?id=${tid}&_t=${Date.now()}`);
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        const { template_title, scale, sessions, questions } = data;
        const maxScore = questions.length * scale;

        const medal = i => ['🥇','🥈','🥉'][i] || `<span class="text-gray-400 text-xs font-bold">${i+1}</span>`;
        const scoreClass = (s, m) => { const p = m > 0 ? (s/m)*100 : 0; if (p >= 80) return 'bg-emerald-100 text-emerald-700'; if (p >= 60) return 'bg-blue-100 text-blue-700'; if (p >= 40) return 'bg-amber-100 text-amber-700'; return 'bg-red-100 text-red-700'; };

        const qHeads = questions.map((_, i) => `<th class="px-2 py-3 text-center text-[11px] font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">S${i+1}</th>`).join('');

        let rows = '';
        if (!sessions.length) {
            rows = `<tr><td colspan="${5 + questions.length}" class="text-center py-16"><div class="text-4xl mb-3">📊</div><p class="text-sm font-medium text-gray-400">Belum ada data interview</p><p class="text-xs text-gray-300 mt-1">Mulai interview untuk melihat leaderboard</p></td></tr>`;
        } else {
            rows = sessions.map((s, i) => {
                const pct = maxScore > 0 ? Math.round((s.total_score / maxScore) * 100) : 0;
                const cls = scoreClass(s.total_score, maxScore);
                const cells = questions.map(q => {
                    const sc = (s.session_scores || []).find(x => x.question_id === q.id);
                    return `<td class="px-2 py-3 text-center text-sm font-medium ${sc ? 'text-gray-700' : 'text-gray-300'}">${sc ? sc.score : '–'}</td>`;
                }).join('');

                return `
                    <tr class="border-b border-gray-100 hover:bg-amber-50/40 transition-colors">
                        <td class="px-3 py-3 text-center text-lg w-10">${medal(i)}</td>
                        <td class="px-3 py-3">
                            <div class="font-semibold text-gray-900 text-sm">${esc(s.candidate_name)}</div>
                            <div class="text-[11px] text-gray-400 mt-0.5">oleh ${esc(s.interviewer_name)} · ${fmtDate(s.interviewed_at)}</div>
                        </td>
                        <td class="px-3 py-3 text-center">
                            <div class="inline-flex flex-col items-center ${cls} rounded-xl px-3 py-1.5">
                                <span class="text-sm font-extrabold leading-none">${s.total_score}</span>
                                <span class="text-[10px] font-semibold opacity-60 mt-0.5">${pct}%</span>
                            </div>
                        </td>
                        ${cells}
                        <td class="px-3 py-3 text-center">
                            <div class="flex gap-1 justify-center">
                                <button class="lb-action-btn btn-detail" data-sid="${s.id}" title="Detail">👁</button>
                                <button class="lb-action-btn danger btn-delete" data-sid="${s.id}" title="Hapus">🗑</button>
                            </div>
                        </td>
                    </tr>`;
            }).join('');
        }

        const legend = questions.map((q, i) => `
            <div class="flex items-start gap-2.5">
                <span class="inline-flex items-center justify-center w-6 h-6 min-w-[24px] rounded-md bg-amber-100 text-amber-700 font-bold text-[11px]">${i+1}</span>
                <span class="text-sm text-gray-500 leading-relaxed">${esc(q.question_text)}</span>
            </div>`).join('');

        app.innerHTML = `
            <div class="animate-fade-in">
                <button class="btn btn-ghost btn-sm mb-5" onclick="navigate('#/templates/${tid}')">← Kembali</button>

                <div class="flex justify-between items-end flex-wrap gap-3 mb-5">
                    <div>
                        <h1 class="text-2xl font-extrabold tracking-tight mb-2">🏆 ${esc(template_title)}</h1>
                        <div class="flex gap-2 flex-wrap">
                            <span class="badge badge-blue">Skala 0–${scale}</span>
                            <span class="badge badge-amber">Max ${maxScore}</span>
                            <span class="badge badge-green">${sessions.length} kandidat</span>
                        </div>
                    </div>
                    <button class="btn btn-primary btn-sm" id="btn-lb-interview">▶ Interview Baru</button>
                </div>

                <div class="card overflow-hidden mb-5">
                    <div class="overflow-x-auto">
                        <table class="w-full">
                            <thead><tr class="bg-gray-50 border-b-2 border-gray-200">
                                <th class="px-3 py-3 text-center text-[11px] font-semibold text-gray-400 w-10">#</th>
                                <th class="px-3 py-3 text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wide">Kandidat</th>
                                <th class="px-3 py-3 text-center text-[11px] font-semibold text-gray-400 uppercase tracking-wide">Total</th>
                                ${qHeads}
                                <th class="px-3 py-3 text-center text-[11px] font-semibold text-gray-400 uppercase tracking-wide">Aksi</th>
                            </tr></thead>
                            <tbody>${rows}</tbody>
                        </table>
                    </div>
                </div>

                <div class="card card-body">
                    <h3 class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Keterangan Soal</h3>
                    <div class="space-y-2.5">${legend}</div>
                </div>
            </div>`;

        // ▶ Interview Baru — opens modal directly on leaderboard, no redirect
        document.getElementById('btn-lb-interview').onclick = () => {
            openStartInterviewModal(tid, template_title);
        };

        // Detail
        document.querySelectorAll('.btn-detail').forEach(b => {
            b.onclick = () => { const s = sessions.find(x => x.id === b.dataset.sid); if (s) showDetail(s, questions, scale, maxScore); };
        });
        // Delete
        document.querySelectorAll('.btn-delete').forEach(b => {
            b.onclick = async () => {
                const s = sessions.find(x => x.id === b.dataset.sid);
                if (!confirm(`Hapus data "${s?.candidate_name}"?`)) return;
                b.disabled = true; b.textContent = '⏳';
                try { const r = await fetch(`/api/session-delete?id=${b.dataset.sid}`, { method: 'DELETE' }); if (!r.ok) throw Error(); await pageLeaderboard(tid); }
                catch { alert('Gagal menghapus'); b.disabled = false; b.textContent = '🗑'; }
            };
        });
    } catch (e) {
        app.innerHTML = `<div class="alert alert-error animate-fade-in">⚠️ ${e.message}</div>`;
    }
}

// ══════════════════════════════════════════
// Detail Modal
// ══════════════════════════════════════════
function showDetail(s, questions, scale, maxScore) {
    const pct = maxScore > 0 ? Math.round((s.total_score / maxScore) * 100) : 0;
    const barColor = p => p >= 80 ? 'bg-emerald-500' : p >= 60 ? 'bg-blue-500' : p >= 40 ? 'bg-amber-500' : 'bg-red-400';

    const rows = questions.map((q, i) => {
        const sc = (s.session_scores || []).find(x => x.question_id === q.id);
        const val = sc ? sc.score : 0, notes = sc?.notes || '';
        const p = scale > 0 ? Math.round((val / scale) * 100) : 0;

        return `
            <div class="${i < questions.length - 1 ? 'border-b border-gray-100' : ''} py-3.5">
                <div class="flex items-start justify-between gap-2 mb-1.5">
                    <div class="flex items-start gap-2">
                        <span class="inline-flex items-center justify-center w-5 h-5 min-w-[20px] rounded bg-amber-100 text-amber-700 font-bold text-[10px] mt-0.5">${i+1}</span>
                        <span class="text-sm text-gray-600 leading-relaxed">${esc(q.question_text)}</span>
                    </div>
                    <span class="text-sm font-bold text-gray-800 whitespace-nowrap ml-2">${val}<span class="text-gray-400 font-normal">/${scale}</span></span>
                </div>
                <div class="ml-7">
                    <div class="w-full h-1 bg-gray-100 rounded-full overflow-hidden">
                        <div class="${barColor(p)} h-full rounded-full" style="width:${p}%"></div>
                    </div>
                    ${notes ? `<div class="mt-2 text-xs text-gray-400 bg-gray-50 rounded-lg px-3 py-2 italic">💬 ${esc(notes)}</div>` : ''}
                </div>
            </div>`;
    }).join('');

    const el = document.getElementById('detail-modal');
    el.innerHTML = `
        <div class="modal-overlay" id="dm-bg">
            <div class="card modal-box animate-fade-in" style="width:520px; max-height:85vh; display:flex; flex-direction:column">
                <div class="card-header">
                    <div class="flex items-center justify-between">
                        <div>
                            <h2 class="font-bold text-base">${esc(s.candidate_name)}</h2>
                            <p class="text-xs text-gray-400 mt-0.5">oleh ${esc(s.interviewer_name)} · ${fmtDate(s.interviewed_at)}</p>
                        </div>
                        <div class="text-center ml-4">
                            <div class="text-xl font-extrabold text-amber-600 leading-none">${s.total_score}</div>
                            <div class="text-[10px] text-gray-400 mt-0.5">${pct}% dari ${maxScore}</div>
                        </div>
                    </div>
                </div>
                <div class="px-5 overflow-y-auto flex-1">${rows}</div>
                <div class="px-5 py-4 border-t border-gray-100">
                    <button class="btn btn-secondary btn-full" id="dm-close">Tutup</button>
                </div>
            </div>
        </div>`;

    document.getElementById('dm-close').onclick = () => { el.innerHTML = ''; };
    document.getElementById('dm-bg').onclick = e => { if (e.target.id === 'dm-bg') el.innerHTML = ''; };
}

// =============================================
// MaR Interview - SPA Application (Tailwind)
// =============================================

const app = document.getElementById('app');
const navActions = document.getElementById('nav-actions');

// =============================================
// Router
// =============================================
function navigate(hash) {
    window.location.hash = hash;
}

function getRoute() {
    const hash = window.location.hash || '#/';
    return hash.replace('#', '');
}

function matchRoute(pattern, path) {
    const patternParts = pattern.split('/');
    const pathParts = path.split('/');
    if (patternParts.length !== pathParts.length) return null;
    const params = {};
    for (let i = 0; i < patternParts.length; i++) {
        if (patternParts[i].startsWith(':')) {
            params[patternParts[i].slice(1)] = pathParts[i];
        } else if (patternParts[i] !== pathParts[i]) {
            return null;
        }
    }
    return params;
}

async function router() {
    const path = getRoute();
    let params;

    if (path === '/' || path === '') {
        await renderDashboard();
    } else if (path === '/templates/new') {
        renderCreateTemplate();
    } else if ((params = matchRoute('/templates/:id/leaderboard', path))) {
        await renderLeaderboard(params.id);
    } else if ((params = matchRoute('/templates/:id', path))) {
        await renderTemplateDetail(params.id);
    } else if ((params = matchRoute('/sessions/:id', path))) {
        await renderSession(params.id);
    } else {
        app.innerHTML = `
            <div class="text-center py-20">
                <div class="text-5xl mb-4">🔍</div>
                <h2 class="text-2xl font-bold mb-2">404</h2>
                <p class="text-gray-500">Halaman tidak ditemukan</p>
                <button class="mt-6 btn btn-primary" onclick="navigate('#/')">Kembali ke Dashboard</button>
            </div>`;
    }
}

window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', router);

// =============================================
// Helpers
// =============================================
function showSpinner() {
    app.innerHTML = `
        <div class="flex flex-col items-center justify-center py-20">
            <div class="w-8 h-8 border-3 border-gray-200 border-t-amber-500 rounded-full animate-spin"></div>
            <p class="mt-4 text-sm text-gray-400">Memuat data...</p>
        </div>`;
}

function formatDate(d) {
    if (!d) return '-';
    return new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// =============================================
// 1. Dashboard Page
// =============================================
async function renderDashboard() {
    navActions.innerHTML = `
        <button class="btn btn-primary btn-sm" onclick="navigate('#/templates/new')">
            <span class="hidden sm:inline">+ Buat Template</span>
            <span class="sm:hidden">+</span>
        </button>`;
    showSpinner();

    try {
        const res = await fetch('/api/templates');
        const data = await res.json();
        const templates = data.templates || [];

        if (templates.length === 0) {
            app.innerHTML = `
                <div class="text-center mb-10">
                    <h1 class="text-3xl font-extrabold mb-2">Dashboard HRD</h1>
                    <p class="text-gray-500">Kelola template interview dan mulai penilaian kandidat.</p>
                </div>
                <div class="card card-body text-center py-16">
                    <div class="text-5xl mb-4">📂</div>
                    <h3 class="text-lg font-semibold text-gray-600 mb-2">Belum ada template</h3>
                    <p class="text-gray-400 mb-6">Buat template interview pertama Anda untuk mulai menilai kandidat.</p>
                    <button class="btn btn-secondary mx-auto" onclick="navigate('#/templates/new')">Mulai Buat Template</button>
                </div>`;
            return;
        }

        let cardsHtml = templates.map(t => `
            <div class="card card-body card-link group animate-fade-in" onclick="navigate('#/templates/${t.id}')">
                <div class="mb-4">
                    <h3 class="text-lg font-bold text-gray-900 mb-1.5 group-hover:text-amber-600 transition-colors">${escapeHtml(t.title)}</h3>
                    <p class="text-sm text-gray-400 line-clamp-2">${escapeHtml(t.description) || 'Tidak ada deskripsi'}</p>
                </div>
                <div class="flex justify-between items-center text-xs text-gray-400">
                    <span>📅 ${formatDate(t.created_at)}</span>
                    <span class="text-amber-600 font-semibold group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                        Lihat Detail <span class="text-base">→</span>
                    </span>
                </div>
            </div>
        `).join('');

        app.innerHTML = `
            <div class="flex justify-between items-center flex-wrap gap-4 mb-10">
                <div>
                    <h1 class="text-3xl font-extrabold mb-1">Dashboard HRD</h1>
                    <p class="text-gray-500">Kelola template interview dan mulai penilaian kandidat.</p>
                </div>
                <button class="btn btn-primary hidden sm:inline-flex" onclick="navigate('#/templates/new')">+ Buat Template Baru</button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">${cardsHtml}</div>
        `;
    } catch (err) {
        app.innerHTML = `<div class="alert alert-error">⚠️ Gagal memuat data: ${err.message}</div>`;
    }
}

// =============================================
// 2. Create Template Page
// =============================================
function renderCreateTemplate() {
    navActions.innerHTML = '';
    let step = 'scale';
    let scale = 100;
    let questions = [{ id: '1', text: '' }];

    function renderScale() {
        app.innerHTML = `
            <div class="max-w-lg mx-auto pt-8">
                <div class="text-center mb-10">
                    <h1 class="text-2xl font-extrabold mb-2">Pilih Skala Penilaian</h1>
                    <p class="text-gray-400">Skala ini akan dipakai untuk semua pertanyaan dalam template ini.</p>
                </div>
                <div class="grid grid-cols-2 gap-4 mb-8">
                    <div class="card card-body scale-card text-center py-8 ${scale === 5 ? 'selected' : ''}" id="scale-5">
                        <div class="text-4xl font-extrabold ${scale === 5 ? 'text-amber-600' : 'text-gray-800'} mb-2">0–5</div>
                        <div class="font-semibold text-sm mb-1">Skala Singkat</div>
                        <div class="text-xs text-gray-400">Cocok untuk penilaian cepat</div>
                        ${scale === 5 ? '<div class="badge badge-amber mt-3 mx-auto">✓ Dipilih</div>' : ''}
                    </div>
                    <div class="card card-body scale-card text-center py-8 ${scale === 100 ? 'selected' : ''}" id="scale-100">
                        <div class="text-4xl font-extrabold ${scale === 100 ? 'text-amber-600' : 'text-gray-800'} mb-2">0–100</div>
                        <div class="font-semibold text-sm mb-1">Skala Detail</div>
                        <div class="text-xs text-gray-400">Penilaian lebih granular</div>
                        ${scale === 100 ? '<div class="badge badge-amber mt-3 mx-auto">✓ Dipilih</div>' : ''}
                    </div>
                </div>
                <div class="flex gap-3">
                    <button class="btn btn-ghost" onclick="navigate('#/')">Batal</button>
                    <button class="btn btn-primary flex-1" id="btn-next-scale">Lanjut →</button>
                </div>
            </div>`;

        document.getElementById('scale-5').onclick = () => { scale = 5; renderScale(); };
        document.getElementById('scale-100').onclick = () => { scale = 100; renderScale(); };
        document.getElementById('btn-next-scale').onclick = () => { step = 'form'; renderForm(); };
    }

    function renderForm() {
        let questionsHtml = questions.map((q, idx) => `
            <div class="card animate-fade-in">
                <div class="flex items-center gap-3 p-4">
                    <span class="q-num amber">${idx + 1}</span>
                    <input type="text" class="form-input q-input flex-1" data-idx="${idx}"
                        value="${escapeHtml(q.text)}" placeholder="Tulis pertanyaan...">
                    ${questions.length > 1 ? `<button class="btn btn-ghost btn-sm q-remove text-red-500 hover:text-red-700 hover:bg-red-50" data-idx="${idx}">✕</button>` : ''}
                </div>
            </div>
        `).join('');

        app.innerHTML = `
            <div class="max-w-3xl mx-auto">
                <header class="mb-6">
                    <button class="btn btn-ghost btn-sm mb-3" id="btn-back-scale">← Ubah Skala</button>
                    <div class="flex items-center gap-3 flex-wrap">
                        <h1 class="text-2xl font-extrabold">Buat Template Interview</h1>
                        <span class="badge badge-amber text-base">Skala 0–${scale}</span>
                    </div>
                    <p class="text-gray-400 mt-1 text-sm">Semua pertanyaan dinilai dengan skala 0–${scale}.</p>
                </header>

                <div class="card card-body mb-6">
                    <div class="form-group">
                        <label class="form-label">Judul Template</label>
                        <input type="text" class="form-input" id="tmpl-title" placeholder="Contoh: Interview Java Developer Senior" autofocus>
                    </div>
                    <div class="form-group mb-0">
                        <label class="form-label">Deskripsi <span class="text-gray-400 font-normal">(opsional)</span></label>
                        <textarea class="form-textarea" id="tmpl-desc" placeholder="Keterangan singkat tentang interview ini..." rows="2"></textarea>
                    </div>
                </div>

                <div class="mb-6">
                    <h2 class="text-base font-bold mb-4">Daftar Pertanyaan</h2>
                    <div class="space-y-3" id="questions-list">${questionsHtml}</div>
                    <button class="btn btn-secondary btn-full mt-3 border-dashed" id="btn-add-q">+ Tambah Pertanyaan</button>
                </div>

                <div id="form-error" class="mb-5"></div>

                <div class="flex gap-3">
                    <button class="btn btn-ghost" onclick="navigate('#/')">Batal</button>
                    <button class="btn btn-primary flex-1" id="btn-save-tmpl">💾 Simpan Template</button>
                </div>
            </div>`;

        document.getElementById('btn-back-scale').onclick = () => { step = 'scale'; renderScale(); };
        document.getElementById('btn-add-q').onclick = () => {
            questions.push({ id: Math.random().toString(36).substring(7), text: '' });
            renderForm();
        };

        document.querySelectorAll('.q-input').forEach(input => {
            input.oninput = (e) => { questions[e.target.dataset.idx].text = e.target.value; };
        });

        document.querySelectorAll('.q-remove').forEach(btn => {
            btn.onclick = (e) => {
                questions.splice(parseInt(e.target.dataset.idx), 1);
                renderForm();
            };
        });

        document.getElementById('btn-save-tmpl').onclick = async () => {
            const title = document.getElementById('tmpl-title').value.trim();
            const description = document.getElementById('tmpl-desc').value.trim();
            const errorEl = document.getElementById('form-error');

            if (!title) { errorEl.innerHTML = '<div class="alert alert-error">⚠️ Judul wajib diisi</div>'; return; }
            if (questions.some(q => !q.text.trim())) { errorEl.innerHTML = '<div class="alert alert-error">⚠️ Semua pertanyaan wajib diisi</div>'; return; }

            const btn = document.getElementById('btn-save-tmpl');
            btn.disabled = true;
            btn.textContent = '⏳ Menyimpan...';

            try {
                const res = await fetch('/api/templates', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        title, description, scale,
                        questions: questions.map(q => ({ question_text: q.text }))
                    })
                });
                if (!res.ok) throw new Error('Gagal membuat template');
                navigate('#/');
            } catch (err) {
                errorEl.innerHTML = `<div class="alert alert-error">⚠️ ${err.message}</div>`;
                btn.disabled = false;
                btn.textContent = '💾 Simpan Template';
            }
        };
    }

    renderScale();
}

// =============================================
// 3. Template Detail Page
// =============================================
async function renderTemplateDetail(id) {
    navActions.innerHTML = `<button class="btn btn-ghost btn-sm" onclick="navigate('#/')">← Dashboard</button>`;
    showSpinner();

    try {
        const res = await fetch(`/api/template-detail?id=${id}`);
        const data = await res.json();
        if (data.error) throw new Error(data.error);

        const t = data.template;
        const questions = data.questions || [];

        let questionsHtml = questions.map((q, idx) => `
            <div class="flex items-center gap-4 px-6 py-4 ${idx < questions.length - 1 ? 'border-b border-cream-200' : ''}">
                <span class="q-num">${idx + 1}</span>
                <span class="text-gray-700">${escapeHtml(q.question_text)}</span>
            </div>
        `).join('');

        app.innerHTML = `
            <button class="btn btn-ghost btn-sm mb-4" onclick="navigate('#/')">← Kembali ke Dashboard</button>

            <header class="flex justify-between items-start flex-wrap gap-4 mb-8">
                <div>
                    <h1 class="text-3xl font-extrabold mb-2">${escapeHtml(t.title)}</h1>
                    <p class="text-gray-400">${escapeHtml(t.description) || 'Tidak ada deskripsi'}</p>
                    <div class="flex gap-2 mt-3 flex-wrap">
                        <span class="badge badge-amber">${questions.length} Pertanyaan</span>
                        <span class="badge badge-blue">Skala 0–${t.scale}</span>
                    </div>
                </div>
                <div class="flex gap-2 flex-wrap">
                    <button class="btn btn-danger btn-sm" id="btn-del-tmpl">🗑 Hapus</button>
                    <button class="btn btn-secondary" onclick="navigate('#/templates/${t.id}/leaderboard')">🏆 Leaderboard</button>
                    <button class="btn btn-primary" id="btn-start-interview">▶ Mulai Interview</button>
                </div>
            </header>

            <div class="card overflow-hidden">
                <div class="card-header">
                    <h2 class="text-base font-bold">Daftar Pertanyaan</h2>
                </div>
                ${questionsHtml}
            </div>

            <div id="start-modal"></div>
        `;

        // Delete template
        document.getElementById('btn-del-tmpl').onclick = async () => {
            if (!confirm(`Hapus template "${t.title}" beserta semua data interview?\nAksi ini tidak bisa dibatalkan.`)) return;
            const btn = document.getElementById('btn-del-tmpl');
            btn.disabled = true;
            btn.textContent = '⏳';
            try {
                const r = await fetch(`/api/template-delete?id=${t.id}`, { method: 'DELETE' });
                if (!r.ok) throw new Error('Gagal menghapus');
                navigate('#/');
            } catch (e) {
                alert(e.message);
                btn.disabled = false;
                btn.textContent = '🗑 Hapus';
            }
        };

        // Start interview modal
        document.getElementById('btn-start-interview').onclick = () => {
            document.getElementById('start-modal').innerHTML = `
                <div class="modal-overlay" id="modal-overlay">
                    <div class="card card-body modal-box animate-fade-in">
                        <div class="flex items-center gap-3 mb-6">
                            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-lg shadow-lg shadow-amber-500/25">▶</div>
                            <h2 class="text-lg font-bold">Mulai Interview Baru</h2>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Nama Interviewer</label>
                            <input type="text" class="form-input" id="input-interviewer" placeholder="Nama Anda sebagai interviewer..." autofocus>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Nama Kandidat</label>
                            <input type="text" class="form-input" id="input-candidate" placeholder="Nama kandidat yang diinterview...">
                        </div>
                        <div class="flex gap-2 justify-end mt-2">
                            <button class="btn btn-ghost" id="btn-cancel-modal">Batal</button>
                            <button class="btn btn-primary" id="btn-confirm-start">▶ Mulai Interview</button>
                        </div>
                    </div>
                </div>`;

            document.getElementById('btn-cancel-modal').onclick = () => { document.getElementById('start-modal').innerHTML = ''; };
            document.getElementById('modal-overlay').onclick = (e) => { if (e.target.id === 'modal-overlay') document.getElementById('start-modal').innerHTML = ''; };

            document.getElementById('btn-confirm-start').onclick = async () => {
                const interviewer = document.getElementById('input-interviewer').value.trim();
                const candidate = document.getElementById('input-candidate').value.trim();
                if (!interviewer || !candidate) return;

                const btn = document.getElementById('btn-confirm-start');
                btn.disabled = true;
                btn.textContent = '⏳ Memproses...';

                try {
                    const r = await fetch('/api/sessions', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ template_id: t.id, candidate_name: candidate, interviewer_name: interviewer })
                    });
                    const d = await r.json();
                    if (!r.ok) throw new Error(d.error || 'Gagal memulai sesi');
                    navigate(`#/sessions/${d.id}`);
                } catch (e) {
                    alert(e.message);
                    btn.disabled = false;
                    btn.textContent = '▶ Mulai Interview';
                }
            };
        };
    } catch (err) {
        app.innerHTML = `<div class="alert alert-error">⚠️ ${err.message}</div>`;
    }
}

// =============================================
// 4. Session (Scoring) Page
// =============================================
async function renderSession(id) {
    navActions.innerHTML = '';
    showSpinner();

    try {
        const res = await fetch(`/api/session-detail?id=${id}`);
        const data = await res.json();
        if (data.error) throw new Error(data.error);

        const session = data.session;
        const questions = data.questions || [];
        const scale = session.templates?.scale || 100;
        let currentIdx = 0;
        const answers = {};
        questions.forEach(q => { answers[q.id] = { score: 0, notes: '' }; });

        function renderQuestion() {
            const q = questions[currentIdx];
            const isLast = currentIdx === questions.length - 1;
            const progress = ((currentIdx + 1) / questions.length) * 100;
            const currentTotal = Object.values(answers).reduce((sum, a) => sum + a.score, 0);
            const maxTotal = questions.length * scale;

            app.innerHTML = `
                <div class="max-w-2xl mx-auto pb-28">
                    <header class="text-center mb-6">
                        <div class="text-sm text-gray-400 mb-1">
                            Interviewer: <strong class="text-gray-600">${escapeHtml(session.interviewer_name)}</strong>
                        </div>
                        <h1 class="text-2xl font-extrabold mb-2">${escapeHtml(session.candidate_name)}</h1>
                        <div class="flex gap-2 justify-center flex-wrap">
                            <span class="badge badge-blue">${escapeHtml(session.templates?.title || '')}</span>
                            <span class="badge badge-amber">Skala 0–${scale}</span>
                        </div>
                    </header>

                    <div class="mb-8">
                        <div class="flex justify-between mb-2 text-sm">
                            <span class="text-gray-500">Pertanyaan <strong>${currentIdx + 1}</strong> dari <strong>${questions.length}</strong></span>
                            <span class="font-bold text-amber-600">${currentTotal} / ${maxTotal}</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${progress}%"></div>
                        </div>
                    </div>

                    <div class="card card-body animate-slide-in">
                        <div class="flex items-start gap-3 mb-6">
                            <span class="q-num amber text-base mt-1">${currentIdx + 1}</span>
                            <h2 class="text-xl font-bold leading-relaxed">${escapeHtml(q.question_text)}</h2>
                        </div>

                        <div class="mb-6">
                            <div class="flex justify-between items-center mb-3">
                                <label class="form-label mb-0">Nilai</label>
                                <span class="text-xl font-extrabold text-amber-600" id="score-display">${answers[q.id].score}<span class="text-sm font-normal text-gray-400">/${scale}</span></span>
                            </div>
                            <input type="range" min="0" max="${scale}" step="${scale === 5 ? 1 : 5}"
                                value="${answers[q.id].score}" id="score-slider"
                                class="w-full accent-amber-500 h-2 cursor-pointer">
                            <div class="flex justify-between text-xs text-gray-400 mt-1.5">
                                <span>0 (Kurang)</span>
                                <span>${scale} (Sempurna)</span>
                            </div>
                        </div>

                        <div class="form-group mb-0">
                            <label class="form-label">Catatan <span class="font-normal text-gray-400">(opsional)</span></label>
                            <textarea class="form-textarea" id="notes-input" placeholder="Catatan tentang jawaban kandidat..." rows="3">${escapeHtml(answers[q.id].notes)}</textarea>
                        </div>
                    </div>
                </div>

                <div class="bottom-bar">
                    <div class="bottom-bar-inner">
                        <button class="btn btn-secondary" id="btn-prev" ${currentIdx === 0 ? 'disabled' : ''}>← Sebelumnya</button>
                        ${isLast
                            ? '<button class="btn btn-primary flex-1" id="btn-submit">✅ Selesai & Simpan</button>'
                            : '<button class="btn btn-primary flex-1" id="btn-next">Berikutnya →</button>'
                        }
                    </div>
                </div>`;

            // Slider
            const slider = document.getElementById('score-slider');
            const scoreDisplay = document.getElementById('score-display');
            slider.oninput = () => {
                answers[q.id].score = parseInt(slider.value);
                scoreDisplay.innerHTML = `${slider.value}<span class="text-sm font-normal text-gray-400">/${scale}</span>`;
            };

            // Notes
            document.getElementById('notes-input').oninput = (e) => {
                answers[q.id].notes = e.target.value;
            };

            // Navigation
            document.getElementById('btn-prev')?.addEventListener('click', () => {
                if (currentIdx > 0) { currentIdx--; renderQuestion(); }
            });

            const btnNext = document.getElementById('btn-next');
            if (btnNext) btnNext.onclick = () => { currentIdx++; renderQuestion(); };

            const btnSubmit = document.getElementById('btn-submit');
            if (btnSubmit) {
                btnSubmit.onclick = async () => {
                    if (!confirm('Selesai menilai kandidat ini?')) return;
                    btnSubmit.disabled = true;
                    btnSubmit.textContent = '⏳ Menyimpan...';

                    const totalScore = Object.values(answers).reduce((sum, a) => sum + a.score, 0);
                    const scoresPayload = Object.entries(answers).map(([qId, ans]) => ({
                        question_id: qId,
                        score: ans.score,
                        notes: ans.notes
                    }));

                    try {
                        const r = await fetch('/api/session-scores', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ id, scores: scoresPayload, total_score: totalScore })
                        });
                        if (!r.ok) { const err = await r.json(); throw new Error(err.error || 'Gagal menyimpan'); }
                        navigate(`#/templates/${session.template_id}/leaderboard`);
                    } catch (e) {
                        alert('Error: ' + e.message);
                        btnSubmit.disabled = false;
                        btnSubmit.textContent = '✅ Selesai & Simpan';
                    }
                };
            }
        }

        renderQuestion();
    } catch (err) {
        app.innerHTML = `<div class="alert alert-error">⚠️ ${err.message}</div>`;
    }
}

// =============================================
// 5. Leaderboard Page
// =============================================
async function renderLeaderboard(templateId) {
    navActions.innerHTML = '';
    showSpinner();

    try {
        const res = await fetch(`/api/leaderboard?id=${templateId}&_t=${Date.now()}`);
        const data = await res.json();
        if (data.error) throw new Error(data.error);

        const { template_title, scale, sessions, questions } = data;
        const maxScore = questions.length * scale;

        function getMedal(idx) {
            const medals = ['🥇', '🥈', '🥉'];
            return medals[idx] || `<span class="text-gray-400 text-sm font-semibold">${idx + 1}</span>`;
        }

        function getScoreStyle(score, max) {
            const pct = max > 0 ? (score / max) * 100 : 0;
            if (pct >= 80) return 'bg-emerald-100 text-emerald-700';
            if (pct >= 60) return 'bg-blue-100 text-blue-700';
            if (pct >= 40) return 'bg-amber-100 text-amber-700';
            return 'bg-red-100 text-red-700';
        }

        // Build question headers: "Soal 1", "Soal 2", etc.
        let qHeaders = questions.map((q, i) => `
            <th class="text-center px-3 py-3 text-xs font-semibold text-gray-400 whitespace-nowrap">
                Soal ${i + 1}
            </th>
        `).join('');

        // Build rows
        let rowsHtml = '';
        if (sessions.length === 0) {
            rowsHtml = `
                <tr>
                    <td colspan="${5 + questions.length}" class="text-center py-16 text-gray-400">
                        <div class="text-4xl mb-3">📊</div>
                        <div class="font-medium">Belum ada data interview</div>
                        <div class="text-sm mt-1">Mulai interview pertama untuk melihat leaderboard</div>
                    </td>
                </tr>`;
        } else {
            rowsHtml = sessions.map((s, idx) => {
                const pct = maxScore > 0 ? Math.round((s.total_score / maxScore) * 100) : 0;
                const scoreStyle = getScoreStyle(s.total_score, maxScore);

                let scoreCells = questions.map(q => {
                    const ss = (s.session_scores || []).find(sc => sc.question_id === q.id);
                    const val = ss ? ss.score : '-';
                    return `<td class="text-center px-3 py-3.5 font-medium text-sm text-gray-600">${val}</td>`;
                }).join('');

                return `
                    <tr class="border-b border-cream-200 hover:bg-amber-50/50 transition-colors group">
                        <td class="text-center px-3 py-3.5 text-lg w-12">${getMedal(idx)}</td>
                        <td class="px-3 py-3.5">
                            <div class="font-semibold text-gray-900">${escapeHtml(s.candidate_name)}</div>
                            <div class="text-xs text-gray-400 mt-0.5">oleh ${escapeHtml(s.interviewer_name)} · ${formatDate(s.interviewed_at)}</div>
                        </td>
                        <td class="px-3 py-3.5">
                            <div class="inline-flex flex-col items-center ${scoreStyle} rounded-xl px-3 py-1.5 min-w-[52px]">
                                <span class="text-base font-extrabold leading-tight">${s.total_score}</span>
                                <span class="text-[10px] font-medium opacity-75">${pct}%</span>
                            </div>
                        </td>
                        ${scoreCells}
                        <td class="px-3 py-3.5">
                            <div class="flex gap-1.5">
                                <button class="lb-action-btn btn-view-detail" data-sid="${s.id}" title="Lihat Detail">👁</button>
                                <button class="lb-action-btn danger btn-del-session" data-sid="${s.id}" title="Hapus">🗑</button>
                            </div>
                        </td>
                    </tr>`;
            }).join('');
        }

        // Legend: question mapping
        let legendHtml = questions.map((q, i) => `
            <div class="flex items-start gap-2 text-sm">
                <span class="inline-flex items-center justify-center w-7 h-7 min-w-[28px] rounded-lg bg-amber-100 text-amber-700 font-bold text-xs">${i + 1}</span>
                <span class="text-gray-600 leading-relaxed">${escapeHtml(q.question_text)}</span>
            </div>
        `).join('');

        app.innerHTML = `
            <button class="btn btn-ghost btn-sm mb-5" onclick="navigate('#/templates/${templateId}')">← Kembali ke Template</button>

            <header class="flex justify-between items-center flex-wrap gap-3 mb-6">
                <div>
                    <h1 class="text-2xl font-extrabold mb-2">🏆 ${escapeHtml(template_title)}</h1>
                    <div class="flex gap-2 flex-wrap">
                        <span class="badge badge-blue">Skala 0–${scale}</span>
                        <span class="badge badge-amber">Max: ${maxScore}</span>
                        <span class="badge badge-green">${sessions.length} Kandidat</span>
                    </div>
                </div>
                <button class="btn btn-primary btn-sm" onclick="navigate('#/templates/${templateId}')">▶ Interview Baru</button>
            </header>

            <div class="card overflow-hidden mb-6">
                <div class="overflow-x-auto">
                    <table class="w-full text-sm">
                        <thead>
                            <tr class="bg-cream-100 border-b-2 border-cream-200">
                                <th class="text-center px-3 py-3 text-xs font-semibold text-gray-400 w-12">#</th>
                                <th class="text-left px-3 py-3 text-xs font-semibold text-gray-400">Kandidat</th>
                                <th class="text-center px-3 py-3 text-xs font-semibold text-gray-400">Total</th>
                                ${qHeaders}
                                <th class="text-center px-3 py-3 text-xs font-semibold text-gray-400">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>${rowsHtml}</tbody>
                    </table>
                </div>
            </div>

            <div class="card card-body">
                <h3 class="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Keterangan Soal</h3>
                <div class="space-y-3">${legendHtml}</div>
            </div>
        `;

        // ── Detail button handlers ──
        document.querySelectorAll('.btn-view-detail').forEach(btn => {
            btn.onclick = () => {
                const sid = btn.dataset.sid;
                const s = sessions.find(x => x.id === sid);
                if (!s) return;
                showDetailModal(s, questions, scale, maxScore);
            };
        });

        // ── Delete session handlers ──
        document.querySelectorAll('.btn-del-session').forEach(btn => {
            btn.onclick = async () => {
                const sid = btn.dataset.sid;
                const candidate = sessions.find(s => s.id === sid)?.candidate_name || '';
                if (!confirm(`Hapus data interview "${candidate}"?`)) return;
                btn.disabled = true;
                btn.textContent = '⏳';
                try {
                    const r = await fetch(`/api/session-delete?id=${sid}`, { method: 'DELETE' });
                    if (!r.ok) throw new Error('Gagal menghapus');
                    await renderLeaderboard(templateId);
                } catch (e) {
                    alert(e.message);
                    btn.disabled = false;
                    btn.textContent = '🗑';
                }
            };
        });

    } catch (err) {
        app.innerHTML = `<div class="alert alert-error">⚠️ ${err.message}</div>`;
    }
}

// =============================================
// Detail Modal (shows scores + notes per question)
// =============================================
function showDetailModal(session, questions, scale, maxScore) {
    const pct = maxScore > 0 ? Math.round((session.total_score / maxScore) * 100) : 0;

    function getBarColor(score, max) {
        const p = max > 0 ? (score / max) * 100 : 0;
        if (p >= 80) return 'bg-emerald-500';
        if (p >= 60) return 'bg-blue-500';
        if (p >= 40) return 'bg-amber-500';
        return 'bg-red-500';
    }

    let detailRows = questions.map((q, i) => {
        const ss = (session.session_scores || []).find(sc => sc.question_id === q.id);
        const score = ss ? ss.score : 0;
        const notes = ss?.notes || '';
        const barPct = scale > 0 ? Math.round((score / scale) * 100) : 0;
        const barColor = getBarColor(score, scale);

        return `
            <div class="py-4 ${i < questions.length - 1 ? 'border-b border-cream-200' : ''}">
                <div class="flex items-start justify-between gap-3 mb-2">
                    <div class="flex items-start gap-2.5">
                        <span class="inline-flex items-center justify-center w-6 h-6 min-w-[24px] rounded-md bg-amber-100 text-amber-700 font-bold text-xs mt-0.5">${i + 1}</span>
                        <span class="text-sm text-gray-700 leading-relaxed">${escapeHtml(q.question_text)}</span>
                    </div>
                    <span class="text-sm font-bold text-gray-800 whitespace-nowrap">${score}/${scale}</span>
                </div>
                <div class="ml-8">
                    <div class="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mb-1.5">
                        <div class="${barColor} h-full rounded-full transition-all" style="width: ${barPct}%"></div>
                    </div>
                    ${notes ? `<div class="text-xs text-gray-400 italic mt-1.5 bg-cream-100 rounded-md px-3 py-2">💬 ${escapeHtml(notes)}</div>` : ''}
                </div>
            </div>`;
    }).join('');

    const modalEl = document.getElementById('detail-modal');
    modalEl.innerHTML = `
        <div class="modal-overlay" id="detail-overlay">
            <div class="card modal-box animate-fade-in" style="width: 560px; max-height: 85vh; display: flex; flex-direction: column">
                <div class="card-header flex items-center justify-between">
                    <div>
                        <h2 class="text-lg font-bold">${escapeHtml(session.candidate_name)}</h2>
                        <div class="text-xs text-gray-400 mt-0.5">oleh ${escapeHtml(session.interviewer_name)} · ${formatDate(session.interviewed_at)}</div>
                    </div>
                    <div class="text-center">
                        <div class="text-2xl font-extrabold text-amber-600">${session.total_score}</div>
                        <div class="text-xs text-gray-400">${pct}% dari ${maxScore}</div>
                    </div>
                </div>
                <div class="px-6 py-2 overflow-y-auto flex-1">
                    ${detailRows}
                </div>
                <div class="px-6 py-4 border-t border-cream-200">
                    <button class="btn btn-secondary btn-full" id="btn-close-detail">Tutup</button>
                </div>
            </div>
        </div>`;

    document.getElementById('btn-close-detail').onclick = () => { modalEl.innerHTML = ''; };
    document.getElementById('detail-overlay').onclick = (e) => { if (e.target.id === 'detail-overlay') modalEl.innerHTML = ''; };
}

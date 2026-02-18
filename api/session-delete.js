const { handleCors, supabaseDelete } = require('./_helpers');

module.exports = async function handler(req, res) {
    if (handleCors(req, res)) return;
    if (req.method !== 'DELETE') return res.status(405).json({ error: 'Method not allowed' });

    const { id } = req.query;
    if (!id) return res.status(400).json({ error: 'ID sesi wajib' });

    // Delete scores first
    await supabaseDelete('session_scores', `session_id=eq.${id}`);

    // Delete session
    const result = await supabaseDelete('sessions', `id=eq.${id}`);
    if (result.status >= 200 && result.status < 300) {
        return res.status(200).json({ success: true });
    }
    return res.status(500).json({ error: 'Gagal menghapus sesi' });
};

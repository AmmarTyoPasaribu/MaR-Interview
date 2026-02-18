const { handleCors, supabaseDelete } = require('./_helpers');

module.exports = async function handler(req, res) {
    if (handleCors(req, res)) return;
    if (req.method !== 'DELETE') return res.status(405).json({ error: 'Method not allowed' });

    const { id } = req.query;
    if (!id) return res.status(400).json({ error: 'ID template wajib' });

    // 1. Get all session IDs for this template
    const { supabaseRequest } = require('./_helpers');
    const sessionsResult = await supabaseRequest('sessions', 'GET', null,
        `template_id=eq.${id}&select=id`
    );
    const sessionIds = (sessionsResult.data || []).map(s => s.id);

    // 2. Delete session_scores for all sessions
    if (sessionIds.length > 0) {
        const idsStr = sessionIds.map(sid => `"${sid}"`).join(',');
        await supabaseDelete('session_scores', `session_id=in.(${idsStr})`);
    }

    // 3. Delete all sessions
    await supabaseDelete('sessions', `template_id=eq.${id}`);

    // 4. Delete all questions
    await supabaseDelete('template_questions', `template_id=eq.${id}`);

    // 5. Delete the template itself
    const result = await supabaseDelete('templates', `id=eq.${id}`);

    if (result.status >= 200 && result.status < 300) {
        return res.status(200).json({ success: true });
    }
    return res.status(500).json({ error: 'Gagal menghapus template' });
};

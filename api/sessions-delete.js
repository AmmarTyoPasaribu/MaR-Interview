const { handleCors, supabaseRequest, supabaseDelete } = require('./_helpers');

module.exports = async function handler(req, res) {
    if (handleCors(req, res)) return;
    if (req.method !== 'DELETE') return res.status(405).json({ error: 'Method not allowed' });

    const { template_id } = req.query;
    if (!template_id) return res.status(400).json({ error: 'Template ID wajib' });

    // Get all session IDs
    const sessionsResult = await supabaseRequest('sessions', 'GET', null,
        `template_id=eq.${template_id}&select=id`
    );
    const sessionIds = (sessionsResult.data || []).map(s => s.id);

    // Delete scores for all sessions
    if (sessionIds.length > 0) {
        const idsStr = sessionIds.map(sid => `"${sid}"`).join(',');
        await supabaseDelete('session_scores', `session_id=in.(${idsStr})`);
    }

    // Delete all sessions
    await supabaseDelete('sessions', `template_id=eq.${template_id}`);

    return res.status(200).json({ success: true });
};

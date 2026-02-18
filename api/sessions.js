const { handleCors, supabaseRequest } = require('./_helpers');

module.exports = async function handler(req, res) {
    if (handleCors(req, res)) return;
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const { template_id, candidate_name, interviewer_name } = req.body;

    if (!template_id || !candidate_name || !interviewer_name) {
        return res.status(400).json({ error: 'Template ID, nama kandidat, dan nama interviewer wajib ada' });
    }

    const result = await supabaseRequest('sessions', 'POST', {
        template_id,
        candidate_name,
        interviewer_name
    });

    if (result.status >= 200 && result.status < 300) {
        const session = Array.isArray(result.data) ? result.data[0] : result.data;
        return res.status(201).json({ id: session.id });
    }
    return res.status(500).json({ error: 'Gagal membuat sesi' });
};

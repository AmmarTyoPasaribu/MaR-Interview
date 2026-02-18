const { handleCors, supabaseRequest } = require('./_helpers');

module.exports = async function handler(req, res) {
    if (handleCors(req, res)) return;
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

    const { id } = req.query;
    if (!id) return res.status(400).json({ error: 'ID sesi wajib' });

    // Get session with template info via separate queries (Supabase REST doesn't do joins like the JS client)
    const sessionResult = await supabaseRequest('sessions', 'GET', null, `id=eq.${id}&select=*`);
    if (sessionResult.status < 200 || sessionResult.status >= 300 || !sessionResult.data || sessionResult.data.length === 0) {
        return res.status(404).json({ error: 'Sesi tidak ditemukan' });
    }

    const session = sessionResult.data[0];

    // Get template
    const tmplResult = await supabaseRequest('templates', 'GET', null, `id=eq.${session.template_id}&select=*`);
    const template = tmplResult.data?.[0] || null;

    // Get questions
    const qResult = await supabaseRequest('template_questions', 'GET', null,
        `template_id=eq.${session.template_id}&select=*&order=order_num.asc`
    );

    return res.status(200).json({
        session: { ...session, templates: template },
        questions: qResult.data || []
    });
};

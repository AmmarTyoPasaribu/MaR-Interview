const { handleCors, supabaseRequest } = require('./_helpers');

module.exports = async function handler(req, res) {
    if (handleCors(req, res)) return;
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

    const { id } = req.query;
    if (!id) return res.status(400).json({ error: 'ID template wajib' });

    // Get template
    const tmplResult = await supabaseRequest('templates', 'GET', null, `id=eq.${id}&select=*`);
    if (tmplResult.status < 200 || tmplResult.status >= 300 || !tmplResult.data || tmplResult.data.length === 0) {
        return res.status(404).json({ error: 'Template tidak ditemukan' });
    }

    // Get questions
    const qResult = await supabaseRequest('template_questions', 'GET', null,
        `template_id=eq.${id}&select=*&order=order_num.asc`
    );

    return res.status(200).json({
        template: tmplResult.data[0],
        questions: qResult.data || []
    });
};

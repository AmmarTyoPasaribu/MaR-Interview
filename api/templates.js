const { handleCors, supabaseRequest } = require('./_helpers');

module.exports = async function handler(req, res) {
    if (handleCors(req, res)) return;

    if (req.method === 'GET') {
        // List all templates
        const result = await supabaseRequest('templates', 'GET', null, 'select=*&order=created_at.desc');
        if (result.status >= 200 && result.status < 300) {
            return res.status(200).json({ templates: result.data || [] });
        }
        return res.status(500).json({ error: 'Gagal memuat templates' });
    }

    if (req.method === 'POST') {
        const { title, description, scale, questions } = req.body;

        if (!title || !questions || !Array.isArray(questions) || questions.length === 0) {
            return res.status(400).json({ error: 'Judul dan pertanyaan wajib diisi' });
        }

        // Create template
        const tmplResult = await supabaseRequest('templates', 'POST', {
            title,
            description: description || '',
            scale: scale || 100
        });

        if (tmplResult.status < 200 || tmplResult.status >= 300) {
            return res.status(500).json({ error: 'Gagal membuat template' });
        }

        const template = Array.isArray(tmplResult.data) ? tmplResult.data[0] : tmplResult.data;

        // Insert questions
        const questionsData = questions.map((q, idx) => ({
            template_id: template.id,
            question_text: q.question_text,
            order_num: idx + 1
        }));

        const qResult = await supabaseRequest('template_questions', 'POST', questionsData);
        if (qResult.status < 200 || qResult.status >= 300) {
            return res.status(500).json({ error: 'Gagal menyimpan pertanyaan' });
        }

        return res.status(201).json({ id: template.id });
    }

    return res.status(405).json({ error: 'Method not allowed' });
};

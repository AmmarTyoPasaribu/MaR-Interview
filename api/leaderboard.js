const { handleCors, supabaseRequest } = require('./_helpers');

module.exports = async function handler(req, res) {
    if (handleCors(req, res)) return;
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

    const { id } = req.query;
    if (!id) return res.status(400).json({ error: 'ID template wajib' });

    // Get template
    const tmplResult = await supabaseRequest('templates', 'GET', null, `id=eq.${id}&select=title,scale`);
    if (tmplResult.status < 200 || tmplResult.status >= 300 || !tmplResult.data || tmplResult.data.length === 0) {
        return res.status(404).json({ error: 'Template tidak ditemukan' });
    }
    const template = tmplResult.data[0];

    // Get sessions with total_score not null, ordered by score desc
    const sessionsResult = await supabaseRequest('sessions', 'GET', null,
        `template_id=eq.${id}&total_score=not.is.null&select=id,candidate_name,interviewer_name,total_score,interviewed_at&order=total_score.desc`
    );
    const sessions = sessionsResult.data || [];

    // Get scores for these sessions
    if (sessions.length > 0) {
        const sessionIds = sessions.map(s => `"${s.id}"`).join(',');
        const scoresResult = await supabaseRequest('session_scores', 'GET', null,
            `session_id=in.(${sessionIds})&select=session_id,question_id,score,notes`
        );
        const scoresMap = {};
        (scoresResult.data || []).forEach(sc => {
            if (!scoresMap[sc.session_id]) scoresMap[sc.session_id] = [];
            scoresMap[sc.session_id].push(sc);
        });
        sessions.forEach(s => {
            s.session_scores = scoresMap[s.id] || [];
        });
    }

    // Get questions
    const qResult = await supabaseRequest('template_questions', 'GET', null,
        `template_id=eq.${id}&select=id,question_text,order_num&order=order_num.asc`
    );

    return res.status(200).json({
        template_title: template.title,
        scale: template.scale,
        sessions: sessions,
        questions: qResult.data || []
    });
};

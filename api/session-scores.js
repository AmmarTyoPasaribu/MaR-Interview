const { handleCors, supabaseRequest } = require('./_helpers');

module.exports = async function handler(req, res) {
    if (handleCors(req, res)) return;
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const { id, scores, total_score } = req.body;

    if (!id || !scores || !Array.isArray(scores)) {
        return res.status(400).json({ error: 'Data skor tidak valid' });
    }

    // Insert scores
    const scoresToInsert = scores.map(s => ({
        session_id: id,
        question_id: s.question_id,
        score: s.score,
        notes: s.notes || ''
    }));

    const scoresResult = await supabaseRequest('session_scores', 'POST', scoresToInsert);
    if (scoresResult.status < 200 || scoresResult.status >= 300) {
        return res.status(500).json({ error: 'Gagal menyimpan skor' });
    }

    // Update session total_score
    const updateResult = await supabaseRequest('sessions', 'PATCH', { total_score },
        `id=eq.${id}`
    );

    if (updateResult.status < 200 || updateResult.status >= 300) {
        return res.status(500).json({ error: 'Gagal update total skor' });
    }

    return res.status(200).json({ success: true });
};

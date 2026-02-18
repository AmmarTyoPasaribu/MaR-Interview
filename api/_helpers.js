// =============================================
// MaR Interview - Shared Helpers for Vercel Serverless
// =============================================

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;

// =============================================
// CORS Headers
// =============================================
function setCors(res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
}

function handleCors(req, res) {
    setCors(res);
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return true;
    }
    return false;
}

// =============================================
// Supabase REST API Helper
// =============================================
async function supabaseRequest(endpoint, method = 'GET', data = null, query = '', extraHeaders = {}) {
    let url = `${SUPABASE_URL}/rest/v1/${endpoint}`;
    if (query) url += '?' + query;

    const headers = {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation',
        ...extraHeaders
    };

    const options = { method, headers };

    if (data && (method === 'POST' || method === 'PATCH' || method === 'PUT')) {
        options.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(url, options);
        const responseData = await response.json().catch(() => null);
        return { status: response.status, data: responseData };
    } catch (err) {
        return { status: 0, data: null, error: err.message };
    }
}

// For DELETE requests (no body expected back usually)
async function supabaseDelete(endpoint, query = '') {
    let url = `${SUPABASE_URL}/rest/v1/${endpoint}`;
    if (query) url += '?' + query;

    const options = {
        method: 'DELETE',
        headers: {
            'apikey': SUPABASE_KEY,
            'Authorization': `Bearer ${SUPABASE_KEY}`,
            'Content-Type': 'application/json',
            'Prefer': 'return=representation'
        }
    };

    try {
        const response = await fetch(url, options);
        const responseData = await response.json().catch(() => null);
        return { status: response.status, data: responseData };
    } catch (err) {
        return { status: 0, data: null, error: err.message };
    }
}

module.exports = {
    SUPABASE_URL,
    SUPABASE_KEY,
    setCors,
    handleCors,
    supabaseRequest,
    supabaseDelete
};

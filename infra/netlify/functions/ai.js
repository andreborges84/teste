// ==============================
// BUILD33 – Netlify Function (AI) – Skeleton Seguro
// - NÃO contém chave
// - NÃO chama API real
// - Serve apenas para testar a ponte frontend <-> backend.
// Próximo passo (BLOCO 3): implementar login + contador + integração com IA real.
// ==============================

exports.handler = async (event) => {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type'
  };

  // CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  let body = {};
  try {
    body = event.body ? JSON.parse(event.body) : {};
  } catch (_) {
    body = {};
  }

  const kind = String(body.kind || '');

  if (kind === 'ping') {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        ok: true,
        kind: 'ping',
        configured: false,
        message: 'AI function alive (skeleton).'
      })
    };
  }

  // Skeleton: ainda não configurado para IA real
  return {
    statusCode: 501,
    headers,
    body: JSON.stringify({
      ok: false,
      configured: false,
      error: 'AI backend not configured yet',
      hint: 'Skeleton only. Implement OpenAI call in netlify/functions/ai.js and set env vars in Netlify.'
    })
  };
};

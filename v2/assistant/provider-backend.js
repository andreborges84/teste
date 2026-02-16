// ==============================
// BUILD33 – V2: Assistant Provider (Backend)
// Scaffold seguro: prepara fetch para Netlify Functions sem quebrar a IA offline.
// - nextTip/dismiss/isDismissed continuam usando o provider offline (mantém comportamento).
// - ask() é assíncrono e usa endpoint configurado (ainda sem chave/API real).
// ==============================

(function(){
  function safeGet(obj, path, fallback){
    try{
      return path.split('.').reduce((acc,k)=> (acc && acc[k]!==undefined) ? acc[k] : undefined, obj) ?? fallback;
    }catch(_){ return fallback; }
  }

  function makeTimeout(ms){
    const ctrl = new AbortController();
    const tm = setTimeout(()=> ctrl.abort(), ms);
    return { ctrl, tm };
  }

  window.AG3D_AssistantProviderBackend = function(cfg){
    const endpoint = safeGet(cfg, 'ASSISTANT.BACKEND_ENDPOINT', safeGet(cfg, 'ASSISTANT_ENDPOINT', '/.netlify/functions/ai'));
    const timeoutMs = Number(safeGet(cfg, 'ASSISTANT.REQUEST_TIMEOUT_MS', 8000)) || 8000;

    // Fallback offline (para manter a bolha/dicas idênticas e estáveis)
    const offline = (typeof window.AG3D_AssistantProviderOffline === 'function')
      ? window.AG3D_AssistantProviderOffline(cfg)
      : null;

    async function request(payload){
      const { ctrl, tm } = makeTimeout(timeoutMs);
      try{
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload || {}),
          signal: ctrl.signal
        });

        const text = await res.text();
        let data = null;
        try{ data = JSON.parse(text); }catch(_){ data = { raw: text }; }

        if(!res.ok){
          const err = (data && (data.error || data.message)) ? (data.error || data.message) : ('HTTP ' + res.status);
          return { ok:false, status: res.status, error: err, data };
        }
        return { ok:true, status: res.status, data };
      }catch(e){
        const isAbort = (e && (e.name === 'AbortError'));
        return { ok:false, status: 0, error: isAbort ? 'timeout' : (e && e.message ? e.message : 'network_error') };
      }finally{
        clearTimeout(tm);
      }
    }

    // API futura (chat). Ainda não usada pela UI atual.
    async function ask(userText, meta){
      const payload = {
        kind: 'ask',
        text: String(userText || ''),
        meta: meta || {}
      };
      return request(payload);
    }

    async function ping(){
      return request({ kind: 'ping' });
    }

    return {
      mode: 'backend',
      endpoint,
      ia: offline ? offline.ia : ((cfg && cfg.IA) ? cfg.IA : {}),
      // mantém comportamento da bolha (offline)
      isDismissed: function(){ return offline ? offline.isDismissed() : false; },
      dismiss: function(){ if(offline) offline.dismiss(); },
      nextTip: function(){ return offline ? offline.nextTip() : ''; },
      // futuro (chat)
      ask,
      ping
    };
  };
})();

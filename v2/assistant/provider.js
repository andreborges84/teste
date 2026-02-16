// ==============================
// BUILD33 – V2: Assistant Provider Factory
// Escolhe provider (offline por padrão; backend opcional) com fallback seguro.
// ==============================

(function(){
  function normalizeMode(mode, cfg){
    const fromObj = (cfg && cfg.ASSISTANT && cfg.ASSISTANT.MODE) ? String(cfg.ASSISTANT.MODE) : '';
    const fromLegacy = (cfg && cfg.ASSISTANT_MODE) ? String(cfg.ASSISTANT_MODE) : '';
    const m = (mode ? String(mode) : (fromObj || fromLegacy)) || 'offline';
    return m.toLowerCase();
  }

  function getCtor(name){
    return (typeof window[name] === 'function') ? window[name] : null;
  }

  window.AG3D_Assistant = {
    getProvider: function(mode){
      const cfg = (typeof APP_CONFIG !== 'undefined') ? APP_CONFIG : (window.APP_CONFIG || {});
      const m = normalizeMode(mode, cfg);

      // Backend (scaffold) — sempre com fallback offline interno
      if(m === 'backend'){
        const ctor = getCtor('AG3D_AssistantProviderBackend');
        if(ctor) return ctor(cfg);
        // compat: builds antigas
        const stub = getCtor('AG3D_AssistantProviderBackendStub');
        if(stub) return stub(cfg);
      }

      const offlineCtor = getCtor('AG3D_AssistantProviderOffline');
      if(offlineCtor) return offlineCtor(cfg);

      // Fallback final (não quebra UI)
      return {
        mode: 'offline',
        ia: (cfg && cfg.IA) ? cfg.IA : {},
        isDismissed: function(){ return false; },
        dismiss: function(){},
        nextTip: function(){ return ''; }
      };
    }
  };
})();

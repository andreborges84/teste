// ==============================
// BUILD32 – V2: Assistant Provider (Backend Stub)
// Ainda sem login/API real. Serve só para validar a interface.
// ==============================

(function(){
  window.AG3D_AssistantProviderBackendStub = function(cfg){
    // Mantém o mesmo formato da interface do provider offline.
    // Futuro: trocar por chamadas ao backend (Netlify Functions) com auth.
    const IA = (cfg && cfg.IA) ? cfg.IA : {};
    const msg = 'IA online em breve. Por enquanto, use as dicas offline.🙂';

    return {
      mode: 'backend-stub',
      ia: IA,
      isDismissed: function(){ return false; },
      dismiss: function(){ /* noop */ },
      nextTip: function(){ return msg; }
    };
  };
})();

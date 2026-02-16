// ==============================
// BUILD32 – V2: Assistant Provider (Offline)
// Isola seleção de dicas + cooldown (preparação para provider backend)
// Sem alterar comportamento.
// ==============================

(function(){
  function normalizeIA(cfg){
    const base = (cfg && cfg.IA) ? cfg.IA : {};
    return {
      COOLDOWN_MINUTES: (typeof base.COOLDOWN_MINUTES === 'number') ? base.COOLDOWN_MINUTES : 5,
      STORAGE_KEYS: base.STORAGE_KEYS || {
        DISMISSED_UNTIL: 'ag3d_v2_fabBubbleDismissedUntil',
        LAST_TIP_IDX: 'ag3d_v2_lastTipIdx'
      },
      UI: base.UI || {
        SHOW_AFTER_MS: 1800,
        AUTO_HIDE_MS: 6500,
        INTERVAL_MIN_MS: 25000,
        INTERVAL_JITTER_MS: 20000
      },
      TIPS: Array.isArray(base.TIPS) ? base.TIPS : []
    };
  }

  function pickDifferentIndex(len, lastIdx){
    if(len <= 1) return 0;
    let idx = Math.floor(Math.random() * len);
    for(let tries=0; tries<8 && idx === lastIdx; tries++){
      idx = Math.floor(Math.random() * len);
    }
    return idx;
  }

  window.AG3D_AssistantProviderOffline = function(cfg){
    const IA = normalizeIA(cfg);

    function getDismissedUntil(){
      return Number(localStorage.getItem(IA.STORAGE_KEYS.DISMISSED_UNTIL) || '0');
    }

    function isDismissed(){
      return Date.now() < getDismissedUntil();
    }

    function dismiss(){
      const until = Date.now() + (IA.COOLDOWN_MINUTES * 60 * 1000);
      localStorage.setItem(IA.STORAGE_KEYS.DISMISSED_UNTIL, String(until));
    }

    function getLastIdx(){
      return Number(localStorage.getItem(IA.STORAGE_KEYS.LAST_TIP_IDX) || '-1');
    }

    function setLastIdx(idx){
      localStorage.setItem(IA.STORAGE_KEYS.LAST_TIP_IDX, String(idx));
    }

    function nextTip(){
      const tips = IA.TIPS;
      if(!tips.length) return '';
      const lastIdx = getLastIdx();
      const idx = pickDifferentIndex(tips.length, lastIdx);
      setLastIdx(idx);
      return tips[idx] || '';
    }

    return {
      mode: 'offline',
      ia: IA,
      isDismissed,
      dismiss,
      nextTip
    };
  };
})();

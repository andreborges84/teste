// ---------------------- Drawer + Tooltips + FAB ----------------------
function setupDrawer(){
  const btn = $('btnMenu');
  const drawer = $('drawer');
  const backdrop = $('drawerBackdrop');
  const closeBtn = $('drawerClose');
  if(!btn || !drawer || !backdrop || !closeBtn) return;

  const open = ()=>{
    drawer.classList.add('open');
    backdrop.classList.add('open');
  };
  const close = ()=>{
    drawer.classList.remove('open');
    backdrop.classList.remove('open');
  };
  btn.onclick = open;
  closeBtn.onclick = close;
  backdrop.onclick = close;
}

function setupTooltips(){
  document.querySelectorAll('.hint-btn[data-tip]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const msg = btn.dataset.tip || '';
      showAnchorTip(btn, msg);
    });
  });
}

function showAnchorTip(anchor, text){
  if(!text) return;
  // remove existing
  document.querySelectorAll('.anchor-tip').forEach(el=>el.remove());
  const tip = document.createElement('div');
  tip.className = 'anchor-tip';
  tip.textContent = text;
  document.body.appendChild(tip);

  const r = anchor.getBoundingClientRect();
  const padding = 8;
  // place above if possible, else below
  const tipRect = tip.getBoundingClientRect();
  let top = r.top - tipRect.height - 10;
  if(top < padding) top = r.bottom + 10;
  let left = r.left + (r.width/2) - (tipRect.width/2);
  left = Math.max(padding, Math.min(left, window.innerWidth - tipRect.width - padding));

  tip.style.top = (top + window.scrollY) + 'px';
  tip.style.left = (left + window.scrollX) + 'px';

  setTimeout(()=>{ tip.classList.add('show'); }, 10);
  const kill = ()=>{ tip.remove(); window.removeEventListener('scroll', kill, true); window.removeEventListener('resize', kill); };
  window.addEventListener('scroll', kill, true);
  window.addEventListener('resize', kill);
  setTimeout(kill, 3200);
}

function setupFAB(){
  const fabBtn = $('fabBtn');
  const bubble = $('fabBubble');
  const panel = $('fabPanel');
  const close = $('fabClose');
  if(!fabBtn || !bubble || !panel || !close) return;

  // Provider (offline por padrão; backend opcional via APP_CONFIG.ASSISTANT.MODE)
  const cfgMode = (typeof APP_CONFIG !== 'undefined' && APP_CONFIG.ASSISTANT && APP_CONFIG.ASSISTANT.MODE)
    ? APP_CONFIG.ASSISTANT.MODE
    : ((typeof APP_CONFIG !== 'undefined' && APP_CONFIG.ASSISTANT_MODE) ? APP_CONFIG.ASSISTANT_MODE : 'offline');

  const provider = (window.AG3D_Assistant && typeof window.AG3D_Assistant.getProvider === 'function')
    ? window.AG3D_Assistant.getProvider(cfgMode)
    : null;

  const IA = (provider && provider.ia) ? provider.ia : ((typeof APP_CONFIG!=='undefined' && APP_CONFIG.IA) ? APP_CONFIG.IA : {
    COOLDOWN_MINUTES: 5,
    STORAGE_KEYS: {
      DISMISSED_UNTIL: 'ag3d_v2_fabBubbleDismissedUntil',
      LAST_TIP_IDX: 'ag3d_v2_lastTipIdx'
    },
    UI: {
      SHOW_AFTER_MS: 1800,
      AUTO_HIDE_MS: 6500,
      INTERVAL_MIN_MS: 25000,
      INTERVAL_JITTER_MS: 20000
    },
    TIPS: []
  });

  const uiCfg = IA.UI || {
    SHOW_AFTER_MS: 1800,
    AUTO_HIDE_MS: 6500,
    INTERVAL_MIN_MS: 25000,
    INTERVAL_JITTER_MS: 20000
  };

  function showRandomBubble(){
    // Cooldown
    if(provider && typeof provider.isDismissed === 'function'){
      if(provider.isDismissed()) return;
    } else {
      const dismissedUntil = Number(localStorage.getItem(IA.STORAGE_KEYS?.DISMISSED_UNTIL || 'ag3d_v2_fabBubbleDismissedUntil') || '0');
      if(Date.now() < dismissedUntil) return;
    }

    // Próxima dica (anti-repetição fica no provider)
    const text = (provider && typeof provider.nextTip === 'function') ? provider.nextTip() : '';
    if(!text) return;

    const ensureStructure = ()=>{
      if(!bubble.querySelector('.fab-bubble-close')){
        bubble.innerHTML = `
          <button class="fab-bubble-close" type="button" aria-label="Fechar dica">✕</button>
          <span class="fab-bubble-text"></span>
        `;
      }
    };

    const setText = (t)=>{
      ensureStructure();
      const span = bubble.querySelector('.fab-bubble-text');
      if(span) span.textContent = t;
    };

    const showSmooth = ()=>{
      if(bubble.style.display !== 'block'){
        bubble.style.display = 'block';
      }
      // força layout para garantir transição
      bubble.getBoundingClientRect();
      bubble.classList.add('show');
    };

    const hideSmooth = ()=>{
      bubble.classList.remove('show');
      clearTimeout(showRandomBubble._hideTm);
      showRandomBubble._hideTm = setTimeout(()=>{
        bubble.classList.remove('show');
        bubble.style.display = 'none';
      }, 240);
    };

    const scheduleAutoHide = ()=>{
      clearTimeout(showRandomBubble._autoTm);
      showRandomBubble._autoTm = setTimeout(()=> hideSmooth(), uiCfg.AUTO_HIDE_MS);
    };

    setText(text);
    showSmooth();
    scheduleAutoHide();

    // Close (X) com cooldown real
    const closeBtn = bubble.querySelector('.fab-bubble-close');
    if(closeBtn){
      closeBtn.onclick = (ev)=>{
        ev.stopPropagation();
        hideSmooth();
        if(provider && typeof provider.dismiss === 'function'){
          provider.dismiss();
        } else {
          const mins = (typeof IA.COOLDOWN_MINUTES === 'number') ? IA.COOLDOWN_MINUTES : 5;
          const key = IA.STORAGE_KEYS?.DISMISSED_UNTIL || 'ag3d_v2_fabBubbleDismissedUntil';
          localStorage.setItem(key, String(Date.now() + (mins*60*1000)));
        }
      };
    }

    // Clique no balão troca a dica (mantém aberto)
    bubble.onclick = (ev)=>{
      if(ev.target && ev.target.classList && ev.target.classList.contains('fab-bubble-close')) return;
      const t2 = (provider && typeof provider.nextTip === 'function') ? provider.nextTip() : '';
      if(t2){
        setText(t2);
        scheduleAutoHide();
      }
    };
  }

  // Mesmo comportamento da V1: aparece ~1.8s após carregar, depois ~25-45s
  setTimeout(showRandomBubble, uiCfg.SHOW_AFTER_MS);
  setInterval(()=> showRandomBubble(), uiCfg.INTERVAL_MIN_MS + Math.floor(Math.random()*uiCfg.INTERVAL_JITTER_MS));

  fabBtn.onclick = ()=>{
    const open = panel.style.display !== 'block';
    panel.style.display = open ? 'block' : 'none';
    bubble.classList.remove('show');
    bubble.style.display = 'none';
  };
  close.onclick = ()=> panel.style.display = 'none';
}

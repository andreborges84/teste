// ---------------------- Build16: Nomear cálculo (modal) ----------------------
let _pendingCalcPayload = null;

function defaultCalcName(){
  const d = new Date();
  const dd = String(d.getDate()).padStart(2,'0');
  const mm = String(d.getMonth()+1).padStart(2,'0');
  const hh = String(d.getHours()).padStart(2,'0');
  const mi = String(d.getMinutes()).padStart(2,'0');
  return `Peça ${dd}/${mm} ${hh}:${mi}`;
}

function openNameModal(payload){
  _pendingCalcPayload = payload;
  const modal = $('nameModal');
  const inp = $('calcNameInput');
  if(!modal || !inp){
    finalizeCalcAndSave(payload, defaultCalcName());
    return;
  }
  inp.value = '';
  modal.style.display = 'flex';
  modal.setAttribute('aria-hidden','false');
  setTimeout(()=> inp.focus(), 50);
}


function cancelNameModal(){
  // fecha sem salvar (UX: X = cancelar)
  closeNameModal();
  _pendingCalcPayload = null;

}

function closeNameModal(){
  const modal = $('nameModal');
  if(!modal) return;
  modal.style.display = 'none';
  modal.setAttribute('aria-hidden','true');
}

function setupNameModal(){
  const modal = $('nameModal');
  if(!modal) return;

  const proceed = (name)=>{
    const p = _pendingCalcPayload;
    closeNameModal();
    if(p) finalizeCalcAndSave(p, name || defaultCalcName());
    _pendingCalcPayload = null;
  };

  $('btnNameClose')?.addEventListener('click', ()=>{ cancelNameModal(); });
  $('btnNameCancel')?.addEventListener('click', ()=>{ cancelNameModal(); });
  $('btnNameSkip')?.addEventListener('click', ()=> proceed(defaultCalcName()));
  $('btnNameSave')?.addEventListener('click', ()=>{
    const name = ($('calcNameInput')?.value || '').trim();
    proceed(name || defaultCalcName());
  });

  modal.addEventListener('click', (e)=>{
    if(e.target?.id === 'nameModal') cancelNameModal();
  });
}

// finalize: aplica nome e salva no histórico
function finalizeCalcAndSave(payload, name){
  payload = payload || {};
  payload.name = String(name || '').trim() || defaultCalcName();
  pushHistoryEntry(payload);
}

function initHistory(){
  setupTooltips();

  // Build15: fechar detalhe
  $('btnCloseDetail')?.addEventListener('click', ()=>{
    const c = $('hDetailCard');
    if(c) c.style.display='none';
    currentDetailId = null;
  });

  const btnOpt = $('btnOptions');
  const menu = $('optionsMenu');
  const toggleMenu = ()=>{
    if(!menu) return;
    const opening = !menu.classList.contains('open');
    if(opening){
      menu.classList.add('open');
      menu.setAttribute('aria-hidden','false');
      // posiciona colado ao botão ⚙️
      requestAnimationFrame(()=>{
        const r = btnOpt.getBoundingClientRect();
        const mw = menu.offsetWidth || 260;
        let left = r.left;
        let top  = r.bottom + 8;

        // mantém dentro da viewport
        const pad = 8;
        if(left + mw > window.innerWidth - pad) left = Math.max(pad, window.innerWidth - mw - pad);
        if(top + menu.offsetHeight > window.innerHeight - pad) top = Math.max(pad, r.top - menu.offsetHeight - 8);

        menu.style.left = left + 'px';
        menu.style.top  = top + 'px';
      });
    } else {
      menu.classList.remove('open');
      menu.setAttribute('aria-hidden','true');
    }
  };
  if(btnOpt && menu){
    btnOpt.addEventListener('click', (e)=>{ e.preventDefault(); toggleMenu(); });
    document.addEventListener('click', (e)=>{
      if(!menu.classList.contains('open')) return;
      if(e.target===btnOpt || menu.contains(e.target)) return;
      menu.classList.remove('open');
      menu.setAttribute('aria-hidden','true');
    });
  }

  const clearHistory = ()=>{
    if(!confirm('Limpar todo o histórico de cálculos deste dispositivo?')) return;
    localStorage.removeItem(LS_HISTORY);
    toast('Histórico limpo.');
    renderHistory();
  };
  const resetPresets = ()=>{
    if(!confirm('Restaurar padrões (energia/máquinas/filamentos)?\nIsso apaga apenas suas alterações.')) return;
    clearOverrides();
    toast('Presets restaurados.');
  };
  const clearAllUser = ()=>{
    if(!confirm('Apagar TUDO do usuário neste dispositivo?\nIsso remove histórico, itens criados e alterações nos presets.')) return;
    localStorage.removeItem(LS_HISTORY);
    localStorage.removeItem(LS_USER_DB);
    localStorage.removeItem('ag3d_draft_v1');
    clearOverrides();
    toast('Dados do usuário apagados.');
    renderHistory();
  };

  $('optClearHistory')?.addEventListener('click', ()=>{ menu?.classList.remove('open'); clearHistory(); });
  $('optResetPresets')?.addEventListener('click', ()=>{ menu?.classList.remove('open'); resetPresets(); });
  $('optClearAll')?.addEventListener('click', ()=>{ menu?.classList.remove('open'); clearAllUser(); });

  $('hSearch')?.addEventListener('input', renderHistory);
  $('hFilter')?.addEventListener('change', renderHistory);
  $('dateFrom')?.addEventListener('change', renderHistory);
  $('dateTo')?.addEventListener('change', renderHistory);
  if(typeof bindHistoryFilters === 'function') bindHistoryFilters();
  renderHistory();

  $('btnDelCalcTop')?.addEventListener('click', ()=>{
    if(!currentDetailId) return;
    if(!confirm('Apagar este cálculo do histórico?')) return;
    const hist = getHistory().filter(h=> h.id !== currentDetailId);
    setHistory(hist);
    toast('Apagado 🗑️');
    const c = $('hDetailCard'); if(c) c.style.display='none';
    currentDetailId = null;
    renderHistory();
  });

  $('btnPdfHist')?.addEventListener('click', ()=>{
    if(!currentDetailId) return;
    const h = getHistory().find(x=> x.id === currentDetailId);
    if(!h) return;
    gerarPDFHistorico(h, "controle");
  });
}

document.addEventListener('DOMContentLoaded', ()=>{
  const page = document.body?.dataset?.page;
  if(page === 'calc') initCalc();
  if(page === 'history') initHistory();
});

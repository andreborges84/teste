// ---------------------- Init ----------------------
function initCalc(){
  renderCategory('estados','lEst','vEstDisplay');
  renderCategory('maquinas','lMaq','vMaqDisplay');
  renderCategory('filamentos','lFil','vFilDisplay');

  // Build28
  guardCommonNumberInputs();

  $('btnAddEst').onclick = ()=> openModal('estados','add');
  $('btnAddMaq').onclick = ()=> openModal('maquinas','add');
  $('btnAddFil').onclick = ()=> openModal('filamentos','add');

  $('btnEditEst').onclick = ()=> openModal('estados','edit');
  $('btnEditMaq').onclick = ()=> openModal('maquinas','edit');
  $('btnEditFil').onclick = ()=> openModal('filamentos','edit');

  $('btnDelEst').onclick = ()=> deleteSelected('estados');
  $('btnDelMaq').onclick = ()=> deleteSelected('maquinas');
  $('btnDelFil').onclick = ()=> deleteSelected('filamentos');

  // Build09: botão manual removido (evita duplicidade com Modelos)
  const _btnAddInsumo = $('btnAddInsumo');
  if(_btnAddInsumo) _btnAddInsumo.onclick = ()=> addInsumoRow();

  // V2_BUILD05 - Modelos de insumos (biblioteca editável)
  setupExtraTemplatesUI();
  // Build14: Ajuste comercial + modal de PDF
  setupCommercialAdjustUI();
  setupPdfModalUI();


  // Build38 - manter insumos 'por peça' sincronizados com qtdPecas
  $('qtdPecas')?.addEventListener('input', syncUnitInsumosToQtdPecas);

  // --- Alterações não salvas (UX mínima) ---
  let __ag3dDirty = false;
  const setDirty = (v)=>{
    __ag3dDirty = !!v;
    const badge = $('unsavedBadge');
    if(!badge) return;
    badge.style.display = __ag3dDirty ? 'block' : 'none';
    const btnSave = $('btnSalvarHistorico');
    if(btnSave) btnSave.disabled = __ag3dDirty || !window.__ag3dLastCalcPayload;
  };

  // Marcar como "não salvo" quando o usuário altera qualquer campo de entrada
  const onUserChange = (e)=>{
    const t = e.target;
    if(!t) return;
    // ignora cliques/botoes/resultados
    if(t.tagName === 'BUTTON') return;
    if((t.id||'').startsWith('res')) return;
    setDirty(true);
  };
  document.addEventListener('input', onUserChange, true);
  document.addEventListener('change', onUserChange, true);


  $('btnCalcular').onclick = ()=>{ calcular(); setDirty(false); };
  $('btnNovo').onclick = ()=>{ novoCalculo(); setDirty(false); };
  $('btnPDF').onclick = ()=> openPdfModalForCurrent();
  $('btnSalvarHistorico')?.addEventListener('click', ()=>{
    if(!$('btnSalvarHistorico') || $('btnSalvarHistorico').disabled) return;
    const p = window.__ag3dLastCalcPayload;
    if(!p){ toast('Calcule antes de salvar.'); return; }
    // abre modal de nome (salvar com/sem nome)
    openNameModal(p);
  });


  $('mCancelar').onclick = closeModal;
  $('mSalvar').onclick = saveModal;

  // close modal on backdrop click
  $('modal')?.addEventListener('click', (e)=>{
    if(e.target?.id === 'modal') closeModal();
  });

  setupDrawer();
  setupTooltips();
  setupNameModal();
  setupFAB();
  loadDraftIfAny();
}

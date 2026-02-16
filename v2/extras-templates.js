// ---------------------- Extras Templates (Modelos de insumos) ----------------------
const LS_EXTRA_TEMPLATES = 'AG3D_V2_EXTRA_TEMPLATES';

function seedExtraTemplates(){
  const raw = localStorage.getItem(LS_EXTRA_TEMPLATES);
  if(raw) return;
  const seeded = [
    {id:'EXT_argola', name:'Argola de chaveiro', value:0.59, perPiece:true},
    {id:'EXT_corrente', name:'Corrente curta (5cm)', value:0.40, perPiece:true},
    {id:'EXT_mosquetao', name:'Mosquetão pequeno', value:1.50, perPiece:true},
    {id:'EXT_pitao', name:'Pitão pequeno (olho)', value:0.25, perPiece:true},
    {id:'EXT_parafuso', name:'Parafuso pequeno', value:0.15, perPiece:true},
    {id:'EXT_ima', name:'Ímã pequeno (ex: 5x3)', value:0.60, perPiece:true},
    {id:'EXT_fita', name:'Fita dupla face (uso por peça)', value:0.20, perPiece:true},
    {id:'EXT_cola', name:'Cola instantânea (uso por peça)', value:0.15, perPiece:true},
    {id:'EXT_lixa', name:'Lixa (uso por peça)', value:0.10, perPiece:true},
    {id:'EXT_saquinho', name:'Saquinho / embalagem simples', value:0.20, perPiece:true},
    {id:'EXT_emb_lote', name:'Embalagem (lote/kit)', value:1.00, perPiece:false},
  ];
  localStorage.setItem(LS_EXTRA_TEMPLATES, JSON.stringify(seeded));
}

function loadExtraTemplates(){
  seedExtraTemplates();
  const raw = localStorage.getItem(LS_EXTRA_TEMPLATES);
  try{
    const arr = JSON.parse(raw || '[]');
    return Array.isArray(arr) ? arr : [];
  }catch(e){
    return [];
  }
}

function saveExtraTemplates(arr){
  localStorage.setItem(LS_EXTRA_TEMPLATES, JSON.stringify(arr));
}

function findTplById(arr, id){
  return arr.find(t => t.id === id) || null;
}

function renderExtraTplSelect(){
  const sel = $('lExtraTpl');
  const disp = $('vExtraTplDisplay');
  if(!sel) return;
  const templates = loadExtraTemplates();
  const prev = sel.value;

  sel.innerHTML = '';
  templates.forEach(t => {
    const o = document.createElement('option');
    o.value = t.id;
    o.textContent = t.name;
    o.dataset.value = String(t.value);
    o.dataset.perpiece = t.perPiece ? '1' : '0';
    sel.appendChild(o);
  });

  if(prev && [...sel.options].some(o => o.value === prev)) sel.value = prev;
  else sel.value = sel.options?.[0]?.value || '';

  const updateDisp = ()=>{
    const opt = sel.selectedOptions?.[0];
    if(!opt){ disp && (disp.textContent = '—'); return; }
    const v = num(opt.dataset.value);
    const per = opt.dataset.perpiece === '1';
    const suf = per ? 'por peça' : 'por lote';
    disp && (disp.textContent = `${money(v)} / un • ${suf}`.replace('R$','R$ '));
  };

  sel.onchange = updateDisp;
  updateDisp();
}

// ---------------------- Build08: modal interno (sem prompt/confirm do navegador) ----------------------
let _extraTplModalResolve = null;
let _extraTplModalMode = 'edit'; // edit | delete

function openExtraTplModal({mode, title, name, value, perPiece, okText}){
  const modal = $('extraTplModal');
  if(!modal) return Promise.resolve(null);

  _extraTplModalMode = mode || 'edit';
  const titleEl = $('extraTplModalTitle');
  if(titleEl) titleEl.textContent = title || 'Modelo de insumo';

  const bodyEdit = $('extraTplBodyEdit');
  const bodyDel  = $('extraTplBodyDelete');
  if(bodyEdit) bodyEdit.style.display = (_extraTplModalMode === 'delete') ? 'none' : 'flex';
  if(bodyDel)  bodyDel.style.display  = (_extraTplModalMode === 'delete') ? 'flex' : 'none';

  const btnOk = $('btnExtraTplOk');
  if(btnOk) btnOk.textContent = okText || (_extraTplModalMode === 'delete' ? 'Excluir' : 'Salvar');

  const inpName = $('extraTplName');
  const inpVal  = $('extraTplValue');
  const chkPP   = $('extraTplPerPiece');

  if(inpName) inpName.value = String(name ?? '');
  if(inpVal)  inpVal.value  = (value ?? '') === '' ? '' : String(value);
  if(chkPP)   chkPP.checked = !!perPiece;

  const delText = $('extraTplDeleteText');
  if(delText && _extraTplModalMode === 'delete'){
    const safeName = String(name || '').trim() || 'este modelo';
    delText.textContent = `Apagar “${safeName}”?`;
  }

  modal.style.display = 'flex';
  modal.setAttribute('aria-hidden','false');
  setTimeout(()=>{
    if(_extraTplModalMode !== 'delete') inpName?.focus?.();
    else btnOk?.focus?.();
  }, 50);

  return new Promise((resolve)=>{ _extraTplModalResolve = resolve; });
}

function closeExtraTplModal(result){
  const modal = $('extraTplModal');
  if(!modal) return;
  modal.style.display = 'none';
  modal.setAttribute('aria-hidden','true');
  const r = _extraTplModalResolve;
  _extraTplModalResolve = null;
  if(typeof r === 'function') r(result ?? null);
}

function setupExtraTplModal(){
  const modal = $('extraTplModal');
  if(!modal) return;

  const cancel = ()=> closeExtraTplModal(null);
  $('btnExtraTplClose')?.addEventListener('click', cancel);
  $('btnExtraTplCancel')?.addEventListener('click', cancel);

  $('btnExtraTplOk')?.addEventListener('click', ()=>{
    if(_extraTplModalMode === 'delete') return closeExtraTplModal({ok:true});
    const name = ($('extraTplName')?.value || '').trim();
    const value = num($('extraTplValue')?.value || 0);
    const perPiece = !!$('extraTplPerPiece')?.checked;
    closeExtraTplModal({ok:true, name, value, perPiece});
  });

  modal.addEventListener('click', (e)=>{ if(e.target?.id === 'extraTplModal') cancel(); });
}

function setupExtraTemplatesUI(){
  const sel = $('lExtraTpl');
  if(!sel) return;

  setupExtraTplModal();

  renderExtraTplSelect();

  $('btnAddExtraTpl').onclick = ()=>{
    openExtraTplModal({
      mode:'edit',
      title:'Criar modelo de insumo',
      name:'',
      value:'',
      perPiece:true,
      okText:'Criar'
    }).then((r)=>{
      if(!r?.ok) return;
      const name = String(r.name || '').trim();
      if(!name){ toast('Informe um nome para o modelo.'); return; }
      const value = isFinite(r.value) ? r.value : 0;
      const perPiece = !!r.perPiece;
      const templates = loadExtraTemplates();
      const id = 'EXT_U_' + uid();
      templates.push({id, name, value, perPiece});
      saveExtraTemplates(templates);
      renderExtraTplSelect();
      sel.value = id;
      sel.dispatchEvent(new Event('change'));
    });
  };

  $('btnEditExtraTpl').onclick = ()=>{
    const id = sel.value;
    if(!id) return toast('Selecione um modelo para editar.');
    const templates = loadExtraTemplates();
    const t = findTplById(templates, id);
    if(!t) return;
    openExtraTplModal({
      mode:'edit',
      title:'Editar modelo de insumo',
      name:t.name,
      value:t.value,
      perPiece:!!t.perPiece,
      okText:'Salvar'
    }).then((r)=>{
      if(!r?.ok) return;
      const name = String(r.name || '').trim();
      if(!name){ toast('Nome inválido.'); return; }
      t.name = name;
      t.value = isFinite(r.value) ? r.value : 0;
      t.perPiece = !!r.perPiece;
      saveExtraTemplates(templates);
      renderExtraTplSelect();
      sel.value = id;
      sel.dispatchEvent(new Event('change'));
    });
  };

  $('btnDelExtraTpl').onclick = ()=>{
    const id = sel.value;
    if(!id) return toast('Selecione um modelo para apagar.');
    const templates = loadExtraTemplates();
    const t = findTplById(templates, id);
    if(!t) return;
    openExtraTplModal({mode:'delete', title:'Apagar modelo', name:t.name, okText:'Excluir'}).then((r)=>{
      if(!r?.ok) return;
      const next = templates.filter(x => x.id !== id);
      saveExtraTemplates(next);
      renderExtraTplSelect();
      toast('Modelo apagado 🗑️');
    });
  };

  $('btnInsertExtraTpl').onclick = ()=>{
    const id = sel.value;
    if(!id) return toast('Selecione um modelo para adicionar.');
    const templates = loadExtraTemplates();
    const t = findTplById(templates, id);
    if(!t) return;
    addInsumoRow({name:t.name, value:t.value, qty:1, perPiece: !!t.perPiece});
    // foca no último insumo adicionado para facilitar editar
    const wrap = $('insumosWrap');
    const last = wrap?.querySelector?.('.insumo:last-child .iNome');
    last?.focus?.();
  };
}

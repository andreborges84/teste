// ---------------------- Modal add/edit/delete (user only) ----------------------
let modalState = {open:false, category:null, mode:'add', id:null, locked:false};

function openModal(category, mode){
  modalState = {open:true, category, mode, id:null, locked:false};
  $('modal').classList.add('open');

  const title = (mode==='add') ? 'Adicionar' : 'Editar';
  $('modalTitle').textContent = `${title} • ${labelCat(category)}`;

  const help = $('mHelp');
  help.textContent =
    category==='estados' ? 'Valor = tarifa em R$/kWh' :
    category==='maquinas' ? 'Valor = potência média em W' :
    'Valor = preço em R$/kg';

  $('mNome').value = '';
  $('mValor').value = '';
  $('mNome').disabled = false;
  $('mNome').title = '';

  // placeholders por categoria
  const ph = {
    estados: 'Ex: 0.95 (R$/kWh)',
    maquinas: 'Ex: 250 (W)',
    filamentos: 'Ex: 110 (R$/kg)'
  };
  $('mNome').placeholder = labelCat(category);
  $('mValor').placeholder = ph[category] || 'Valor';

  if(mode==='edit'){
    const sel = $(selId(category));
    const id = sel?.value;
    const all = getAll(category);
    const picked = all.find(x => x.id === id);
    if(!picked){
      toast('Item não encontrado.');
      closeModal();
      return;
    }
    modalState.id = id;
    modalState.locked = !!picked.locked;
    $('mNome').value = picked.name || '';
    $('mValor').value = String(picked.value ?? '');

    if(modalState.locked){
      $('mNome').disabled = true;
      $('mNome').title = 'Preset base (blindado). Você pode ajustar apenas o valor neste dispositivo.';
    }
  }
}
function closeModal(){
  $('modal')?.classList.remove('open');
  modalState.open = false;
}
function labelCat(category){
  if(category==='estados') return 'Estado';
  if(category==='maquinas') return 'Impressora';
  return 'Filamento';
}
function selId(category){
function placeholderForCat(cat){
  if(cat==='estados') return 'Ex: CEMIG Residencial';
  if(cat==='maquinas') return 'Ex: BambuLab A1';
  if(cat==='filamentos') return 'Ex: Masterprint PLA';
  return 'Ex: Item';
}

  if(category==='estados') return 'lEst';
  if(category==='maquinas') return 'lMaq';
  return 'lFil';
}
function saveModal(){
  const cat = modalState.category;
  if(!cat) return;

  const name = $('mNome').value.trim();
  const value = num($('mValor').value);

  if(!isFinite(value) || value<=0){ toast('Informe um valor válido.'); return; }

  // LOCKED: salva override por dispositivo (não mexe no banco base)
  if(modalState.mode==='edit' && modalState.locked){
    const o = getOverrides();
    if(!o[cat] || typeof o[cat] !== 'object') o[cat] = {};
    o[cat][modalState.id] = value;
    setOverrides(o);

    // re-render categoria (mantém seleção pelo id)
    if(cat==='estados') renderCategory('estados', 'lEst', 'vEstDisplay');
    if(cat==='maquinas') renderCategory('maquinas', 'lMaq', 'vMaqDisplay');
    if(cat==='filamentos') renderCategory('filamentos', 'lFil', 'vFilDisplay');

    closeModal();
    toast('Salvo ✅');
    return;
  }

  if(!name){ toast('Informe um nome.'); return; }

  const db = getUserDB();
  if(modalState.mode==='add'){
    // Build26: ao criar, selecionar automaticamente o item recém-criado
    const newId = 'U_'+uid();
    db[cat].push({id:newId, name, value});
    setUserDB(db);

    // re-render e força seleção no novo item
    if(cat==='estados'){
      renderCategory('estados', 'lEst', 'vEstDisplay');
      const sel = $('lEst'); if(sel){ sel.value = newId; updateDisplayFromSelect(sel, $('vEstDisplay'), 'estados'); sel.dispatchEvent(new Event('change')); }
    }
    if(cat==='maquinas'){
      renderCategory('maquinas', 'lMaq', 'vMaqDisplay');
      const sel = $('lMaq'); if(sel){ sel.value = newId; updateDisplayFromSelect(sel, $('vMaqDisplay'), 'maquinas'); sel.dispatchEvent(new Event('change')); }
    }
    if(cat==='filamentos'){
      renderCategory('filamentos', 'lFil', 'vFilDisplay');
      const sel = $('lFil'); if(sel){ sel.value = newId; updateDisplayFromSelect(sel, $('vFilDisplay'), 'filamentos'); sel.dispatchEvent(new Event('change')); }
    }

    closeModal();
    toast('Salvo ✅');
    return;
  } else {
    const idx = db[cat].findIndex(x => x.id === modalState.id);
    if(idx>=0){
      db[cat][idx] = {...db[cat][idx], name, value};
    } else {
      toast('Só dá para editar itens que você criou.');
      closeModal();
      return;
    }
  }
  setUserDB(db);

  // re-render
  if(cat==='estados') renderCategory('estados', 'lEst', 'vEstDisplay');
  if(cat==='maquinas') renderCategory('maquinas', 'lMaq', 'vMaqDisplay');
  if(cat==='filamentos') renderCategory('filamentos', 'lFil', 'vFilDisplay');

  closeModal();
  toast('Salvo ✅');
}
function deleteSelected(category){
  const sel = $(selId(category));
  const id = sel?.value;
  const opt = sel?.selectedOptions?.[0];
  const locked = opt?.dataset.locked === '1';

  if(locked){
    toast('Item padrão (blindado): não pode apagar aqui.');
    return;
  }

  const db = getUserDB();
  const before = db[category].length;
  db[category] = db[category].filter(x => x.id !== id);
  if(db[category].length === before){
    toast('Nada para apagar.');
    return;
  }
  setUserDB(db);
  toast('Apagado 🗑️');
  // Build26: re-render apenas a categoria afetada e força refresh do select
  if(category==='estados') renderCategory('estados','lEst','vEstDisplay');
  if(category==='maquinas') renderCategory('maquinas','lMaq','vMaqDisplay');
  if(category==='filamentos') renderCategory('filamentos','lFil','vFilDisplay');
  const s = $(selId(category));
  if(s){ s.dispatchEvent(new Event('change')); }
}

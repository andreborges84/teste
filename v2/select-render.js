// ---------------------- Select render ----------------------
function renderCategory(category, selectId, displayId){
  const sel = $(selectId);
  const disp = $(displayId);
  if(!sel) return;

  const prevValue = sel.value;
  const all = getAll(category);
  sel.innerHTML = '';
  all.forEach((it, idx)=>{
    const opt = document.createElement('option');
    opt.value = it.id;
    opt.textContent = it.name; // Build26: lista limpa (sem sufixo)
    opt.dataset.locked = it.locked ? '1' : '0';
    opt.dataset.value = String(it.value);
    sel.appendChild(opt);
  });
  // mantém seleção anterior quando possível
  if(prevValue && [...sel.options].some(o => o.value === prevValue)){
    sel.value = prevValue;
  } else {
    sel.selectedIndex = 0;
  }
  updateDisplayFromSelect(sel, disp, category);
  sel.onchange = () => updateDisplayFromSelect(sel, disp, category);

  // enable/disable edit/del based on locked selection
  const btnEdit = $(`btnEdit${cap(category)}`);
  const btnDel  = $(`btnDel${cap(category)}`);
  if(btnEdit && btnDel){
    const refreshBtns = ()=>{
      const opt = sel.selectedOptions?.[0];
      const locked = opt?.dataset.locked === '1';
      btnEdit.disabled = false;
      btnDel.disabled = locked;
    };
    refreshBtns();
    sel.addEventListener('change', refreshBtns);
  }
}
function cap(cat){
  if(cat==='estados') return 'Est';
  if(cat==='maquinas') return 'Maq';
  if(cat==='filamentos') return 'Fil';
  return cat;
}
function updateDisplayFromSelect(sel, disp, category){
  if(!sel || !disp) return;
  const opt = sel.selectedOptions?.[0];
  const v = num(opt?.dataset.value);
  if(category==='estados'){
    disp.textContent = `${money(v)}/kWh`.replace('R$','R$ ');
  } else if(category==='maquinas'){
    disp.textContent = `${Math.round(v)} W`;
  } else if(category==='filamentos'){
    disp.textContent = `${money(v)}/kg`.replace('R$','R$ ');
  }
}

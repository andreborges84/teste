// ---------------------- Insumos ----------------------
function addInsumoRow(data){
  const wrap = $('insumosWrap');
  if(!wrap) return;
  const row = document.createElement('div');
  row.className = 'insumo';

  row.innerHTML = `
    <input type="text" class="iNome" placeholder="Descrição (ex: Argola)" value="${escapeHtml(data?.name||'')}" />
    <input type="number" class="iValor" inputmode="decimal" placeholder="R$/un" value="${data?.value ?? ''}" />
    <input type="number" class="iQtd" inputmode="numeric" placeholder="Qtd" value="${data?.qty ?? ''}" />
    <label class="iPerPiece" title="Se marcado, a quantidade deve ser igual à Qtd de peças">
      <input type="checkbox" class="iUnit chk" ${data?.perPiece ? 'checked' : ''} />
      <span>por peça</span>
    </label>
    <button class="rm" title="Remover">✕</button>
  `;
  // Build28: bloqueia notação científica em inputs dinâmicos
  guardNumberInput(row.querySelector('.iValor'));
  guardNumberInput(row.querySelector('.iQtd'));
  row.querySelector('.rm').onclick = ()=> row.remove();

  // Build38 - "por peça": sincroniza Qtd com Qtd de peças (qtdPecas)
  const qtyEl = row.querySelector('.iQtd');
  const unitCb = row.querySelector('.iUnit');
  const syncQty = ()=>{
    const master = getQtdPecasMaster();
    if(master) qtyEl.value = master;
  };
  const applyUnitState = ()=>{
    if(unitCb?.checked){
      syncQty();
      qtyEl.disabled = true;
      qtyEl.classList.add('locked');
    }else{
      qtyEl.disabled = false;
      qtyEl.classList.remove('locked');
    }
  };
  unitCb?.addEventListener('change', applyUnitState);
  applyUnitState();
  wrap.appendChild(row);
}
function escapeHtml(s){
  return String(s)
    .replaceAll('&','&amp;')
    .replaceAll('<','&lt;')
    .replaceAll('>','&gt;')
    .replaceAll('"','&quot;')
    .replaceAll("'","&#039;");
}

function getQtdPecasMaster(){
  const v = Math.round(num($('qtdPecas')?.value));
  return (v && v > 0) ? v : 0;
}
// Atualiza todas as linhas marcadas como "por peça"
function syncUnitInsumosToQtdPecas(){
  const master = getQtdPecasMaster();
  if(!master) return;
  const wrap = $('insumosWrap');
  if(!wrap) return;
  wrap.querySelectorAll('.insumo').forEach(r=>{
    const unitCb = r.querySelector('.iUnit');
    const qtyEl = r.querySelector('.iQtd');
    if(unitCb?.checked && qtyEl){
      qtyEl.value = master;
      // mantém travado quando estiver em modo "por peça"
      qtyEl.disabled = true;
      qtyEl.classList.add('locked');
    }
  });
}

function sumInsumos(){
  const wrap = $('insumosWrap');
  if(!wrap) return 0;
  let total = 0;
  wrap.querySelectorAll('.insumo').forEach(r=>{
    const v = num(r.querySelector('.iValor')?.value);
    const q = num(r.querySelector('.iQtd')?.value);
    total += v * q;
  });
  return total;
}

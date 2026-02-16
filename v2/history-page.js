
// ---------------------- History page ----------------------
let _openAccordionId = null;

function getOutVendaTotal(out){
  out = out || {};
  const v = out.vendaTotal_final ?? out.vendaTotal ?? out.vendaTotal_auto ?? 0;
  return Number(v) || 0;
}
function getOutLucroAbs(out){
  out = out || {};
  const v = out.lucroAbs_final ?? out.lucroAbs ?? out.lucroAbs_auto ?? 0;
  return Number(v) || 0;
}
function getOutMargemPct(out){
  out = out || {};
  const v = (out.margemPct_final!=='' && out.margemPct_final!==null && out.margemPct_final!==undefined)
    ? out.margemPct_final
    : (out.margemPct ?? out.margemPct_auto ?? '');
  const n = Number(v);
  return isFinite(n) ? n : 0;
}


function renderHistory(){
  const list = $('hList');
  if(!list) return;

  const hist = getHistory();
  const search = ($('hSearch')?.value || '').toLowerCase();
  const dateFrom = $('dateFrom')?.value;
  const dateTo = $('dateTo')?.value;
  const filter = $('hFilter')?.value || 'all';

  const nowKey = currentMonthKey(Date.now());
  const filtered = hist.filter(h=>{
    const dt = new Date(h.ts);
    const key = currentMonthKey(h.ts);
    if(filter==='month' && key !== nowKey) return false;
    if(filter==='last7'){
      const now = Date.now();
      const start = now - (7*24*60*60*1000);
      if(h.ts < start) return false;
    }
    const s = `${dt.toLocaleString('pt-BR')} ${h.name||''} ${h.input.estado} ${h.input.maquina} ${h.input.filamento}`.toLowerCase();
    if(search && !s.includes(search)) return false;
    if(dateFrom){
      const df=new Date(dateFrom);
      if(new Date(h.ts) < df) return false;
    }
    if(dateTo){
      const dtEnd=new Date(dateTo);
      dtEnd.setHours(23,59,59,999);
      if(new Date(h.ts) > dtEnd) return false;
    }
    return true;
  });

  list.innerHTML = '';
  filtered.forEach(h=>{
    const dt = new Date(h.ts);
    const wrap = document.createElement('div');
    wrap.className='hitem';
    wrap.setAttribute('data-id', h.id);

    const insTxt = formatInsumosSummary(h?.input?.insumos);

    const title = ((h.name && String(h.name).trim()) ? h.name : (h.input.qtd + ' peça(s) • ' + Number(h.input.pesoTotal||0).toFixed(1) + 'g'));
    const sub = `${escapeHtml(h.input.estado)} • ${escapeHtml(h.input.maquina)}${(h.name && String(h.name).trim()) ? (' • ' + h.input.qtd + ' peça(s) • ' + Number(h.input.pesoTotal||0).toFixed(1) + 'g') : ''}`;
    const safeTitle = (typeof escapeHtml==='function') ? escapeHtml(title) : String(title);
    const safeSub = (typeof escapeHtml==='function') ? escapeHtml(sub) : String(sub);
    const safeInsTxt = (typeof escapeHtml==='function') ? escapeHtml(insTxt) : String(insTxt);

    // header
    wrap.innerHTML = `
      <div class="hmeta"><span>${dt.toLocaleString('pt-BR')}</span><span>${money(getOutVendaTotal(h.out))}</span></div>
      <div class="htitle" style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
        <span>${safeTitle}</span>
        <button class="btn-primary" data-act="toggle" type="button" style="padding:8px 10px;font-size:13px;">Detalhar</button>
      </div>
      <div class="subhint">${safeSub}</div>
      ${insTxt ? `<div class="subhint" style="margin-top:6px;">${safeInsTxt}</div>` : ''}
      <div class="hacc" data-acc="1" style="display:none;margin-top:10px;"></div>
    `;

    // actions
    const btnToggle = wrap.querySelector('[data-act="toggle"]');
    btnToggle.addEventListener('click', (ev)=>{
      ev.preventDefault();
      ev.stopPropagation();
      toggleAccordion(wrap, h);
    });

    // Permite clicar no card inteiro para detalhar (exceto em botões)
    wrap.addEventListener('click', (ev)=>{
      const t = ev.target;
      if(!t) return;
      if(t.closest('button')) return;
      toggleAccordion(wrap, h);
    });

    list.appendChild(wrap);
  });

  renderMonthDashboard(hist);
}

// UI helpers
function bindHistoryFilters(){
  const btn = $('btnClearFilters');
  if(btn){
    btn.addEventListener('click', (ev)=>{
      ev.preventDefault();
      if($('hSearch')) $('hSearch').value='';
      if($('hFilter')) $('hFilter').value='all';
      if($('dateFrom')) $('dateFrom').value='';
      if($('dateTo')) $('dateTo').value='';
      renderHistory();
    });
  }
}

function toggleAccordion(itemEl, h){
  const id = h.id;
  // close any other open
  if(_openAccordionId && _openAccordionId !== id){
    const prev = document.querySelector(`.hitem[data-id="${_openAccordionId}"]`);
    if(prev){
      const prevAcc = prev.querySelector('[data-acc="1"]');
      if(prevAcc) prevAcc.style.display='none';
      const prevBtn = prev.querySelector('[data-act="toggle"]');
      if(prevBtn) prevBtn.textContent = 'Detalhar';
    }
  }

  const acc = itemEl.querySelector('[data-acc="1"]');
  const btn = itemEl.querySelector('[data-act="toggle"]');
  const isOpen = acc && acc.style.display !== 'none';

  if(isOpen){
    acc.style.display='none';
    if(btn) btn.textContent = 'Detalhar';
    _openAccordionId = null;
    return;
  }

  // open
  _openAccordionId = id;
  if(btn) btn.textContent = '✕';

  const detInsumos = buildInsumosDetailHtml(h?.input?.insumos);
  acc.innerHTML = `
    <div class="summary">
      <div class="rowline"><span>Data</span><span>${new Date(h.ts).toLocaleString('pt-BR')}</span></div>
      <div class="rowline"><span>Estado</span><span>${escapeHtml(h.input.estado)}</span></div>
      <div class="rowline"><span>Máquina</span><span>${escapeHtml(h.input.maquina)}</span></div>
      <div class="rowline"><span>Filamento</span><span>${escapeHtml(h.input.filamento)}</span></div>
      <div class="sep"></div>
      <div class="rowline"><span>Energia</span><span>${money(h.out.energia)}</span></div>
      <div class="rowline"><span>Manutenção</span><span>${money(h.out.manutTotal)}</span></div>
      <div class="rowline"><span>Filamento</span><span>${money(h.out.filamento)}</span></div>
      <div class="rowline"><span>Insumos</span><span>${money(h.out.insumos)}</span></div>
      ${detInsumos}
      <div class="rowline strong"><span>Custo total</span><span>${money(h.out.custoTotal)}</span></div>
      <div class="rowline"><span>Venda total</span><span>${money(getOutVendaTotal(h.out))}</span></div>
      <div class="rowline"><span>Lucro</span><span>${money(getOutLucroAbs(h.out))}</span></div>
      <div class="sep"></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">
        <button class="btn-primary" data-act="dup" type="button">Duplicar para Calculadora</button>
        <button class="btn-primary" data-act="pdf_ctrl" type="button">PDF Controle</button>
        <button class="btn-primary" data-act="pdf_cli" type="button">PDF Cliente</button>
        <button class="btn-primary" data-act="del" type="button">Apagar</button>
      </div>
    </div>
  `;
  acc.style.display='block';

  acc.querySelector('[data-act="dup"]').onclick = ()=> duplicateToCalc(h);
  acc.querySelector('[data-act="pdf_ctrl"]').onclick = ()=> gerarPDFHistorico(h, "controle");
  acc.querySelector('[data-act="pdf_cli"]').onclick = ()=> gerarPDFHistorico(h, "cliente");
  acc.querySelector('[data-act="del"]').onclick = ()=> deleteHistory(h.id);

  // keep item in view without jumping to bottom
  itemEl.scrollIntoView({behavior:'smooth', block:'nearest'});
}

function formatInsumosSummary(insumosRaw){
  const ins = sanitizeInsumos(insumosRaw || []) || [];
  if(!ins.length) return '';

  const nameCounts = {};
  ins.forEach(i=>{
    const base = String(i.name||'Insumo').trim() || 'Insumo';
    nameCounts[base] = (nameCounts[base]||0) + 1;
  });
  const nameSeen = {};
  const parts = [];
  ins.forEach(i=>{
    const base = String(i.name||'Insumo').trim() || 'Insumo';
    nameSeen[base] = (nameSeen[base]||0) + 1;
    const displayName = (nameCounts[base] > 1) ? `${base} ${nameSeen[base]}` : base;
    const qty = Number(i.qty)||0;
    const val = Number(i.unit)||0;
    parts.push(`${(typeof escapeHtml==='function')?escapeHtml(displayName):displayName}: ${qty}×${money(val)}`);
  });

  // Limitar tamanho para não poluir a lista
  const joined = parts.join(' • ');
  return joined.length > 120 ? (joined.slice(0,117) + '…') : joined;
}
function renderMonthDashboard(hist){
  const dCount=$('dCount'); if(!dCount) return;
  const nowKey = currentMonthKey(Date.now());
  const month = hist.filter(h=> currentMonthKey(h.ts)===nowKey);
  const count = month.length;
  const venda = month.reduce((a,h)=>a+getOutVendaTotal(h.out),0);
  const lucro = month.reduce((a,h)=>a+getOutLucroAbs(h.out),0);
  const ticket = count ? (venda/count) : 0;
  $('dCount').textContent = String(count);
  $('dVenda').textContent = money(venda);
  $('dLucro').textContent = money(lucro);
  $('dTicket').textContent = money(ticket);
}


function buildInsumosDetailHtml(insumosRaw){
  const ins = sanitizeInsumos(insumosRaw || []) || [];
  if(!ins.length) return '';
  const nameCounts = {};
  ins.forEach(i=>{ nameCounts[i.name] = (nameCounts[i.name]||0) + 1; });
  const nameSeen = {};
  const rows = ins.map(i=>{
    nameSeen[i.name] = (nameSeen[i.name]||0) + 1;
    const displayName = (nameCounts[i.name] > 1) ? `${i.name} ${nameSeen[i.name]}` : i.name;
    const total = (Number(i.qty)||0) * (Number(i.unit)||0);
    return `<div class="subhint">• ${escapeHtml(displayName)} (${Number(i.qty)||0} × ${money(Number(i.unit)||0)}) = ${money(total)}</div>`;
  }).join('');
  return `<div style="margin-top:6px;">${rows}</div>`;
}
function duplicateToCalc(h){
  // store "draft" for calculator
  localStorage.setItem(APP_CONFIG.STORAGE_KEYS.DRAFT, JSON.stringify(h.input));
  location.href = 'index.html';
}
function deleteHistory(id){
  const hist = getHistory();
  const next = hist.filter(h=>h.id!==id);
  setHistory(next);
  toast('Cálculo apagado.');
  renderHistory();
}

// Draft load on calc page
function loadDraftIfAny(){
  const raw = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.DRAFT);
  if(!raw) return;
  const d = safeJSONParse(raw, null);
  if(!d) return;
  localStorage.removeItem(APP_CONFIG.STORAGE_KEYS.DRAFT);

  // select matching options by text starts
  setSelectByPrefix('lEst', d.estado);
  setSelectByPrefix('lMaq', d.maquina);
  setSelectByPrefix('lFil', d.filamento);

  $('tempo').value = d.tempo ?? '';
  $('manutencao').value = d.manut ?? '';
  $('qtdPecas').value = d.qtd ?? '';
  $('pesoTotal').value = d.pesoTotal ?? '';
  $('lucro').value = d.lucroPct ?? '';

  $('insumosWrap').innerHTML='';
  const ins = sanitizeInsumos(d.insumos || []) || [];
  ins.forEach(i => addInsumoRow({ name: i.name, value: i.unit, qty: i.qty, perPiece: i.perPiece }));
}
function setSelectByPrefix(selId, text){
  const sel = $(selId);
  if(!sel || !text) return;
  const t = String(text).toLowerCase();
  const opts = Array.from(sel.options);
  const idx = opts.findIndex(o=> o.textContent.toLowerCase().startsWith(t));
  if(idx>=0) sel.selectedIndex=idx;
  sel.dispatchEvent(new Event('change'));
}

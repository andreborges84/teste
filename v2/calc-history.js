// ---------------------- Calculation + History ----------------------


// ---------------------- Build14: Ajuste comercial (venda final por TOTAL) ----------------------
function getAutoTotalsFromUI(){
  const card = $('resultadoCard');
  if(!card) return null;
  const custoTotal = Number(card.dataset.custoTotal||0);
  const lucroAbs = Number(card.dataset.lucroAbs||0);
  const auto = {
    custoTotal,
    pecaCount: Number(card.dataset.pecaCount||0),
    vendaTotal: Number(card.dataset.vendaTotal||0),
    vendaUn: Number(card.dataset.vendaUn||0),
    lucroAbs,
    // margem base (auto): lucroAbs/custoTotal
    margemPctBase: (custoTotal > 0) ? ((lucroAbs / custoTotal) * 100) : null,
  };
  return auto;
}

// ---------------------- RTesta: Resultado consolidado (base + final) ----------------------
function getAg3dResultState(){
  return window.__ag3dResultState || null;
}
function setAg3dResultState(st){
  window.__ag3dResultState = st;
  return st;
}
function buildFinalFromBase(base, adjust){
  const p = Math.max(1, Number(base.pecaCount||1));
  const custo = Number(base.custoTotal||0);
  let vendaTotalFinal = Number(base.vendaTotal||0);
  let mode = 'none';

  const raw = (adjust && typeof adjust.valueRaw === 'string') ? adjust.valueRaw.trim() : '';
  const has = raw !== '';
  const val = has ? Number(raw.replace(',','.')) : NaN;
  const kind = (adjust && adjust.kind) ? adjust.kind : 'total';

  if(has && !isNaN(val)){
    if(kind === 'peca'){
      vendaTotalFinal = val * p;
      mode = 'peca';
    }else{
      vendaTotalFinal = val;
      mode = 'total';
    }
  }

  const vendaUnFinal = vendaTotalFinal / p;
  const lucroAbsFinal = vendaTotalFinal - custo;
  const lucroUnFinal = lucroAbsFinal / p;

  let margemPctFinal = null;
  if(custo > 0){
    margemPctFinal = (lucroAbsFinal / custo) * 100;
  }

  return {
    ...base,
    vendaTotalFinal,
    vendaUnFinal,
    lucroAbsFinal,
    lucroUnFinal,
    margemPctFinal,
    hasOverride: (mode !== 'none'),
    adjustMode: mode,
    adjustKind: kind
  };
}

function renderResultFinalToUI(st){
  if(!st) return;

  // Totais de venda/lucro (sempre leem do FINAL)
  $('resVendaTotal').textContent = money(st.vendaTotalFinal);
  $('resVendaUn').textContent = money(st.vendaUnFinal);
  $('resLucroAbs').textContent = money(st.lucroAbsFinal);
  $('resLucroUn').textContent = money(st.lucroUnFinal);

  $('kpiLucro').textContent = money(st.lucroAbsFinal);
  $('kpiPrecoPeca').textContent = `Preço/peça: ${money(st.vendaUnFinal)}`;

  // Ajuste comercial: margem base como referência, margem final como principal
  const baseEl = $('comMargemBase');
  if(baseEl){
    baseEl.textContent = (st.margemPctBase===null || st.margemPctBase===undefined) ? '—' : `${formatNumberBR(Number(st.margemPctBase), 1)}%`;
  }
  const mEl = $('comMargem');
  const lEl = $('comLucro');
  if(mEl){
    mEl.textContent = (st.margemPctFinal===null) ? '—' : `${formatNumberBR(st.margemPctFinal, 1)}%`;
  }
  if(lEl){
    lEl.textContent = money(st.lucroAbsFinal);
  }

  // Exibe venda final aqui também para não exigir rolagem
  const vfT = $('comVendaFinalTotal');
  const vfU = $('comVendaFinalPeca');
  if(vfT) vfT.textContent = money(st.vendaTotalFinal);
  if(vfU) vfU.textContent = money(st.vendaUnFinal);


  // Hint (opcional): deixa claro o que está valendo
  const hint = $('comHint');
  if(hint){
    if(st.hasOverride){
      const base = money(Number(st.vendaTotal||0));
      hint.textContent = `Preço base (auto): ${base}. Ajuste aplicado.`;
    }else{
      hint.textContent = 'Se vazio, usa o preço automático.';
    }
  }

  // dataset para compatibilidade com partes legadas (PDF/histórico)
  const card = $('resultadoCard');
  if(card){
    card.dataset.custoTotal = String(st.custoTotal||0);
    card.dataset.pecaCount = String(st.pecaCount||1);
    card.dataset.vendaTotal = String(st.vendaTotal||0); // auto
    card.dataset.vendaUn = String(st.vendaUn||0);
    card.dataset.lucroAbs = String(st.lucroAbs||0);
    card.dataset.vendaTotalFinal = String(st.vendaTotalFinal||0);
    card.dataset.vendaUnFinal = String(st.vendaUnFinal||0);
    card.dataset.lucroAbsFinal = String(st.lucroAbsFinal||0);
    card.dataset.margemPctBase = (st.margemPctBase===null || st.margemPctBase===undefined) ? '' : String(st.margemPctBase);
    card.dataset.margemPctFinal = (st.margemPctFinal===null) ? '' : String(st.margemPctFinal);
    card.dataset.adjustMode = String(st.adjustMode||'none');
  }
}

function applyCommercialAdjustFromUI(){
  const card = $('resultadoCard');
  if(!card || card.style.display==='none') return;

  const prev = getAg3dResultState();
  const base = prev?.base || getAutoTotalsFromUI() || {custoTotal:0, pecaCount:1, vendaTotal:0, vendaUn:0, lucroAbs:0, lucroPct:0};

  const inp = $('comVendaTotal');
  const valueRaw = inp ? String(inp.value||'') : '';
  const kind = ($('comModePeca')?.checked) ? 'peca' : 'total';

  const final = buildFinalFromBase(base, { valueRaw, kind });
  const st = setAg3dResultState({ base, final });

  renderResultFinalToUI(final);

  // visual cue
  if(inp){
    const has = String(valueRaw||'').trim() !== '';
    inp.classList.toggle('is-valid', has);
  }
}

function setupCommercialAdjustUI(){
  const inp = $('comVendaTotal');
  const btn = $('btnToggleCom');
  const panel = $('comPanel');
  const finalRows = $('comFinalRows');

  function setPanel(open){
    if(!panel || !btn) return;
    panel.style.display = open ? 'block' : 'none';
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.textContent = open ? 'Ocultar ajuste' : 'Ajustar preço';
  }

  function syncFinalRowsVisibility(){
    if(!finalRows || !inp) return;
    const has = String(inp.value || '').trim() !== '';
    finalRows.style.display = has ? 'block' : 'none';
  }

  // Default: keep painel fechado para não confundir novato.
  // Se já houver valor salvo no input (ex: draft), abre automaticamente.
  if(inp && String(inp.value||'').trim() !== ''){
    setPanel(true);
  } else {
    setPanel(false);
  }
  syncFinalRowsVisibility();

  btn?.addEventListener('click', ()=>{
    const open = (panel?.style.display !== 'none');
    setPanel(!open);
  });

  if(inp){
    inp.addEventListener('input', ()=>{
      applyCommercialAdjustFromUI();
      syncFinalRowsVisibility();
      // Se o usuário começou a digitar, abre o painel automaticamente.
      if(panel && panel.style.display === 'none' && String(inp.value||'').trim() !== ''){
        setPanel(true);
      }
    });
  }

  $('comModeTotal')?.addEventListener('change', ()=>{ applyCommercialAdjustFromUI(); syncFinalRowsVisibility(); });
  $('comModePeca')?.addEventListener('change', ()=>{ applyCommercialAdjustFromUI(); syncFinalRowsVisibility(); });
}


// ---------------------- Build14: Modal do PDF (Cliente/Controle) ----------------------
let __ag3dPdfCtx = { kind: 'current', history: null };

function openPdfModalForCurrent(){
  __ag3dPdfCtx = { kind:'current', history:null };
  const m = $('pdfModal');
  if(!m){ gerarPDF('controle'); return; }
  m.style.display='flex';
  m.setAttribute('aria-hidden','false');
  document.body.classList.add('modal-open');
}

function closePdfModal(){
  const m = $('pdfModal');
  if(!m) return;
  m.style.display='none';
  m.setAttribute('aria-hidden','true');
  document.body.classList.remove('modal-open');
}

function setupPdfModalUI(){
  const m = $('pdfModal');
  if(!m) return;
  const close = ()=> closePdfModal();
  $('btnPdfClose')?.addEventListener('click', close);
  $('btnPdfCancel')?.addEventListener('click', close);
  m.addEventListener('click', (e)=>{
    if(e.target?.id === 'pdfModal') close();
  });

  $('btnPdfControle')?.addEventListener('click', ()=>{
    close();
    if(__ag3dPdfCtx.kind === 'history' && __ag3dPdfCtx.history){
      gerarPDFHistorico(__ag3dPdfCtx.history, 'controle');
    }else{
      gerarPDF('controle');
    }
  });
  $('btnPdfCliente')?.addEventListener('click', ()=>{
    close();
    if(__ag3dPdfCtx.kind === 'history' && __ag3dPdfCtx.history){
      gerarPDFHistorico(__ag3dPdfCtx.history, 'cliente');
    }else{
      gerarPDF('cliente');
    }
  });
}
function getHistory(){
  return safeJSONParse(localStorage.getItem(LS_HISTORY), []) || [];
}
function setHistory(arr){
  localStorage.setItem(LS_HISTORY, JSON.stringify(arr));
}
function pushHistoryEntry(item){
  const hist = getHistory();
  hist.unshift(item);
  setHistory(hist);

  // Build21: após salvar, exigir novo cálculo para salvar novamente (evita duplicatas acidentais)
  window.__ag3dLastCalcPayload = null;
  try{
    const btnSave = $('btnSalvarHistorico');
    if(btnSave) btnSave.disabled = true;
    const badge = $('unsavedBadge');
    if(badge) badge.style.display = 'none';
  }catch(e){}

  window.scrollTo({top: document.body.scrollHeight, behavior:'smooth'});
  toast('Salvo no histórico ✅');
}

function currentMonthKey(d){
  const dt = new Date(d);
  const y = dt.getFullYear();
  const m = String(dt.getMonth()+1).padStart(2,'0');
  return `${y}-${m}`;
}


// Build21: validação padronizada (banner no formulário)
function setFormError(msg){
  const el = $('formError');
  if(!el) return;
  if(msg){
    el.textContent = msg;
    el.style.display = 'block';
  }else{
    el.textContent = '';
    el.style.display = 'none';
  }
}

// Build21: payload calculado (prévia) para salvar depois
window.__ag3dLastCalcPayload = null;

function calcular(){
  setFormError('');
  const tempo = num($('tempo')?.value);
  const manut = num($('manutencao')?.value);
  const qtdRaw = Math.max(0, Math.floor(num($('qtdPecas')?.value)));
  const qtd = (qtdRaw > 0 ? qtdRaw : 1);
  const pesoTotal = num($('pesoTotal')?.value);
  const lucroPct = num($('lucro')?.value);

  const estOpt = $('lEst')?.selectedOptions?.[0];
  const maqOpt = $('lMaq')?.selectedOptions?.[0];
  const filOpt = $('lFil')?.selectedOptions?.[0];

  const kwh = num(estOpt?.dataset.value);
  const watts = num(maqOpt?.dataset.value);
  const rKg = num(filOpt?.dataset.value);

  if(tempo <= 0){ setFormError('Informe o tempo de impressão (h).'); $('tempo')?.focus(); return; }
  if(watts <= 0){ setFormError('Selecione uma impressora (W).'); $('lMaq')?.focus(); return; }
  if(pesoTotal <= 0){ setFormError('Informe o peso total (g).'); $('pesoTotal')?.focus(); return; }

  const energia = (watts/1000) * tempo * kwh;
  const manutTotal = tempo * manut;
  const filamento = (pesoTotal/1000) * rKg;
  const insumos = sumInsumos();

  const custoTotal = energia + manutTotal + filamento + insumos;
  const vendaTotal = custoTotal * (1 + (lucroPct/100));
  const lucroAbs = vendaTotal - custoTotal;

  const pecaCount = qtd > 0 ? qtd : 1;
  const pesoUn = pesoTotal / pecaCount;
  const vendaUn = vendaTotal / pecaCount;

  // UI result
  $('resultadoCard').style.display = 'block';
  $('btnNovo').style.display = 'inline-block';

  $('kpiLucro').textContent = money(lucroAbs);
  $('kpiPrecoPeca').textContent = `Preço/peça: ${money(vendaUn)}`;

  $('resQtd').textContent = String(pecaCount);
  $('resPesoTotal').textContent = `${pesoTotal.toFixed(1)} g`;
  $('resPesoUn').textContent = `${pesoUn.toFixed(1)} g`;

  $('resCustoFil').textContent = money(filamento);
  $('resCustoEne').textContent = money(energia);
  $('resCustoMan').textContent = money(manutTotal);
  $('resCustoIns').textContent = money(insumos);

  // Build43 (UX): mostrar detalhamento dos insumos no resumo (igual ao PDF)
  try{ renderInsumosResumoUI(); }catch(e){}

  $('resCustoTotal').textContent = money(custoTotal);
  $('resCustoUn').textContent = (pecaCount > 0) ? money(custoTotal / pecaCount) : '—';
  $('resVendaTotal').textContent = money(vendaTotal);
  $('resVendaUn').textContent = money(vendaUn);

  $('resLucroAbs').textContent = money(lucroAbs);
  $('resLucroUn').textContent = money(lucroAbs / Math.max(1, pecaCount));

  // RTesta: consolidar resultado (base + final) para evitar inconsistências (UI/PDF/Histórico)
  const base = {
    tempo, manut, pecaCount, pesoTotal, pesoUn, lucroPct,
    kwh, watts, rKg,
    energia, manutTotal, filamento, insumos,
    custoTotal,
    vendaTotal, vendaUn,
    lucroAbs,
    // margem base real (lucroAbs/custoTotal) — referência para ajuste comercial
    margemPctBase: (custoTotal > 0) ? ((lucroAbs / custoTotal) * 100) : null,
  };

  // Guarda estado base e aplica ajuste comercial (se houver)
  setAg3dResultState({ base, final: null });
  try{ applyCommercialAdjustFromUI(); }catch(e){
    // fallback: sem ajuste
    const final = buildFinalFromBase(base, { valueRaw:'', kind:'total' });
    setAg3dResultState({ base, final });
    renderResultFinalToUI(final);
  }

  // valores finais (comercial) consolidados
  const __st = getAg3dResultState();
  const __final = __st?.final || buildFinalFromBase(base, { valueRaw:'', kind:'total' });
  const vendaTotalFinal = Number(__final.vendaTotalFinal || vendaTotal);
  const vendaUnFinal = Number(__final.vendaUnFinal || vendaUn);
  const lucroAbsFinal = Number(__final.lucroAbsFinal || lucroAbs);
  const margemPctFinal = (__final.margemPctFinal===null || __final.margemPctFinal===undefined) ? '' : String(__final.margemPctFinal);
  const margemPctAuto = String(lucroPct || 0);
  const ajusteModo = String(__final.adjustMode || 'none');

const item = {
    id: 'H_'+uid(),
    ts: Date.now(),
    name: '',
    input: {
      estado: estOpt?.textContent || '',
      kwh,
      maquina: maqOpt?.textContent || '',
      watts,
      filamento: filOpt?.textContent || '',
      rKg,
      tempo,
      manut,
      qtd: pecaCount,
      pesoTotal,
      lucroPct,
      insumos: collectInsumos()
    },
    out: {
      energia, manutTotal, filamento, insumos, custoTotal, pesoUn,
      // campos "clássicos" (compatibilidade com histórico antigo/UI)
      vendaTotal: (ajusteModo !== 'none') ? vendaTotalFinal : vendaTotal,
      vendaUn:    (ajusteModo !== 'none') ? vendaUnFinal : vendaUn,
      lucroAbs:   (ajusteModo !== 'none') ? lucroAbsFinal : lucroAbs,
      // margem exibida: usa final quando existir, senão usa o % automático informado
      margemPct:  (ajusteModo !== 'none' && String(margemPctFinal).trim() !== '') ? Number(margemPctFinal) : Number(margemPctAuto),
      // margem base "real" (lucroAbs/custoTotal) — referência
      margemPctBase: base.margemPctBase,

      // campos detalhados (V2) — mantidos para evolução futura
      vendaTotal_auto: vendaTotal,
      vendaUn_auto: vendaUn,
      lucroAbs_auto: lucroAbs,
      margemPct_auto: margemPctAuto,

      ajusteModo,
      vendaTotal_final: vendaTotalFinal,
      vendaUn_final: vendaUnFinal,
      lucroAbs_final: lucroAbsFinal,
      margemPct_final: margemPctFinal
    }
  };

  // Build21: apenas calcula (prévia). Salvar é uma ação separada.
  window.__ag3dLastCalcPayload = item;
  try{ $('btnSalvarHistorico') && ($('btnSalvarHistorico').disabled = false); }catch(e){}
}

// Build43: Detalhamento dos insumos no resumo
function renderInsumosResumoUI(){
  const box = $('resInsumosDet');
  if(!box) return;
  const esc = (s)=> String(s)
    .replaceAll('&','&amp;')
    .replaceAll('<','&lt;')
    .replaceAll('>','&gt;')
    .replaceAll('"','&quot;')
    .replaceAll("'",'&#39;');
  const ins = collectInsumos();
  if(!ins || ins.length===0){
    box.style.display = 'none';
    box.innerHTML = '';
    return;
  }

  const nameCounts = {};
  ins.forEach(i=>{
    const base = String(i.name||'Insumo').trim() || 'Insumo';
    nameCounts[base] = (nameCounts[base]||0) + 1;
  });
  const nameSeen = {};
  const lines = [];
  ins.forEach(i=>{
    const base = String(i.name||'Insumo').trim() || 'Insumo';
    nameSeen[base] = (nameSeen[base]||0) + 1;
    const displayName = (nameCounts[base] > 1) ? `${base} ${nameSeen[base]}` : base;
    const qty = Number(i.qty)||0;
    const val = Number(i.value)||0;
    const total = qty * val;
    lines.push(`• ${esc(displayName)} (${qty} × ${money(val)}) = ${money(total)}`);
  });

  box.innerHTML = lines.join('<br>');
  box.style.display = 'block';
}
function collectInsumos(){
  const wrap = $('insumosWrap');
  if(!wrap) return [];
  const arr = [];
  wrap.querySelectorAll('.insumo').forEach(r=>{
    const rawName = r.querySelector('.iNome')?.value?.trim() || '';
    const value = num(r.querySelector('.iValor')?.value);
    const qty = num(r.querySelector('.iQtd')?.value);
    const perPiece = !!r.querySelector('.iUnit')?.checked;

    // Build39 (Bugfix): preservar insumos no histórico/duplicar mesmo sem nome.
    // Se o usuário preencheu valor/quantidade, salva com um nome padrão para evitar sumir no histórico.
    const hasNumbers = (value > 0) || (qty > 0);
    const name = rawName || (hasNumbers ? 'Insumo' : '');
    if(name && hasNumbers) arr.push({name, value, qty, perPiece});
  });
  return arr;
}

// Build37 (Melhoria A): valida consistência de quantidade antes de gerar PDF
function validarConsistenciaQuantidadeUI(){
  const qtdPecas = Math.round(num($('qtdPecas')?.value));
  if(!qtdPecas || qtdPecas < 1) return {ok:true};
  const wrap = $('insumosWrap');
  if(!wrap) return {ok:true};

  const divergentes = [];
  wrap.querySelectorAll('.insumo').forEach(r=>{
    const perPiece = !!r.querySelector('.iUnit')?.checked;
    if(!perPiece) return;
    const name = r.querySelector('.iNome')?.value?.trim() || 'Insumo';
    const qty = Math.round(num(r.querySelector('.iQtd')?.value));
    if(qty !== qtdPecas) divergentes.push({name, qty, qtdPecas});
  });

  if(divergentes.length===0) return {ok:true};
  return {ok:false, divergentes};
}
function novoCalculo(){
  // reset fields (keeps selected presets)
  ['tempo','manutencao','qtdPecas','pesoTotal','lucro'].forEach(id=> { const el=$(id); if(el) el.value=''; });
  $('insumosWrap').innerHTML = '';
  $('resultadoCard').style.display = 'none';
  $('btnNovo').style.display = 'none';
  const det = $('resInsumosDet');
  if(det){ det.style.display='none'; det.innerHTML=''; }
  window.scrollTo({top:0, behavior:'smooth'});
}


// ---------------------- Print helper (Build42) ----------------------
// Imprime HTML via iframe invisível (mais estável em mobile do que window.open/print).
function __ag3dPrintHtml(html, opts){
  // Preview + impressão dentro do próprio app (sem abrir nova aba)
  let ov = document.getElementById('ag3dPrintOverlay');
  if(!ov){
    ov = document.createElement('div');
    ov.id = 'ag3dPrintOverlay';
    ov.innerHTML = `
      <div class="ag3d-print-shell" role="dialog" aria-modal="true" aria-label="Pré-visualização do PDF">
        <div class="ag3d-print-head">
          <div class="ag3d-print-title">Pré-visualização</div>
          <div class="ag3d-print-actions">
            <button type="button" class="btn-secondary" id="ag3dPrintBtn">Imprimir / Salvar PDF</button>
            <button type="button" class="btn-secondary" id="ag3dPrintClose">Fechar</button>
          </div>
        </div>
        <iframe class="ag3d-print-frame" id="ag3dPrintFrame" title="Pré-visualização do PDF" sandbox="allow-same-origin"></iframe>
      </div>
    `;
    document.body.appendChild(ov);

    const hide = ()=>{ ov.style.display='none'; document.body.classList.remove('modal-open'); };
    ov.addEventListener('click', (e)=>{ if(e.target===ov) hide(); });
    ov.querySelector('#ag3dPrintClose')?.addEventListener('click', hide);
    ov.querySelector('#ag3dPrintBtn')?.addEventListener('click', ()=>{
      const fr = ov.querySelector('#ag3dPrintFrame');
      try{ fr?.contentWindow?.focus(); fr?.contentWindow?.print(); }catch(e){
        alert('Não foi possível abrir a impressão. Tente novamente.');
      }
    });
  }

  const fr = ov.querySelector('#ag3dPrintFrame');
  if(fr) fr.srcdoc = html;
  document.body.classList.add('modal-open');
  ov.style.display = 'flex';
}

// PDF
function gerarPDF(mode){
  mode = (mode||'controle');
  // Gera um "print" só do RESUMO (mais estável que imprimir a página inteira em alguns navegadores)
  const resumo = $('resultadoCard');
  if(!resumo || resumo.classList.contains('hidden')){
    alert('Faça um cálculo antes de gerar o PDF.');
    return;
  }

  const v = validarConsistenciaQuantidadeUI();
  if(!v.ok){
    const msg = v.divergentes
      .map(d=>`• ${d.name}: ${d.qty} (deveria ser ${d.qtdPecas})`)
      .join('\n');
    alert('Quantidade inconsistente nos insumos marcados como “por peça”.\n\n' + msg + '\n\nAjuste antes de gerar o PDF.');
    return;
  }

  const safe = (id)=> (document.getElementById(id)?.textContent || '').trim();

  // Detalhar insumos (Build42): mostrar cada item, não só o total.
  const ins = collectInsumos();
  const nameCounts = {};
  const insumoRows = [];
  ins.forEach((i, idx)=>{
    const baseName = String(i.name || 'Insumo').trim() || 'Insumo';
    nameCounts[baseName] = (nameCounts[baseName]||0) + 1;
  });
  const nameSeen = {};
  ins.forEach((i, idx)=>{
    const baseName = String(i.name || 'Insumo').trim() || 'Insumo';
    nameSeen[baseName] = (nameSeen[baseName]||0) + 1;
    const displayName = (nameCounts[baseName] > 1) ? `${baseName} ${nameSeen[baseName]}` : baseName;

    const qty = Number(i.qty)||0;
    const val = Number(i.value)||0;
    const total = qty * val;

    const label = `${displayName} (${qty} × ${money(val)})`;
    insumoRows.push([label, money(total)]);
  });

  // RTesta: valores finais/auto para PDF (sempre ler do resultado consolidado)
  const __st = getAg3dResultState();
  const __final = __st?.final || null;
  const __base = __st?.base || null;

  const __card = $('resultadoCard');
  const __custoTotal = Number(__final?.custoTotal ?? __card?.dataset?.custoTotal ?? 0);
  const __pecas = Number(__final?.pecaCount ?? __card?.dataset?.pecaCount ?? 1);

  const __vendaAuto = Number(__base?.vendaTotal ?? __final?.vendaTotal ?? __card?.dataset?.vendaTotal ?? 0);
  const __vendaFinal = Number(__final?.vendaTotalFinal ?? __card?.dataset?.vendaTotalFinal ?? __vendaAuto);
  const __vendaUnFinal = Number(__final?.vendaUnFinal ?? (__pecas>0 ? (__vendaFinal/Math.max(1,__pecas)) : 0));

  const __lucroFinal = Number(__final?.lucroAbsFinal ?? (__vendaFinal - __custoTotal));
  const __margemFinal = (__final?.margemPctFinal===null || __final?.margemPctFinal===undefined)
    ? ((__custoTotal>0) ? (__lucroFinal/__custoTotal)*100 : null)
    : Number(__final.margemPctFinal);

  const __margemBase = Number(__base?.margemPctBase ?? __final?.margemPctBase ?? ( (__custoTotal>0) ? (__lucroFinal/__custoTotal)*100 : 0 ));
  const __hasOverride = !!(__final?.hasOverride) || (Math.abs(__vendaFinal - __vendaAuto) > 0.005);

const rows = (mode === 'cliente')
    ? [
        ['Peças', safe('resQtd')],
        ['Peso por peça', safe('resPesoUn')],
        ['Valor por peça', money(__vendaUnFinal)],
        ['Valor total', money(__vendaFinal)],
      ]
    : [
        ['Peças', safe('resQtd')],
        ['Peso total', safe('resPesoTotal')],
        ['Peso por peça', safe('resPesoUn')],
        ['Filamento', safe('resCustoFil')],
        ['Energia', safe('resCustoEne')],
        ['Manutenção', safe('resCustoMan')],
        ['Insumos extras', safe('resCustoIns')],
        ...insumoRows,
        ['Custo total', safe('resCustoTotal')],
        ['Custo por peça', safe('resCustoUn')],
        ['Venda total (auto)', money(__vendaAuto)],
        __hasOverride ? ['Venda total (ajustada)', money(__vendaFinal)] : null,
        ['Venda por peça', money(__vendaUnFinal)],
        ['Lucro (R$)', money(__lucroFinal)],
        __hasOverride ? ['Margem base', `${formatNumberBR(__margemBase,1)}%`] : null,
        ['Margem final', (__margemFinal===null)?'—':(`${formatNumberBR(__margemFinal,1)}%`)],
      ].filter(Boolean);


  const title = (mode==='cliente') ? 'Orçamento de Impressão 3D' : 'AG3D Calculadora — Controle';
  const html = `<!doctype html>
  <html lang="pt-br">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${title}</title>
    <style>
      :root{ color-scheme: light; }
      body{ font-family: Arial, system-ui, -apple-system, Segoe UI, Roboto, sans-serif; margin: 24px; color:#111; }
      .head{ display:flex; align-items:center; gap:12px; margin-bottom:16px; }
      .logo{ width:42px; height:42px; object-fit:contain; }
      h1{ font-size:18px; margin:0; }
      .meta{ font-size:12px; color:#555; margin-top:4px; }
      table{ width:100%; border-collapse:collapse; margin-top:16px; }
      td{ padding:10px 8px; border-bottom:1px solid #ddd; vertical-align:top; }
      td:first-child{ width:56%; color:#333; }
      .total{ font-weight:700; }
      .foot{ margin-top:18px; font-size:11px; color:#666; }
      @media print{ body{ margin: 0.6in; } }
    </style>
  </head>
  <body>
    <div class="head">
      ${mode==='cliente'?'':`<img class="logo" src="../assets/logo.PNG" alt="AG3D" />`}
      <div>
        <h1>${title}</h1>
        <div class="meta">Gerado em: ${new Date().toLocaleString('pt-BR')}</div>
      </div>
    </div>

    <table>
      ${rows.map(r => `<tr><td>${escapeHtml(r[0])}</td><td class="${r[0].toLowerCase().includes('total')?'total':''}">${escapeHtml(r[1])}</td></tr>`).join('')}
    </table>


    ${mode==='cliente'?'':`<div class="foot">Dica: os valores são estimativas com base nos dados informados.</div>`}
  </body>
  </html>`;

  __ag3dPrintHtml(html);
}


// Build18: PDF do Histórico (gera resumo em janela separada e abre diálogo de impressão)
function gerarPDFHistorico(h, mode){
  mode = (mode||'controle');
  // Build37 (Melhoria A): bloquear PDF se insumos "por peça" divergirem da quantidade mestre
  const qtdPecas = Math.round(num(h?.input?.qtd));
  const ins = Array.isArray(h?.input?.insumos) ? h.input.insumos : [];
  const divergentes = ins
    .filter(i=> i && i.perPiece)
    .map(i=> ({name: String(i.name||'Insumo').trim() || 'Insumo', qty: Math.round(num(i.qty)), qtdPecas}))
    .filter(d=> qtdPecas>0 && d.qty !== qtdPecas);
  if(divergentes.length){
    const msg = divergentes
      .map(d=>`• ${d.name}: ${d.qty} (deveria ser ${d.qtdPecas})`)
      .join('\n');
    alert('Quantidade inconsistente nos insumos marcados como “por peça” neste histórico.\n\n' + msg + '\n\nDica: duplique o cálculo, corrija as quantidades e gere o PDF pelo cálculo.');
    return;
  }

  const safe = (v)=> (v===undefined || v===null) ? '' : String(v);
  const safeMoney = (v)=> {
    const n = Number(v);
    if(!isFinite(n)) return '';
    return (typeof formatCurrencyBR === 'function') ? formatCurrencyBR(n) : money(n);
  };
  const safeNumber = (v, decimals=1)=> {
    const n = Number(v);
    if(!isFinite(n)) return '';
    return (typeof formatNumberBR === 'function') ? formatNumberBR(n, decimals) : n.toFixed(decimals);
  };

  const dt = new Date(h.ts || Date.now());
  const title = (mode==='cliente') ? 'Orçamento de Impressão 3D' : ((h.name && String(h.name).trim()) ? h.name : 'Cálculo');

  // Detalhar insumos (Build42)
  const nameCounts = {};
  ins.forEach(i=>{
    const baseName = String(i?.name || 'Insumo').trim() || 'Insumo';
    nameCounts[baseName] = (nameCounts[baseName]||0) + 1;
  });
  const nameSeen = {};
  const insumoRows = [];
  ins.forEach(i=>{
    if(!i) return;
    const baseName = String(i.name || 'Insumo').trim() || 'Insumo';
    nameSeen[baseName] = (nameSeen[baseName]||0) + 1;
    const displayName = (nameCounts[baseName] > 1) ? `${baseName} ${nameSeen[baseName]}` : baseName;

    const qty = Number(i.qty)||0;
    const val = Number(i.value)||0;
    const total = qty * val;
    if(!(qty>0 || val>0)) return;

    insumoRows.push([`${displayName} (${qty} × ${safeMoney(val)})`, safeMoney(total)]);
  });

  const __autoVenda = (h.out?.vendaTotal_auto!==undefined) ? Number(h.out.vendaTotal_auto) : Number(h.out?.vendaTotal||0);
  const __finalVenda = (h.out?.vendaTotal_final!==undefined) ? Number(h.out.vendaTotal_final) : __autoVenda;
  const __pecas = Math.max(1, qtdPecas || 1);
  const __finalUn = __finalVenda / __pecas;
  const __custo = Number(h.out?.custoTotal||0);
  const __lucroFinal = (h.out?.lucroAbs_final!==undefined) ? Number(h.out.lucroAbs_final) : (__finalVenda - __custo);
  const __margemFinal = (h.out?.margemPct_final!==undefined && h.out.margemPct_final!=='') ? Number(h.out.margemPct_final) : (__custo>0 ? (__lucroFinal/__custo)*100 : null);
  const __margemBase = (h.out?.margemPct_auto!==undefined && h.out.margemPct_auto!=='') ? Number(h.out.margemPct_auto) : (Number(h.input?.lucroPct||0));
  const __hasOverride = Math.abs(__finalVenda - __autoVenda) > 0.005;

  const rows = (mode === 'cliente')
    ? [
        ['Data/Hora', dt.toLocaleString('pt-BR')],
        ['Peças', safe(h.input?.qtd)],
        ['Peso por peça', (h.out?.pesoUn!==undefined) ? (safeNumber(h.out.pesoUn, 1)+' g') : '' ],
        ['Valor por peça', safeMoney(__finalUn)],
        ['Valor total', safeMoney(__finalVenda)],
      ]
    : [
        ['Data/Hora', dt.toLocaleString('pt-BR')],
        ['Estado', safe(h.input?.estado)],
        ['Máquina', safe(h.input?.maquina)],
        ['Filamento', safe(h.input?.filamento)],
        ['Peças', safe(h.input?.qtd)],
        ['Peso total', (h.input?.pesoTotal!==undefined) ? (safeNumber(h.input.pesoTotal, 1)+' g') : '' ],
        ['Energia', safeMoney(h.out?.energia)],
        ['Manutenção', safeMoney(h.out?.manutTotal)],
        ['Material (filamento)', safeMoney(h.out?.filamento)],
        ['Insumos extras', safeMoney(h.out?.insumos)],
        ...insumoRows,
        ['Custo total', safeMoney(h.out?.custoTotal)],
        ['Custo por peça', (qtdPecas>0 ? safeMoney((Number(h.out?.custoTotal)||0)/qtdPecas) : '')],
        ['Venda total (auto)', safeMoney(__autoVenda)],
        __hasOverride ? ['Venda total (ajustada)', safeMoney(__finalVenda)] : null,
        ['Venda por peça', safeMoney(__finalUn)],
        ['Lucro (R$)', safeMoney(__lucroFinal)],
        __hasOverride ? ['Margem base', `${safeNumber(__margemBase,1)}%`] : null,
        ['Margem final', (__margemFinal===null)?'—':(`${safeNumber(__margemFinal,1)}%`)],
      ].filter(Boolean);


  const html = `<!doctype html><html lang="pt-br"><head><meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width,initial-scale=1"/>
    <title>${escapeHtml(title)}</title>
    <style>
      :root{ color-scheme: light; }
      body{font-family:Arial, system-ui, -apple-system, Segoe UI, Roboto, sans-serif; padding:24px; color:#111}
      .head{display:flex; align-items:center; gap:12px; margin-bottom:14px}
      .logo{width:38px; height:38px; object-fit:contain}
      h1{font-size:18px; margin:0}
      .muted{color:#555; margin:2px 0 12px; font-size:12px}
      table{width:100%; border-collapse:collapse; margin-top:10px}
      td{padding:9px 10px; border-bottom:1px solid #ddd; font-size:13px; vertical-align:top}
      td:first-child{width:56%; font-weight:700; color:#333}
      .total{font-weight:700}
      @media print{body{margin:0.6in}}
    </style>
  </head><body>
    <div class="head">
      ${mode==='cliente'?'':`<img class="logo" src="../assets/logo.PNG" alt="AG3D" />`}
      <div>
        <h1>${escapeHtml(title)}</h1>
        <div class="muted">Resumo do cálculo (Histórico) — ${dt.toLocaleString('pt-BR')}</div>
      </div>
    </div>
    <table>
      ${rows.map(r=>`<tr><td>${escapeHtml(r[0])}</td><td class="${r[0].toLowerCase().includes('total')?'total':''}">${escapeHtml(r[1])}</td></tr>`).join('')}
    </table>


  </body></html>`;

  __ag3dPrintHtml(html);
}
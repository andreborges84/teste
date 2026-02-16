// ---------------------- Utils ----------------------
function $(id){ return document.getElementById(id); }

function money(v){
  if(!isFinite(v)) v = 0;
  return v.toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
}

function num(v){
  const n = Number(String(v).replace(',', '.'));
  return isFinite(n) ? n : 0;
}

function uid(){
  return Math.random().toString(36).slice(2,10) + Date.now().toString(36).slice(3);
}

function toast(msg){
  const t = $('toast');
  if(!t) return;
  t.textContent = msg;
  t.style.display = 'block';
  clearTimeout(toast._tm);
  toast._tm = setTimeout(()=> t.style.display='none', 2600);
}

function clamp(v, a, b){ return Math.min(b, Math.max(a, v)); }

function safeJSONParse(s, fallback){
  try { return JSON.parse(s); } catch { return fallback; }
}

// Escape defensivo para qualquer texto vindo de input/histórico (XSS hardening)
function escapeHtml(s){
  return String(s)
    .replaceAll('&','&amp;')
    .replaceAll('<','&lt;')
    .replaceAll('>','&gt;')
    .replaceAll('"','&quot;')
    .replaceAll("'",'&#039;');
}

// Build37: normaliza insumos vindos do histórico/draft
// Aceita variações antigas: {name, value|unit, qty, perPiece|perpiece|unitarioPorPeca}
function sanitizeInsumos(arr){
  if(!Array.isArray(arr)) return [];
  return arr.map(i=>{
    // Build39 (Bugfix): histórico/draft pode ter insumo sem nome; usa fallback para não sumir.
    const nameRaw = String(i?.name||'').trim();
    const name = nameRaw || 'Insumo';
    const unit = num((i && (i.value ?? i.unit)));
    const qty = num(i?.qty);
    const perPiece = !!(i && (i.perPiece ?? i.perpiece ?? i.unitarioPorPeca));
    return {name, unit, qty, perPiece};
  }).filter(i=> i.unit > 0 || i.qty > 0);
}

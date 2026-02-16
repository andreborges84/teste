// ---------------------- Overrides (user over LOCKED) ----------------------
function getOverrides(){
  const raw = localStorage.getItem(LS_OVERRIDES);
  const o = safeJSONParse(raw, null);
  if(!o || typeof o !== 'object') return {estados:{}, maquinas:{}, filamentos:{}};
  return {
    estados: (o.estados && typeof o.estados==='object') ? o.estados : {},
    maquinas: (o.maquinas && typeof o.maquinas==='object') ? o.maquinas : {},
    filamentos: (o.filamentos && typeof o.filamentos==='object') ? o.filamentos : {},
  };
}
function setOverrides(o){
  localStorage.setItem(LS_OVERRIDES, JSON.stringify(o));
}
function clearOverrides(){
  localStorage.removeItem(LS_OVERRIDES);
}

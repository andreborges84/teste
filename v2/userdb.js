// ---------------------- User DB ----------------------
function getUserDB(){
  const raw = localStorage.getItem(LS_USER_DB);
  const db = safeJSONParse(raw, null);
  if(!db || typeof db !== 'object') return {estados:[], maquinas:[], filamentos:[]};
  return {
    estados: Array.isArray(db.estados) ? db.estados : [],
    maquinas: Array.isArray(db.maquinas) ? db.maquinas : [],
    filamentos: Array.isArray(db.filamentos) ? db.filamentos : [],
  };
}
function setUserDB(db){
  localStorage.setItem(LS_USER_DB, JSON.stringify(db));
}
function getAll(category){
  const user = getUserDB()[category] || [];
  const normUser = user.map(it => ({
    id: it.id || ('U_'+uid()),
    name: String(it.name||'').trim(),
    value: num(it.value),
    locked:false,
    unit: LOCKED[category]?.[0]?.unit || ''
  })).filter(it => it.name.length>0);

  const o = getOverrides()[category] || {};
  const lockedWithOverrides = (LOCKED[category] || []).map(it => {
    const v = (it && it.id && (it.id in o)) ? num(o[it.id]) : it.value;
    return {...it, value: v};
  });

  return [...lockedWithOverrides, ...normUser];
}

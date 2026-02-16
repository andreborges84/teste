// ---------------------- Presets (LOCKED) ----------------------
// Observação: valores aqui são defaults. Usuário pode criar seus próprios itens (ex.: "MG - CEMIG" com sua tarifa real).
// ---------------------- Locked ID (determinístico) ----------------------
function slugKey(s){
  return String(s||'')
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'') // remove acentos
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g,'_')
    .replace(/^_+|_+$/g,'');
}
function lockedId(category, name){
  return 'L_' + category.toUpperCase() + '_' + slugKey(name);
}

const LOCKED = {
  estados: [
    ["AC - Acre", 0.82],
    ["AL - Alagoas", 0.79],
    ["AM - Amazonas", 0.83],
    ["AP - Amapá", 0.85],
    ["BA - Bahia", 0.81],
    ["CE - Ceará", 0.84],
    ["DF - Distrito Federal", 0.77],
    ["ES - Espírito Santo", 0.75],
    ["GO - Goiás", 0.80],
    ["MA - Maranhão", 0.86],
    ["MG - Minas Gerais", 0.79],
    ["MS - Mato Grosso do Sul", 0.87],
    ["MT - Mato Grosso", 0.88],
    ["PA - Pará", 0.91],
    ["PB - Paraíba", 0.78],
    ["PE - Pernambuco", 0.82],
    ["PI - Piauí", 0.84],
    ["PR - Paraná", 0.70],
    ["RJ - Rio de Janeiro", 0.93],
    ["RN - Rio Grande do Norte", 0.80],
    ["RO - Rondônia", 0.81],
    ["RR - Roraima", 0.82],
    ["RS - Rio Grande do Sul", 0.76],
    ["SC - Santa Catarina", 0.69],
    ["SE - Sergipe", 0.79],
    ["SP - São Paulo", 0.76],
    ["TO - Tocantins", 0.83],
  ].map(([name, value]) => ({id:lockedId('estados', name), name, value, locked:true, unit:'R$/kWh'})),

  maquinas: [
    ["Bambu Lab A1", 180],
    ["Bambu Lab A1 mini", 150],
    ["Bambu Lab P1P/P1S", 250],
    ["Bambu Lab X1 Carbon", 300],
    ["Creality Ender 3", 120],
    ["Creality K1", 300],
    ["Prusa i3 MK3/MK4", 150],
    ["Anycubic Kobra", 160],
  ].map(([name, value]) => ({id:lockedId('maquinas', name), name, value, locked:true, unit:'W'})),

    // Marcas (preço médio por KG). Ajustável pelo usuário via botão ✏️.
    // Obs: valores iniciais são apenas referência.
    filamentos: [
      ["3D Prime", 120.00],
      ["GTMax 3D", 95.00],
      ["eSUN", 130.00],
      ["Voolt3D", 110.00],
      ["Creality", 110.00],
      ["Hatchbox", 160.00],
      ["Polymaker", 180.00],
      ["SUNLU", 105.00],
      ["Overture", 160.00],
      ["Formfutura", 220.00],
      ["Masterprint", 100.00],
    ].map(([name, value]) => ({ id: lockedId('filamentos', name), name, value, locked: true, unit: 'R$/kg' })),
};

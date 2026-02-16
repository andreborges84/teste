// ---------------------- Input Guards ----------------------
// Build28: bloqueia notação científica (e/E) e sinais (+/-) em inputs numéricos para manter previsibilidade.
function guardNumberInput(el){
  if(!el) return;
  if(el._ag3dGuard) return; // evita duplicar listeners
  el._ag3dGuard = true;

  const blocked = new Set(['e','E','+','-']);

  el.addEventListener('keydown', (e)=>{
    // Permite atalhos (Ctrl/Cmd) e navegação
    if(e.ctrlKey || e.metaKey || e.altKey) return;
    if(blocked.has(e.key)) e.preventDefault();
  });

  // Sanitiza colagens/inputs que passem pelo keydown (ex.: colar "1e3")
  el.addEventListener('input', ()=>{
    const v = String(el.value ?? '');
    if(/[eE\+\-]/.test(v)){
      el.value = v.replace(/[eE\+\-]/g,'');
    }
  });
}

function guardCommonNumberInputs(){
  // Campos principais da calculadora + modal
  ['tempo','manutencao','qtdPecas','pesoTotal','lucro','mValor'].forEach((id)=> guardNumberInput($(id)));
}

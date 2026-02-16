// ==============================
// BUILD31 – V2: Isolamento do storage do assistente + centralização das dicas
// (sem alterar comportamento)
// ==============================

// BUILD24 – Padronização Numérica
// ==============================
function formatCurrencyBR(value){
  if(isNaN(value) || value === null || value === undefined) return 'R$ 0,00';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
}

function formatNumberBR(value, decimals = 2){
  if(isNaN(value) || value === null || value === undefined) return '0';
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value);
}
// ==============================


// ==============================
// BUILD25 – Centralização Leve (APP_CONFIG)
// ==============================
// BUILD31 – V2: IA/FAB com chaves isoladas + dicas centralizadas (sem alterar comportamento)
const APP_CONFIG = {
  STORAGE_KEYS: {
    USER_DB: 'ag3d_user_db_v2',
    HISTORY: 'ag3d_v2_history',
    OVERRIDES: 'ag3d_overrides_v2',
    DRAFT: 'ag3d_draft_v2'
  },
  IA: {
    COOLDOWN_MINUTES: 5,
    MIN_PHRASES: 20,
    MAX_PHRASES: 40,
    STORAGE_KEYS: {
      DISMISSED_UNTIL: 'ag3d_v2_fabBubbleDismissedUntil',
      LAST_TIP_IDX: 'ag3d_v2_lastTipIdx'
    },
    UI: {
      SHOW_AFTER_MS: 1800,
      AUTO_HIDE_MS: 6500,
      INTERVAL_MIN_MS: 25000,
      INTERVAL_JITTER_MS: 20000
    },
    TIPS: [
    "Travou na impressão? Me diga os sintomas e o material (PLA/PETG/ABS) que eu te guio em 3 passos.",
        "Quer custo por peça? Preencha tempo, peso total e quantidade 👇",
        "Dica: se o lucro ficou negativo, revise preço do filamento e insumos extras.",
        "Tá com stringing? Reduza temperatura 5–10°C e aumente retract.",
        "Primeira camada ruim? Limpa a placa com água + detergente neutro.",
        "Warp (empenando)? Aumente mesa e reduza ventilação nas primeiras camadas.",
        "Sub-extrusão? Confira bico entupido e fluxo no slicer.",
        "Use Insumos extras para incluir argola, cola, embalagem, etiqueta…",
        "Se usa Bambu/Orca/Prusa: pegue o tempo direto do slicer para maior precisão.",
        "Dica: o histórico salva automaticamente ao clicar CALCULAR.",
        "Quer margem alta? 350% é comum em peças pequenas — ajuste como preferir.",
        "Energia muito alta? Verifique watts reais da máquina e tarifa do seu estado.",
        "Peso total baixo demais? Confira se está em gramas (g) no slicer.",
        "ABS/ASA: evite corrente de ar e use câmara/fechamento se possível.",
        "PETG: cuidado com excesso de temperatura que aumenta fios e blobs.",
        "PLA: ventilação ajuda muito em pontes e detalhes finos.",
        "Quer vender por lote? Aumente a quantidade de peças para ver o total.",
        "Manutenção/hora: use um valor conservador para cobrir desgaste e falhas.",
        "Se a peça solta da mesa: aumente largura de primeira camada e brim.",
        "Se a peça tem “elefante”: reduza mesa ou use compensação no slicer.",
        "Se o bico raspa: revise Z-offset e nivelamento da mesa.",
        "Para peças pequenas: aumente tempo mínimo de camada para resfriar melhor.",
        "Se tem bolhas: filamento pode estar úmido — seque antes de imprimir.",
        "Quer comparar materiais? Duplique o cálculo e troque só o filamento.",
        "Dica: você pode editar tarifas/filamentos/máquinas sem apagar o padrão.",
        "Se o custo parece alto: revise preço/kg e peso total (inclui suportes).",
        "Se a impressão falha no meio: verifique entupimento e temperatura estável.",
        "Quer um cálculo rápido? Preencha só o essencial e ajuste depois.",
        "Em pontes ruins: reduza velocidade e aumente ventilação.",
        "Se o acabamento ficou feio: teste altura de camada menor (0.16/0.12)."
    ]
  },
  LIMITS: {
    MAX_OUTPUT_TOKENS: 800
  },
  ASSISTANT: {
    MODE: 'offline', // 'backend' para testar o esqueleto de backend
    BACKEND_ENDPOINT: '/.netlify/functions/ai',
    REQUEST_TIMEOUT_MS: 8000
  },
  // compat legado
  ASSISTANT_MODE: 'offline'

};
// ==============================

/* AG3D Calculadora V1 (offline)
   - Presets "blindados" (não apaga / não edita)
   - Usuário pode adicionar/editar/apagar APENAS itens próprios
   - Histórico salva ao clicar CALCULAR
*/

const LS_USER_DB = APP_CONFIG.STORAGE_KEYS.USER_DB;
const LS_HISTORY = APP_CONFIG.STORAGE_KEYS.HISTORY;
const LS_OVERRIDES = APP_CONFIG.STORAGE_KEYS.OVERRIDES;

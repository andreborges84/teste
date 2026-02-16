V2 (MODULAR) – TESTE LOCAL (BUILD33)

Objetivo
- Validar a modularização sem mexer na V1 estável (Build28).
- Preparar a V2 para o BLOCO 3 (Online) sem risco (scaffold backend + fallback).

Como abrir
- Abra v2/index.html (calculadora)
- Abra v2/history.html (histórico)

Isolamento (não mexe na V1)
- A V2 usa chaves de localStorage com sufixo _v2:
  ag3d_user_db_v2 | ag3d_v2_history | ag3d_overrides_v2 | ag3d_draft_v2
- A bolha de dicas/IA offline também foi isolada em chaves _v2 (Build31).

IA (Provider)
- Build32: UI chama um Provider (interface).
- Build33: existe provider backend (scaffold) + fallback offline.
  * Por padrão continua OFFLINE (zero risco).
  * Para testar o scaffold: em v2/config.js, mude:
      APP_CONFIG.ASSISTANT.MODE = 'backend'
    e rode Netlify local (ver BACKEND_SETUP.txt).

PDF na V2
- Build30: PDF do histórico com moeda pt-BR (R$) sem “BRL” e sem números quebrados.

Favicon (V2)
- Build33: adiciona favicon.ico e PNGs quadrados (corrige ícone esticado).

Checklist rápido
1) Cálculo + insumo
2) Presets: editar locked; criar/apagar usuário; locked não apaga
3) Histórico: abrir detalhe; duplicar; excluir
4) PDF (cálculo e histórico)
5) IA offline (anti-repetição + cooldown)

Obs.
- A V1 na raiz não foi alterada.


[BUILD34] Organização: ícones de favicon movidos para v2/icons/ e infra Netlify movida para infra/netlify/ (config em netlify.toml atualizado).

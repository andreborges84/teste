====================================================================
AG3D CALCULADORA – ESTRUTURA DO PROJETO (PÓS BUILD35)
====================================================================

Visão geral (organização para não poluir a raiz)
- index.html (RAIZ): seletor/launcher (abre V2 ou V1)
- history.html (RAIZ): atalho -> v2/history.html
- assets/         : recursos compartilhados (ex.: logo)
- v1/             : V1 offline estável (backup/produção, Build28)
- v2/             : V2 modular (evolução)
- infra/          : infraestrutura (Netlify Functions, etc.)
- docs/           : documentação (backend setup, changelog)
- netlify.toml    : config do Netlify (precisa ficar na raiz)

Como abrir
- V2 (recomendado): abrir "v2/index.html"
- V1 (backup): abrir "v1/index.html"

Backend local (skeleton)
- Leia "docs/BACKEND_SETUP.txt"

====================================================================

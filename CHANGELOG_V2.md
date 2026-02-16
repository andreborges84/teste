# CHANGELOG V2

## V2_BUILD05 (2026-02-15)
- Insumos extras: adicionada área "Modelos de insumos" no mesmo padrão das outras seções (select + adicionar/editar/excluir + inserir no cálculo).
- Não chama CALCULAR automaticamente (salvar/aplicar não dispara cálculo).
- V1 removida da base ativa (pasta /v1 removida; index raiz redireciona direto para V2).
- Mantida compatibilidade com histórico/PDF/cálculo.

### Observações
- Os preços sugeridos são editáveis.
- O checkbox "por peça" permanece como está nesta build; melhoria visual (ícones/estilo) fica para a build visual.

## V2_BUILD06 (2026-02-15)
- Launcher offline (index raiz): removidas opções/links de V1 e histórico; redireciona direto para V2 com fallback simples.
- PROJECT_STATUS_FULL.txt: corrigido número de build para V2_BUILD06.
- VERSION.txt atualizado.

## V2_BUILD07 (2026-02-15)
- Correção funcional: `extras-templates.js` passou a ser carregado no `v2/index.html` (antes faltava, deixando a lista de modelos vazia).
- Insumos extras: removido botão duplicado “+ Adicionar insumo” (grande). Agora existe “Adicionar” (insere modelo selecionado) e “+ Manual” (cria insumo do zero).
- Mantém regra: nada chama CALCULAR automaticamente.

## V2_BUILD08 (2026-02-15)
- UX: removidos `prompt()`/`confirm()` do navegador para criar/editar/apagar modelos (agora usa modal interno padrão AG3D).
- Insumos extras: removido “+ Manual” do topo (redundante). O botão manual agora fica abaixo da lista como “+ Adicionar insumo”.
- Mantém regra: nada chama CALCULAR automaticamente.

## V2_BUILD09 (2026-02-15)
- Modal de modelos: checkbox “Por peça” alinhado (não fica “fora da linha”).
- Criar modelo: campo de preço sem valor pré-preenchido (fica só o placeholder).
- Modelos de insumos: removida opção “Nenhum selecionado” (sempre inicia com um modelo selecionado).
- Insumos extras: removido botão manual “+ Adicionar insumo” dentro da seção para evitar duplicidade/ruído visual.

## V2_BUILD10 (2026-02-15)
- Build visual: ícones SVG consistentes (Adicionar/Editar/Apagar/Fechar + PDF) nas telas de Calculadora e Histórico.
- Checkbox “Por peça” e demais checkboxes do app com estilo próprio (mais moderno, sem o visual “quadrado padrão”).
- Resumo da calculadora: removida duplicidade de “Lucro” no painel (lucro já aparece no KPI).
- Histórico: bloco “Buscar” reorganizado em 2 linhas (Busca por nome + filtros rápidos + botão limpar; intervalo De/Até abaixo).
- Histórico: filtro “Últimos 7 dias” agora é rolling (últimas 168h), não “semana do calendário”.

## V2_BUILD11 (2026-02-15)
- Histórico: menu ⚙️ padronizado (dropdown com ícones SVG), removendo emojis e alinhando ao design do app.
- Itens do menu: "Limpar histórico" (lixeira), "Restaurar padrão" (reset) e "Apagar dados do usuário" (vassoura) com estilo consistente.

## V2_BUILD19 (2026-02-15)
- Correção: margem base agora é calculada como lucroAbs/custoTotal (referência correta para o ajuste comercial), evitando “—” indevido.
- PDF (preview/print): removidos botão e “Atalho: Ctrl+P” de dentro do documento gerado (fica somente no overlay do app).
- Segurança (hardening): `iframe.srcdoc` do preview agora usa `sandbox="allow-same-origin"` e o HTML do PDF não contém handlers inline.
- Segurança (XSS): Histórico passa a escapar textos vindos de nome/insumos/seleções antes de inserir via `innerHTML`.
- UX: scroll do fundo travado enquanto modal/preview estiver aberto (`body.modal-open`).
- UX: botões no detalhe do Histórico permitem quebra de linha (não cortam em telas menores).
## V2_BUILD20 — 2026-02-15
- **Histórico (regressão corrigida):** restaurada compatibilidade dos campos `vendaTotal/lucroAbs/margemPct` + leitura preferencial de `*_final`/`*_auto`.
- **Modal de nome:** botão **X** e clique fora agora **cancelam** (não salvam); botão "Pular" mantém salvar sem nome.
- **Histórico (UX):** botões longos no detalhe (ex.: "Duplicar para Calculadora") não cortam mais.
- **Utils:** `safeJSONParse` e `escapeHtml` corrigidos (funções globais, sem nesting).


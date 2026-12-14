# Implementation Plan: Comparação de regimes no gráfico

**Branch**: `main` | **Date**: 2026-12-13 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/009-comparar-regimes-grafico/spec.md`

> Atualização posterior: o abate-teto passou a integrar os descontos dos dois regimes. As referências abaixo ao tratamento diferente registram o planejamento original.

## Summary

Permitir que os controles de regime selecionem um ou dois cenários no modo “Todos”, exibindo até seis séries e 48 valores líquidos. Calcular cada regime separadamente com as fórmulas atuais, identificar cada combinação e manter uma alternativa textual acessível. Ao retornar à memória, restaurar a seleção exclusiva; se ambos estiverem ativos, preservar o regime que estava sozinho antes da seleção conjunta mais recente. Informar a diferença existente no tratamento do abate-teto sem concluir sobre sua validade jurídica.

## Technical Context

**Language/Version**: JavaScript, HTML e CSS existentes; Node.js LTS para testes.

**Primary Dependencies**: Recursos nativos do navegador e `@playwright/test` já declarado; sem novas bibliotecas.

**Storage**: Estado transitório na página; sem persistência, servidor ou banco de dados.

**Testing**: Testes Node e Playwright existentes, ampliados para os dois cenários; inspeção visual em desktop e celular, com teclado e toque.

**Target Platform**: Site estático existente, inclusive GitHub Pages e telas pequenas.

**Project Type**: Aplicação web estática.

**Performance Goals**: Manter a atualização interativa; no máximo 16 chamadas ao cálculo por atualização, cada uma retornando três carreiras.

**Constraints**: Não alterar fórmulas ou arredondamento; nunca passar ambos os regimes a um mesmo cálculo; preservar o modo individual e o reset; oferecer identificação não dependente apenas de cor e alternativa textual acessível. O eixo vertical parte de R$ 14.000 a R$ 50.000 e amplia apenas os limites necessários para incluir todos os pontos ativos. O gráfico da funcionalidade 008 é pré-requisito e suas alterações ainda estão locais, não publicadas.

**Scale/Scope**: Dois cenários, três carreiras e oito faixas: até seis séries e 48 pontos. Sem novos dados, faixas, projeções, exportação ou conclusão jurídica.

## Constitution Check

*GATE: Avaliado antes da fase 0 e novamente após a fase 1.*

- **Preservação**: Nenhuma mudança nas fórmulas; manter mutuamente exclusivos os regimes na memória, além dos padrões, demais parâmetros e comportamento de reset. A seleção simultânea representa dois cálculos separados, apenas no gráfico.
- **Arquitetura**: Reutilizar o site estático, o SVG e a tabela existentes, sem servidor, banco de dados ou dependências adicionais.
- **Privacidade**: Calcular no navegador sem incorporar dados pessoais ou segredos em artefatos e testes; usar as fixtures existentes, que interceptam serviços externos.
- **Verificação**: Planejar testes de cálculo e Playwright para 48 valores, transições, atualização e acessibilidade; inspecionar desktop e celular e relatar eventuais falhas.
- **Transparência**: Marcar valores como estimativas e explicitar a diferença preexistente do abate-teto sem alegar correção legal; não alterar a fonte ou a fórmula.
- **Publicação**: Atualizar a versão dos recursos alterados. Antes de publicar resultados, realizar a validação de CSVs do README sem divulgar dados pessoais ou saídas brutas.

**Resultado antes da fase 0**: aprovado. **Resultado após a fase 1**: aprovado; nenhuma exceção identificada.

## Project Structure

### Documentation (this feature)

```text
specs/009-comparar-regimes-grafico/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/
│   └── simulador.md
├── quickstart.md
└── tasks.md             # fase posterior
```

### Source Code (repository root)

```text
index.html
README.md
js/
├── calculadora-remuneracao.js
├── calculadora-remuneracao.test.js
└── controlador-site.js
tests/
├── simulador.spec.js
└── responsivo.spec.js
```

**Structure Decision**: Ampliar controles, legenda, aviso e tabela já presentes em `index.html` e adaptar o controlador existente. Reutilizar `SalaryCalculator.calculate` sem modificar suas fórmulas. Estender testes de simulador e responsividade e atualizar o README; preservar as alterações locais da funcionalidade 008.

## Complexity Tracking

Nenhuma violação da constituição ou camada adicional identificada.

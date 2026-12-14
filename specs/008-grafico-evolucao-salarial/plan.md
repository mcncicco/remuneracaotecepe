# Implementation Plan: Gráfico de evolução da remuneração líquida

**Branch**: `main` | **Date**: 2026-12-13 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/008-grafico-evolucao-salarial/spec.md`

## Summary

Adicionar “Todos” ao tempo de carreira para substituir a memória de cálculo por um gráfico das remunerações líquidas das três carreiras nas oito faixas existentes. Ocultar os cartões individuais nesse modo e restaurá-los ao escolher uma faixa ou redefinir os parâmetros. Reutilizar o cálculo atual para cada faixa, oferecer consulta acessível dos valores e atualizar o gráfico quando o cenário mudar.

## Technical Context

**Language/Version**: JavaScript, HTML e CSS existentes; Node.js LTS para testes.

**Primary Dependencies**: Recursos nativos do navegador e `@playwright/test` já declarado; nenhuma biblioteca de gráficos necessária.

**Storage**: Sem armazenamento novo; o gráfico é recalculado a partir dos controles da página.

**Testing**: Testes Node existentes e Playwright em Chromium desktop e móvel; verificação visual e de acesso por teclado e toque.

**Target Platform**: Navegadores usados no site estático do GitHub Pages, inclusive em telas pequenas.

**Project Type**: Aplicação web estática.

**Performance Goals**: Manter a atualização interativa existente; apenas 24 resultados por cenário atualmente.

**Constraints**: Preservar cálculos, arredondamento e opções individuais; manter o site estático, sem dependências de rede adicionais; manter valores como estimativas e oferecer equivalente textual acessível.

**Scale/Scope**: Três carreiras e oito faixas; 24 pontos para cada conjunto de parâmetros. Sem novos tempos, histórico ou exportação.

## Constitution Check

*GATE: Avaliado antes da pesquisa e após o desenho.*

- **Preservação**: O modo individual, as fórmulas, o reset e demais parâmetros permanecem inalterados. “Todos” altera somente a apresentação solicitada e oculta os cartões conforme escolha da pessoa solicitante.
- **Arquitetura**: O gráfico funciona na aplicação estática existente, sem servidor, banco de dados ou dependência nova.
- **Privacidade**: Os dados do gráfico são calculados localmente e não exigem divulgação de dados pessoais.
- **Verificação**: Planejar testes de cálculo e Playwright, comparando todos os pontos com os resultados individuais e verificando estados, controles, teclado e viewport móvel; comunicar falhas ou impedimentos.
- **Transparência**: Reutilizar os valores estimados e as regras existentes; “12 anos ou mais” não representa uma projeção além da última faixa.
- **Publicação**: Atualizar no `index.html` os parâmetros de versão dos arquivos JavaScript e CSS efetivamente alterados. Antes de publicar resultados, executar a validação de consistência dos CSVs prevista no README e na constituição, sem expor dados pessoais.

**Resultado antes da fase 0**: aprovado. **Resultado após a fase 1**: aprovado; nenhuma exceção identificada.

## Project Structure

### Documentation (this feature)

```text
specs/008-grafico-evolucao-salarial/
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
css/
└── styles.css
js/
├── calculadora-remuneracao.js
├── calculadora-remuneracao.test.js
└── controlador-site.js
tests/
├── simulador.spec.js
└── responsivo.spec.js
```

**Structure Decision**: Integrar o novo estado e a apresentação ao simulador existente. Utilizar o cálculo atual para cada faixa, sem modificar suas fórmulas; adaptar o HTML, o controlador e os estilos existentes, reutilizando os testes relacionados. Uma alteração no módulo de cálculo só é necessária se uma pequena extração reutilizável for justificada pela implementação.

## Complexity Tracking

Nenhuma violação da constituição ou camada adicional identificada.

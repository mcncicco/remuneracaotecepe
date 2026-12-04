# Implementation Plan: Atualização de vagas do concurso

**Branch**: `adocao-spec-kit` | **Date**: 2026-12-04 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/003-atualizar-vagas-concurso/spec.md`

## Summary

Atualizar os 10 registros de cargos vagos para os quantitativos da imagem, preservar os quantitativos originais do edital e sincronizar os dados gerados e a tabela pública. Recalcular as indicações dos candidatos com o algoritmo e as regras de concorrência já existentes, revisar as legendas e validar a correspondência entre fonte local, dados consumidos pelo site e interface antes da publicação.

## Technical Context

**Language/Version**: JavaScript do navegador e Node.js LTS para geração e testes.

**Primary Dependencies**: Sem dependências novas de execução; testes de unidade usam o test runner nativo do Node.js e testes de navegador usam Playwright já instalado no projeto.

**Storage**: CSV local de vagas como fonte canônica; dados JavaScript gerados para a página estática. As quantidades do edital permanecem em colunas próprias.

**Testing**: `npm run test:node`; validação local de consistência dos CSVs com `node --test js/resultados-concurso.test.js js/resultados-csv.test.js`; Playwright com `npm run test:e2e`.

**Target Platform**: Site estático em navegadores, publicado no GitHub Pages; geração e validação em Node.js LTS.

**Project Type**: Aplicação web estática.

**Performance Goals**: Manter a renderização estática existente e permitir consulta sem chamadas adicionais a serviços externos. Escopo de dados: 10 linhas de vagas e resultados existentes do concurso.

**Constraints**: Preservar integralmente os dados do edital, a lógica de classificação/cotas/nomeações/desistências, filtros e paginação; conferir fonte e saídas antes de publicar; não incluir arquivos privados de candidatos ou credenciais; atualizar o parâmetro de versão da referência JavaScript se ela mudar.

## Constitution Check

### Antes da pesquisa

- **Preservação do comportamento**: PASS — apenas novos quantitativos e as indicações dependentes deles mudam; demais comportamentos permanecem.
- **Arquitetura simples**: PASS — reutiliza CSV, gerador, JavaScript estático e página existentes; nenhum servidor, banco ou dependência nova.
- **Dados e privacidade**: PASS — a fonte nova é a imagem de quantitativos agregados; dados pessoais de candidatos e arquivos privados não serão copiados para os artefatos de design ou publicação.
- **Verificação de alterações**: PASS — plano inclui testes Node, consistência local com CSVs, testes Playwright e revisão visual.
- **Transparência dos resultados**: PASS — preserva as legendas de nomeação, possível desistência, vagas do edital e vagas atuais adicionais, assim como a identificação de classificações estimadas.

### Depois do design

- **Resultado**: PASS — entidades, interface pública e roteiro de validação não ampliam a arquitetura nem enfraquecem os requisitos de privacidade.
- **Gate de publicação**: PASS — a publicação dos dados só ocorre após conferir a origem agregada e aprovar os testes de consistência dependentes dos CSVs locais.

## Project Structure

### Documentation (this feature)

```text
specs/003-atualizar-vagas-concurso/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── website-ui.md
├── checklists/
│   └── requirements.md
└── tasks.md              # Phase 2; not created by this command
```

### Source Code (repository root)

```text
csv/
└── vagas-concurso.csv                 # Canonical vacancy and original-edital values
js/
├── vagas-concurso.js                  # Generated page data
├── gerar-nomeacoes.js                 # Existing data generator, including vacancy export
├── classificacao-concurso.js          # Existing candidate vacancy assignment rules
├── controlador-site.js                # Candidate projection and row presentation
├── resultados-concurso.test.js        # Vacancy totals and assignment regression checks
└── resultados-csv.test.js             # CSV, generated data, and displayed table consistency
index.html                              # Static vacancy table, legend, and script cache version
tests/
├── concurso.spec.js                    # Browser behavior for candidate filters/highlights
└── estatisticas.spec.js                # Statistics UI regressions
README.md                               # Data source, validation, and publication guidance
```

**Structure Decision**: Reutilizar os arquivos e pastas existentes. O CSV permanece como fonte editável; o JavaScript de vagas é gerado pelo fluxo já documentado; a tabela estática e sua legenda são mantidas no `index.html`. Os testes unitários, de consistência local e de navegador permanecem em seus locais atuais. Não há novo serviço, módulo de runtime ou pasta de produção.

## Complexity Tracking

Não há violações dos gates da constituição nem complexidade adicional a justificar.

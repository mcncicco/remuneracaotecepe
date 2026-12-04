# Research: Atualização de vagas do concurso

**Status**: concluído em 2026-12-04. Não há decisões de tecnologia em aberto nem dependências externas que exijam pesquisa fora do repositório.

## Decisões

### Manter o CSV de vagas como fonte canônica

- **Decisão**: Atualizar os valores de cargos vagos em `csv/vagas-concurso.csv`, mantendo inalteradas as colunas de vagas ofertadas no edital.
- **Racional**: O arquivo já representa as 10 combinações de cargo e especialidade e mantém, lado a lado, as quantidades atuais e as originais do edital. O teste de consistência usa essa fonte para validar os dados JavaScript e a tabela exibida.
- **Alternativas consideradas**: Alterar somente os números no HTML ou no JavaScript gerado. Rejeitadas por criar fontes duplicadas e permitir divergências entre interface, dados de classificação e arquivo de origem.

### Reutilizar a geração de dados e a classificação existentes

- **Decisão**: Regenerar `js/vagas-concurso.js` pelo comando existente `node js/gerar-nomeacoes.js --site-data-only` e manter `ContestRanking.assignVacancyTypes` como a regra para projetar vagas nos candidatos.
- **Racional**: O gerador já converte e valida os campos numéricos das 10 linhas. A classificação existente separa vagas do edital e adicionais, aplica limites de vagas por modalidade e combina os tipos elegíveis do candidato PCD/Negro.
- **Alternativas consideradas**: Criar outro gerador ou uma nova implementação da classificação. Rejeitadas por duplicar validação e regras que já têm testes de regressão.

### Sincronizar interface, legenda e testes

- **Decisão**: Atualizar os valores estáticos da tabela e seus totais, revisar as legendas e expectativas dos testes para refletir o novo quadro; preservar as regras e textos existentes quando ainda corretos.
- **Racional**: `index.html` contém uma tabela estática e legenda visual; `js/resultados-csv.test.js` compara a tabela às fontes; `js/resultados-concurso.test.js` contém somas explícitas do quadro atual e do edital. A versão da referência JavaScript deve mudar se o dado gerado for republicado.
- **Alternativas consideradas**: Confiar somente nos testes de navegador ou atualizar somente o dado gerado. Rejeitadas porque não cobrem divergência com a tabela estática nem os totais agregados esperados.

## Evidências do repositório

- `csv/vagas-concurso.csv` contém 10 registros, com campos atuais separados dos campos do edital.
- `js/gerar-nomeacoes.js` valida a quantidade de linhas e números não negativos antes de gerar o arquivo JavaScript de vagas.
- `js/classificacao-concurso.js` atribui separadamente tipos de vaga do edital e adicionais, limitados pelos quantitativos atuais.
- `js/resultados-concurso.test.js` verifica a classificação e as somas atuais e originais.
- `js/resultados-csv.test.js` confere CSV, dados gerados, totais por cargo e a tabela e o total exibidos no HTML.
- `README.md` documenta a validação de consistência local com CSVs privados e alerta para não compartilhar saídas brutas.

## Valores de referência

- Novo quadro: **73 vagas** — 51 AC, 6 PCD e 16 PPP.
- Subtotais atuais: Auditor de Controle Externo 24; Analista de Controle Externo 28; Analista de Gestão 20; Procurador 1.
- Quadro original do edital mantido: **59 vagas numéricas** — 36 AC, 10 PCD e 13 PPP, sem alterar a informação de cadastro de reserva.

Nenhum serviço, protocolo externo ou formato novo foi introduzido.

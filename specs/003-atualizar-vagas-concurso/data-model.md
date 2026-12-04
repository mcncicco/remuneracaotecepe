# Data Model: Atualização de vagas do concurso

Este modelo descreve os dados agregados e as relações necessárias à atualização. Não inclui nomes, inscrições, datas de nascimento ou outros dados pessoais.

## Cargo e especialidade

Identifica cada grupo de candidatos e a linha correspondente de vagas. A combinação normalizada de cargo e especialidade deve identificar exatamente um registro.

| Cargo | Especialidade | Vagas atuais | AC | PCD | PPP | Edital AC | Edital PCD | Edital PPP | Total edital |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Auditor de Controle Externo | Contas Públicas | 18 | 13 | 1 | 4 | 5 | 1 | 2 | 8 |
| Auditor de Controle Externo | Contas Públicas de Saúde | 0 | 0 | 0 | 0 | 3 | 1 | 1 | 5 |
| Auditor de Controle Externo | Obras Públicas | 2 | 2 | 0 | 0 | 1 | 1 | 1 | 3 |
| Auditor de Controle Externo | Tecnologia da Informação | 4 | 2 | 1 | 1 | 2 | 1 | 1 | 4 |
| Analista de Controle Externo | Contas Públicas | 25 | 19 | 1 | 5 | 7 | 1 | 2 | 10 |
| Analista de Controle Externo | Obras Públicas | 2 | 1 | 0 | 1 | 4 | 1 | 1 | 6 |
| Analista de Controle Externo | Tecnologia da Informação | 1 | 0 | 1 | 0 | 2 | 1 | 1 | 4 |
| Analista de Gestão | Administração | 19 | 14 | 1 | 4 | 6 | 1 | 2 | 9 |
| Analista de Gestão | Julgamento | 1 | 0 | 0 | 1 | 5 | 1 | 2 | 8 |
| Procurador do Tribunal de Contas | — | 1 | 0 | 1 | 0 | 1 | 1 | 0 | 2 |
| **Total** |  | **73** | **51** | **6** | **16** | **36** | **10** | **13** | **59** |

### Regras de integridade

- `Vagas atuais = AC + PCD + PPP` em cada registro.
- `Total edital = Edital AC + Edital PCD + Edital PPP` para as vagas numericamente definidas; o cadastro de reserva permanece indicado separadamente.
- Todos os quantitativos são inteiros não negativos.
- Vaga atual zero é um valor confirmado; dado ausente ou conflito não equivale a zero e deve bloquear a publicação até ser resolvido.
- A atualização altera somente as vagas atuais; as quantidades do edital permanecem as já fornecidas.
- As somas globais atuais são 73, 51, 6 e 16. As somas originais do edital são 59, 36, 10 e 13.

## Candidato do resultado

Representa um registro já publicado de uma pessoa candidata, associado a cargo/especialidade e fase.

| Campo conceitual | Significado |
|---|---|
| Cargo e especialidade | Grupo de concorrência ao qual a classificação pertence. |
| Classificação | Posição na lista da modalidade; pode estar ausente nos resultados incompletos/estimados. |
| Situação | Aprovado, Aprovado PCD, Aprovado Negro ou Aprovado PCD/Negro. |
| Nomeado | Indica nomeação oficial já associada ao candidato; nomeados não são tratados como disponibilidade remanescente. |
| Possível desistência | Indicação inferida pelas regras existentes, não confirmação de desistência individual. |
| Tipo de vaga | Modalidade(s) de concorrência em que o registro está dentro do limite atual. |
| Origem do destaque | Vaga dentro do quantitativo originalmente ofertado ou vaga atual adicional. |

### Relação com as modalidades

- Aprovado concorre à ampla concorrência (AC).
- Aprovado PCD e Aprovado PCD/Negro concorrem à lista PCD.
- Aprovado Negro e Aprovado PCD/Negro concorrem à lista PPP.
- PCD/Negro pode aparecer em ambas as listas qualificadas, mas os totais de vagas não se somam duas vezes para formar o quadro agregado.
- Para cada modalidade, a quantidade atual limita os candidatos elegíveis. Até o limite original, o destaque pertence às vagas do edital; somente a quantidade acima do limite original é classificada como adicional, conforme a regra atual.
- Classificação estimada permanece distinguida de classificação oficial e não altera as regras de nomeação.

## Totais por cargo

| Cargo | Vagas atuais |
|---|---:|
| Auditor de Controle Externo | 24 |
| Analista de Controle Externo | 28 |
| Analista de Gestão | 20 |
| Procurador do Tribunal de Contas | 1 |

# Contract: Interface pública de vagas e resultado do concurso

Este contrato descreve o conteúdo observável da página para quem consulta as estatísticas e o resultado. Não cria endpoint de dados nem altera formatos de integração.

## Tabela de cargos vagos

- Uma linha por cargo e especialidade, totalizando 10 linhas.
- Colunas distinguem cargo, especialidade, total atual de cargos vagos, AC, PCD e PPP.
- Os quantitativos devem corresponder integralmente à tabela de [data-model.md](../data-model.md).
- Os subtotais por cargo devem ser 24, 28, 20 e 1; o total geral, 73; os totais por modalidade, 51 AC, 6 PCD e 16 PPP.
- Quantidades originalmente ofertadas no edital não são substituídas pelo quadro atual e continuam disponíveis para os destaques do concurso.
- A nota explicativa de AC, PCD e PPP e de suas regras de reserva permanece visível e coerente com a fonte vigente.

## Tabela do concurso e legendas

- A seleção de cargo, pesquisa, filtro por situação, ordenação e paginação continuam disponíveis.
- Cada resultado mantém a distinção de dados oficiais e estimados.
- As indicações existentes continuam visualmente distintas: nomeado por portaria; possível desistência inferida; candidato dentro das vagas do edital; candidato dentro das vagas atuais que excedem o limite do edital.
- A legenda deve explicar cada indicação e não declarar uma possível desistência como fato.
- Os candidatos elegíveis e os limites de cada modalidade refletem o novo quadro e as quantidades do edital preservadas.
- Se não houver vagas em uma especialidade ou modalidade, o quantitativo zero é explícito e nenhum candidato é destacado como ocupante dessa vaga.

## Comportamento de falha

- Fonte ausente, quantitativo inválido ou total inconsistente deve ser detectado na validação antes da publicação; a interface não deve apresentar o erro como um quadro válido.
- Nenhum teste ou artefato desta atualização deve expor dados privados que não façam parte do conteúdo público já existente.

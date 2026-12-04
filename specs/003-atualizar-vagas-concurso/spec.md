# Feature Specification: Atualização de vagas do concurso

**Feature Branch**: `adocao-spec-kit`

**Created**: 2026-12-04

**Status**: Draft

**Input**: User description: "Em anexo, seguem os novos cargos vagos. Fazer a contabilização dos cargos do edital com vagas e dos cargos vagos, de acordo com a nova quantidade e as regras antigas, atualizando as estatísticas de cargos vagos e também o resultado do concurso dos candidatos com as devidas legendas."

## User Scenarios & Testing

### User Story 1 - Consultar os cargos vagos atualizados (Priority: P1)

Como pessoa que consulta as estatísticas do concurso, quero ver os cargos vagos atualizados por cargo, especialidade e modalidade, para compreender a distribuição atual das vagas.

**Why this priority**: Os quantitativos atualizados são a base para a estatística e para indicar quais candidatos estão dentro das oportunidades existentes.

**Independent Test**: Comparar cada linha e os totais da tabela do site com os quantitativos da imagem fornecida.

**Acceptance Scenarios**:

1. **Given** a tabela de cargos vagos, **When** a pessoa consulta as especialidades, **Then** os quantitativos são: Auditor de Controle Externo — Contas públicas 18 (AC 13, PCD 1, PPP 4), Contas públicas de saúde 0 (0, 0, 0), Obras públicas 2 (2, 0, 0) e Tecnologia da Informação 4 (2, 1, 1); Analista de Controle Externo — Contas públicas 25 (19, 1, 5), Obras públicas 2 (1, 0, 1) e Tecnologia da Informação 1 (0, 1, 0); Analista de Gestão — Administração 19 (14, 1, 4) e Julgamento 1 (0, 0, 1); Procurador do Tribunal de Contas 1 (0, 1, 0).
2. **Given** os quantitativos atualizados, **When** a tabela apresenta os subtotais e totais, **Then** ela mostra 24 vagas para Auditor de Controle Externo, 28 para Analista de Controle Externo, 20 para Analista de Gestão e 1 para Procurador, totalizando 73 (51 AC, 6 PCD e 16 PPP).
3. **Given** as quantidades de vagas originalmente ofertadas no edital, **When** a tabela e o resultado do concurso são atualizados, **Then** os números originais continuam identificáveis separadamente e não são substituídos pelos novos cargos vagos.

### User Story 2 - Identificar candidatos conforme as vagas disponíveis (Priority: P1)

Como pessoa que consulta o resultado do concurso, quero que a indicação de candidatos dentro das vagas considere os novos quantitativos e as regras já utilizadas, para distinguir oportunidades originalmente ofertadas de vagas atuais adicionais.

**Why this priority**: A utilidade da atualização depende de relacionar os novos quantitativos às classificações dos candidatos sem alterar os critérios já conhecidos.

**Independent Test**: Usar classificações de teste nos limites das vagas do edital e das vagas atuais, incluindo ampla concorrência, PCD, PPP e candidato PCD/Negro, e comparar as indicações com as regras existentes.

**Acceptance Scenarios**:

1. **Given** as quantidades do edital e os novos quantitativos atuais, **When** o resultado é calculado por cargo, especialidade e modalidade, **Then** candidatos dentro do número originalmente ofertado e não nomeados são identificados como dentro das vagas do edital, e oportunidades atuais acima desse limite são identificadas separadamente.
2. **Given** que o total atual de vagas de uma modalidade seja menor que o número originalmente ofertado para ela, **When** o resultado é atualizado, **Then** o total atual limita a quantidade de candidatos destacados, e essas vagas permanecem no grupo das vagas do edital conforme a regra existente.
3. **Given** candidatos com situações Aprovado, Aprovado PCD, Aprovado Negro ou Aprovado PCD/Negro, **When** as listas de classificação são consideradas, **Then** Aprovado concorre pela ampla concorrência; Aprovado PCD e Aprovado PCD/Negro concorrem também pelas vagas PCD; Aprovado Negro e Aprovado PCD/Negro concorrem também pelas vagas PPP.
4. **Given** candidato nomeado ou marcado como possível desistência pelas regras atuais, **When** os destaques são atualizados, **Then** a indicação de nomeação ou possível desistência continua prevalecendo conforme o comportamento existente, sem contar a mesma oportunidade mais de uma vez.

### User Story 3 - Entender as indicações e suas limitações (Priority: P2)

Como pessoa que consulta a tabela do concurso, quero entender o significado dos destaques e das situações dos candidatos, para não confundir uma estimativa com uma nomeação oficial.

**Why this priority**: Os novos totais afetam a interpretação dos destaques; legendas corretas e visíveis tornam a informação transparente.

**Independent Test**: Conferir que cada tipo de destaque e cada situação de candidato têm explicação correspondente e que cenários estimados permanecem identificados como estimativas.

**Acceptance Scenarios**:

1. **Given** candidatos nomeados, não nomeados dentro das vagas do edital, não nomeados dentro das vagas atuais adicionais e possíveis desistências, **When** a pessoa consulta a legenda, **Then** cada destaque tem uma descrição correspondente e distinta.
2. **Given** resultados oficiais e classificações estimadas, **When** a pessoa consulta os candidatos, **Then** a situação oficial ou a natureza estimada continua claramente distinguida, sem apresentar uma estimativa como resultado oficial.
3. **Given** que uma modalidade ou especialidade tenha zero vagas, **When** a lista de candidatos é apresentada, **Then** nenhum candidato é indicado como dentro de vagas inexistentes nessa modalidade ou especialidade.

### Edge Cases

- Especialidades ou modalidades com zero cargos vagos devem continuar visíveis com quantitativo zero e não gerar destaques de vagas atuais.
- Os quantitativos por modalidade devem somar o total de cada especialidade e os subtotais por cargo.
- Um candidato PCD/Negro pode ser considerado nas listas PCD e PPP, mas a mesma vaga não pode ser contada duas vezes no total.
- Se o quantitativo atual de uma modalidade for inferior ao ofertado no edital, o destaque deve respeitar o limite atual, preservando a classificação no grupo do edital conforme a regra existente.
- Nomeações, possíveis desistências, filtros, ordenação e paginação existentes não devem ser apagados ou reinterpretados pela atualização.
- Dados ausentes para uma especialidade ou modalidade não podem ser presumidos como novas vagas; devem ser diferenciados de um zero confirmado antes da publicação.
- A ausência de nota ou classificação estimada em listas ainda não homologadas não deve ser interpretada como reprovação.

## Requirements

### Functional Requirements

- **FR-001**: A estatística de cargos vagos MUST apresentar os quantitativos da imagem fornecida para cada cargo, especialidade e modalidade.
- **FR-002**: A estatística MUST apresentar subtotais de 24 vagas para Auditor de Controle Externo, 28 para Analista de Controle Externo, 20 para Analista de Gestão e 1 para Procurador do Tribunal de Contas, e total geral de 73.
- **FR-003**: A soma das modalidades MUST resultar em 51 vagas de ampla concorrência, 6 vagas PCD e 16 vagas PPP, totalizando 73.
- **FR-004**: A quantidade originalmente ofertada no edital MUST continuar separada da quantidade atual de cargos vagos, e a atualização dos cargos vagos MUST NOT alterar os dados originais do edital.
- **FR-005**: A identificação de candidatos dentro das vagas MUST recalcular-se a partir dos novos cargos vagos e das quantidades originais do edital, mantendo as regras anteriores para cargos, especialidades, modalidades e classificação.
- **FR-006**: As regras de concorrência MUST manter Aprovado na ampla concorrência; Aprovado PCD e Aprovado PCD/Negro nas vagas PCD; e Aprovado Negro e Aprovado PCD/Negro nas vagas PPP, permitindo que PCD/Negro concorra pelas duas listas sem duplicar vagas no total.
- **FR-007**: A quantidade atual disponível MUST limitar o número de candidatos destacados por modalidade; quando o total atual for inferior ao ofertado no edital, o destaque correspondente MUST permanecer no grupo de vagas do edital, conforme a regra existente.
- **FR-008**: As indicações existentes de nomeação e possível desistência MUST ser preservadas e MUST NOT ser classificadas novamente como vagas disponíveis para candidatos já nomeados.
- **FR-009**: A legenda MUST descrever claramente os destaques de nomeação, possível desistência, vagas originalmente ofertadas e vagas atuais adicionais, de acordo com o resultado recalculado.
- **FR-010**: Resultados oficiais e estimados MUST permanecer diferenciados; classificações estimadas MUST NOT ser apresentadas como nomeações ou resultados oficiais.
- **FR-011**: Os filtros, a pesquisa, a ordenação e a paginação do resultado do concurso MUST continuar funcionando após a atualização dos dados e dos destaques.
- **FR-012**: As notas explicativas sobre AC, PCD e PPP e suas regras de arredondamento MUST permanecer coerentes com a fonte vigente e com a apresentação dos quantitativos.
- **FR-013**: Dados faltantes ou conflitantes MUST ser identificados antes da publicação; o sistema MUST NOT tratá-los silenciosamente como zero ou como oportunidade disponível.
- **FR-014**: Dados pessoais de candidatos e arquivos de origem privados MUST NOT ser incluídos na especificação ou nos artefatos públicos além dos dados pessoais que já fazem parte do resultado publicado.

### Key Entities

- **Cargo vago atual**: quantidade de vagas por cargo, especialidade e modalidade (AC, PCD e PPP), incluindo subtotais e total geral.
- **Vaga originalmente ofertada**: quantidade de vagas do edital para o cargo, especialidade e modalidade, mantida distinta do quadro atual.
- **Candidato**: pessoa identificada no resultado por cargo, especialidade, classificação e situação de aprovação, com eventual condição de nomeado ou possível desistência.
- **Indicação de vaga**: classificação visual que distingue nomeação, possível desistência, vaga do edital e vaga atual adicional, associada à respectiva legenda.

## Success Criteria

### Measurable Outcomes

- **SC-001**: As 10 linhas de especialidade/cargo da tabela correspondem integralmente aos quantitativos fornecidos na imagem.
- **SC-002**: Os subtotais exibidos são 24, 28, 20 e 1; o total geral exibido é 73.
- **SC-003**: Os totais por modalidade são 51 AC, 6 PCD e 16 PPP, e sua soma é igual ao total geral.
- **SC-004**: Em todos os casos de teste nos limites do edital e do quadro atual, a quantidade e a modalidade dos candidatos destacados correspondem às regras anteriores e aos novos quantitativos.
- **SC-005**: Candidatos nomeados, possíveis desistências e candidatos dentro de vagas mantêm indicações mutuamente compreensíveis, com legenda correspondente para cada categoria.
- **SC-006**: O resultado mantém a distinção entre situação oficial e classificação estimada, sem converter ausência de nota ou colocação estimada em reprovação.
- **SC-007**: Os filtros, pesquisa, ordenação e paginação continuam permitindo consultar os candidatos após a atualização.

## Assumptions

- Os quantitativos da imagem anexada são o novo quadro de cargos vagos a utilizar; AC, PCD e PPP são as modalidades informadas na própria tabela.
- As quantidades originalmente ofertadas no edital permanecem as já registradas no projeto e não foram alteradas pela imagem.
- As regras anteriores de classificação, concorrência por modalidade, nomeações, possíveis desistências e cores/legendas devem ser preservadas; o escopo é atualizar os dados e recalcular as indicações afetadas.
- O total informado é calculado por especialidade, cargo e modalidade: 73 vagas, sendo 51 AC, 6 PCD e 16 PPP.
- Outras informações do concurso, inclusive resultados, notas, datas e situações de aprovação, permanecem inalteradas, salvo os destaques derivados dos novos quantitativos.

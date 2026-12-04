# Quickstart: Validação da atualização de vagas

Este roteiro será usado para validar a implementação antes da publicação. Execute localmente na raiz do repositório e mantenha os CSVs privados na máquina; não os anexe, publique ou compartilhe as saídas brutas dos testes.

## Pré-requisitos

- Node.js LTS instalado.
- Dependências do projeto instaladas com `npm ci`.
- CSVs locais necessários à validação de consistência disponíveis em `csv/`; não são necessários para os testes Playwright, que usam dados fictícios.

## Gerar e validar os dados

1. Conferir os 10 registros de `csv/vagas-concurso.csv` contra a imagem fornecida. Confirmar que os campos do edital não foram alterados.
2. Gerar novamente os dados estáticos das vagas com `node js/gerar-nomeacoes.js --site-data-only`. O comando também reconstrói os dados de nomeações usando o CSV local correspondente; conferir que os dados de nomeação não sofreram alteração.
3. Conferir na interface os 10 registros, os subtotais por cargo e os totais: 73 vagas atuais, 51 AC, 6 PCD, 16 PPP; edital original, 59 vagas numéricas, 36 AC, 10 PCD e 13 PPP.
4. Conferir as projeções no resultado para AC, PCD e PPP, incluindo candidato PCD/Negro, nomeações, possíveis desistências e limites entre vagas do edital e vagas atuais adicionais.

## Comandos de validação

Executar os testes Node:

```powershell
npm run test:node
```

Executar a consistência local entre os CSVs privados, dados gerados e tabela:

```powershell
node --test js/resultados-concurso.test.js js/resultados-csv.test.js
```

Executar os testes de navegador com dados fictícios:

```powershell
npm run test:e2e
```

Para instalação inicial dos navegadores de teste, se necessário:

```powershell
npx playwright install chromium
```

## Resultado esperado

- Todos os comandos terminam com sucesso.
- As comparações do teste de consistência confirmam CSV, dados gerados, totais por cargo e tabela HTML.
- Os testes cobrem limites das vagas do edital e do quadro atual, modalidades reservadas, candidatos PCD/Negro e manutenção da legenda, sem divulgar nomes reais.
- O teste local de consistência dos CSVs é executado e revisado na máquina do responsável; sua aprovação deve corresponder à revisão exata a publicar.
- Se JavaScript for alterado, atualizar a versão `v` da referência em `index.html`; revisar as mudanças e aprovar os dados antes de publicar.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ContestRanking = require('./classificacao-concurso.js');
const { calculate, findWithdrawals } = ContestRanking;
const readProjectFile = fileName => fs.readFileSync(path.join(__dirname, fileName), 'utf8');
const statuses = new Set(['Aprovado', 'Aprovado PCD', 'Aprovado PCD/Negro', 'Aprovado Negro']);
const countStatuses = results => results.reduce((counts, result) => {
  counts[result.situacao] = (counts[result.situacao] || 0) + 1;
  return counts;
}, {});

const sample = [
  { nascimento: '01/01/2000', objetiva: 60, discursiva: 18.5 },
  { nascimento: '01/01/1980', objetiva: 59, discursiva: 19.5, ordemDesempate: 2 },
  { nascimento: '01/01/1980', objetiva: 58, discursiva: 20.5, ordemDesempate: 1 },
  { nascimento: '01/01/1990', objetiva: 70, discursiva: 8 },
  { nascimento: '01/01/1970', objetiva: 90, discursiva: null }
];
const ranked = calculate(sample);
assert.deepEqual(ranked.map(result => result.classificacao), [3, 2, 1, 4, null]);
assert.deepEqual(ranked.map(result => result.final), [78.5, 78.5, 78.5, 78, null]);
assert.equal(sample[0].classificacao, undefined);
assert.deepEqual(calculate([
  { nascimento: '01/01/1980', objetiva: 50, discursiva: 10 },
  { nascimento: '01/01/1980', objetiva: 50, discursiva: 10 }
]).map(result => result.classificacao), [1, 1]);
const quotaGroups = [
  { field: 'vagas_quadro_ac', editalField: 'edital_vagas_ac', label: 'Ampla', statuses: new Set(['Aprovado']) },
  { field: 'vagas_quadro_pcd', editalField: 'edital_vagas_pcd', label: 'PCD', statuses: new Set(['Aprovado PCD', 'Aprovado PCD/Negro']) },
  { field: 'vagas_quadro_ppp', editalField: 'edital_vagas_negros', label: 'Negro/PPP', statuses: new Set(['Aprovado Negro', 'Aprovado PCD/Negro']) }
];
const withdrawalCandidates = [
  { classificacao: 1, situacao: 'Aprovado' },
  { classificacao: 2, situacao: 'Aprovado PCD/Negro' },
  { classificacao: 3, situacao: 'Aprovado Negro' },
  { classificacao: 4, situacao: 'Aprovado PCD' },
  { classificacao: 5, situacao: 'Aprovado' },
  { classificacao: 5, situacao: 'Aprovado' }
];
const appointedForWithdrawal = new Set([withdrawalCandidates[2], withdrawalCandidates[4]]);
const isAppointedForWithdrawal = candidate => appointedForWithdrawal.has(candidate);
const withdrawals = findWithdrawals(withdrawalCandidates, quotaGroups, isAppointedForWithdrawal);
assert.ok(withdrawals.has(withdrawalCandidates[0]));
assert.ok(withdrawals.has(withdrawalCandidates[1]));
assert.ok(!withdrawals.has(withdrawalCandidates[3]));
assert.ok(!withdrawals.has(withdrawalCandidates[4]));
assert.ok(!withdrawals.has(withdrawalCandidates[5]));
assert.ok(!findWithdrawals([{ classificacao: null, situacao: 'Aprovado' }], quotaGroups, () => false).size);

const vacancyCandidates = [
  { classificacao: 1, situacao: 'Aprovado' },
  { classificacao: 2, situacao: 'Aprovado PCD/Negro' },
  { classificacao: 3, situacao: 'Aprovado PCD' },
  { classificacao: 4, situacao: 'Aprovado Negro' }
];
const projectedVacancies = ContestRanking.assignVacancyTypes(vacancyCandidates, quotaGroups, {
  vagas_quadro_ac: 1,
  edital_vagas_ac: 1,
  vagas_quadro_pcd: 2,
  edital_vagas_pcd: 1,
  vagas_quadro_ppp: 1,
  edital_vagas_negros: 1
}, () => false);
assert.deepEqual(projectedVacancies.get(vacancyCandidates[0]), {
  types: ['Ampla'],
  editalTypes: ['Ampla'],
  additionalTypes: []
});
assert.deepEqual(projectedVacancies.get(vacancyCandidates[1]), {
  types: ['PCD', 'Negro/PPP'],
  editalTypes: ['PCD', 'Negro/PPP'],
  additionalTypes: []
});
assert.deepEqual(projectedVacancies.get(vacancyCandidates[2]), {
  types: ['PCD'],
  editalTypes: [],
  additionalTypes: ['PCD']
});
assert.equal(projectedVacancies.has(vacancyCandidates[3]), false);

const fewerThanEdital = ContestRanking.assignVacancyTypes([
  { classificacao: 1, situacao: 'Aprovado' },
  { classificacao: 2, situacao: 'Aprovado' }
], quotaGroups, {
  vagas_quadro_ac: 1,
  edital_vagas_ac: 2,
  vagas_quadro_pcd: 0,
  edital_vagas_pcd: 0,
  vagas_quadro_ppp: 0,
  edital_vagas_negros: 0
}, () => false);
assert.deepEqual(fewerThanEdital.get(fewerThanEdital.keys().next().value), {
  types: ['Ampla'],
  editalTypes: ['Ampla'],
  additionalTypes: []
});
assert.equal(fewerThanEdital.size, 1);

const expandedVacancies = [
  { classificacao: 1, situacao: 'Aprovado' },
  { classificacao: 2, situacao: 'Aprovado' },
  { classificacao: 3, situacao: 'Aprovado' },
  { classificacao: 4, situacao: 'Aprovado' }
];
const projectedExpandedVacancies = ContestRanking.assignVacancyTypes(expandedVacancies, quotaGroups, {
  vagas_quadro_ac: 3,
  edital_vagas_ac: 1,
  vagas_quadro_pcd: 0,
  edital_vagas_pcd: 0,
  vagas_quadro_ppp: 0,
  edital_vagas_negros: 0
}, () => false);
assert.deepEqual(projectedExpandedVacancies.get(expandedVacancies[0]), {
  types: ['Ampla'],
  editalTypes: ['Ampla'],
  additionalTypes: []
});
for (const candidate of expandedVacancies.slice(1, 3)) {
  assert.deepEqual(projectedExpandedVacancies.get(candidate), {
    types: ['Ampla'],
    editalTypes: [],
    additionalTypes: ['Ampla']
  });
}
assert.equal(projectedExpandedVacancies.has(expandedVacancies[3]), false);

const appointedCandidate = { classificacao: 1, situacao: 'Aprovado' };
const remainingCandidates = [
  appointedCandidate,
  { classificacao: 2, situacao: 'Aprovado' },
  { classificacao: 3, situacao: 'Aprovado' }
];
const projectedRemainingCandidates = ContestRanking.assignVacancyTypes(remainingCandidates, quotaGroups, {
  vagas_quadro_ac: 2,
  edital_vagas_ac: 1,
  vagas_quadro_pcd: 0,
  edital_vagas_pcd: 0,
  vagas_quadro_ppp: 0,
  edital_vagas_negros: 0
}, candidate => candidate === appointedCandidate);
assert.equal(projectedRemainingCandidates.has(appointedCandidate), false);
assert.equal(projectedRemainingCandidates.size, 2);

const data = vm.runInNewContext(`${readProjectFile('resultado-concurso.js')}\ncontestData`);
assert.deepEqual(Array.from(data, career => career.resultados.length), [135, 87, 73, 34, 155, 25]);
for (const career of data) {
  career.resultados.forEach((result, index) => {
    assert.equal(result.classificacao, index + 1);
    assert.ok(result.nome && Number.isFinite(result.objetiva) && Number.isFinite(result.discursiva) && Number.isFinite(result.final));
    assert.match(result.nascimento, /^\d{2}\/\d{2}\/\d{4}$/);
    assert.ok(statuses.has(result.situacao));
    assert.deepEqual(Object.keys(result).sort(), ['classificacao', 'discursiva', 'final', 'nascimento', 'nome', 'objetiva', 'situacao', 'titulos']);
    assert.equal(result.titulos === null, !career.cargo.startsWith('PROCURADOR'));
  });
}
assert.deepEqual(countStatuses(data.flatMap(career => career.resultados)), {
  Aprovado: 433,
  'Aprovado Negro': 47,
  'Aprovado PCD': 27,
  'Aprovado PCD/Negro': 2
});
assert.equal(data[0].resultados[0].nome, 'Washington Luis Galdina de Souza');
assert.equal(data[0].resultados[0].final, 80);
assert.equal(data[5].resultados[0].nome, 'Roberta Gouveia de Rezende Pereira');
assert.equal(data[5].resultados[0].titulos, 3);
assert.equal(data[5].resultados[0].final, 102.5);

const reapplication = vm.runInNewContext(`${readProjectFile('resultado-reaplicacao.js')}\ncontestReapplicationData`);
const expected = new Map([
  ['ANALISTA DE CONTROLE EXTERNO-CONTAS PÚBLICAS', [765, 277]],
  ['ANALISTA DE GESTÃO-ADMINISTRAÇÃO', [1533, 85]],
  ['AUDITOR DE CONTROLE EXTERNO-CONTAS PÚBLICAS', [862, 209]],
  ['AUDITOR DE CONTROLE EXTERNO-TECNOLOGIA DA INFORMAÇÃO', [245, 116]]
]);
assert.equal(reapplication.length, expected.size);
for (const career of reapplication) {
  assert.ok(expected.has(career.cargo));
  assert.equal(career.fase, 'reaplicacao');
  assert.deepEqual([career.resultados.length, career.resultados.filter(result => result.discursiva !== null).length], expected.get(career.cargo));
  career.resultados.forEach(result => {
    assert.ok(result.nome && Number.isFinite(result.objetiva));
    assert.ok(result.discursiva === null || Number.isFinite(result.discursiva));
    assert.equal(result.classificacao, null);
    assert.equal(result.titulos, null);
    assert.equal(result.final, null);
    assert.match(result.nascimento, /^\d{2}\/\d{2}\/\d{4}$/);
    assert.ok(statuses.has(result.situacao));
    assert.ok(Array.isArray(result.observacoes));
    assert.ok(result.observacoes.every(observation => ['Não enquadrado PPP', 'Não enquadrado PCD', 'Ausente Heteroidentificação', 'Ausente Perícia PCD'].includes(observation)));
    assert.deepEqual(Object.keys(result).sort(), ['classificacao', 'discursiva', 'final', 'nascimento', 'nome', 'objetiva', 'observacoes', 'ordemDesempate', 'situacao', 'titulos']);
    assert.equal(result.ordemDesempate === null, result.discursiva === null);
  });
  const calculated = calculate(career.resultados);
  const scored = calculated.filter(result => result.discursiva !== null);
  const orderedScored = [...scored].sort((first, second) => first.ordemDesempate - second.ordemDesempate);
  orderedScored.forEach((result, index) => assert.equal(result.ordemDesempate, index + 1));
  calculated.forEach(result => {
    if (result.discursiva === null) {
      assert.equal(result.final, null);
      assert.equal(result.classificacao, null);
      assert.equal(result.ordemDesempate, null);
      return;
    }
    assert.equal(result.final, (Math.round(result.objetiva * 100) + Math.round(result.discursiva * 100)) / 100);
    const birth = result.nascimento.split('/').reverse().join('-');
    const ahead = scored.filter(other =>
      other.final > result.final ||
      (other.final === result.final && other.nascimento.split('/').reverse().join('-') < birth) ||
      (other.final === result.final && other.nascimento === result.nascimento && other.ordemDesempate < result.ordemDesempate)
    ).length;
    assert.equal(result.classificacao, ahead + 1);
  });
  expected.delete(career.cargo);
}
const rankedReapplication = reapplication.map(career => ({ ...career, resultados: calculate(career.resultados) }));
const sortedOfficialCareers = ContestRanking.sortCareers(data);
const sortedReapplicationCareers = ContestRanking.sortCareers(rankedReapplication);
assert.deepEqual(Array.from(sortedOfficialCareers, career => career.cargo), Array.from(data, career => career.cargo).sort((first, second) => first.localeCompare(second, 'pt-BR')));
assert.deepEqual(Array.from(sortedReapplicationCareers, career => career.cargo), Array.from(rankedReapplication, career => career.cargo).sort((first, second) => first.localeCompare(second, 'pt-BR')));
const allRankedCareers = [
  ...data.map(career => ({ ...career, fase: 'concurso' })),
  ...rankedReapplication
];
const leonCareer = rankedReapplication.find(career => career.cargo === 'ANALISTA DE GESTÃO-ADMINISTRAÇÃO');
const leon = leonCareer.resultados.find(result => result.nome === 'Léon Denizard Almeida Maia de Oliveira');
assert.deepEqual(JSON.parse(JSON.stringify(ContestRanking.findOtherPlacements(rankedReapplication, leonCareer, leon))), [
  { cargo: 'AUDITOR DE CONTROLE EXTERNO-CONTAS PÚBLICAS', classificacao: 11 },
  { cargo: 'ANALISTA DE CONTROLE EXTERNO-CONTAS PÚBLICAS', classificacao: 19 }
]);
const analystTechnology = allRankedCareers.find(career => career.cargo === 'ANALISTA DE CONTROLE EXTERNO-TECNOLOGIA DA INFORMAÇÃO');
const andre = analystTechnology.resultados.find(result => result.nome === 'André Vitor de Almeida Palhares');
assert.deepEqual(JSON.parse(JSON.stringify(ContestRanking.findOtherPlacements(allRankedCareers, analystTechnology, andre))), [
  { cargo: 'AUDITOR DE CONTROLE EXTERNO-TECNOLOGIA DA INFORMAÇÃO', classificacao: 1 }
]);
assert.deepEqual(countStatuses(reapplication.flatMap(career => career.resultados)), {
  Aprovado: 2722,
  'Aprovado Negro': 534,
  'Aprovado PCD': 126,
  'Aprovado PCD/Negro': 23
});
assert.equal(expected.size, 0);

const contestRankingBrowser = vm.runInNewContext(`${readProjectFile('classificacao-concurso.js')}\nContestRanking`);
assert.equal(typeof contestRankingBrowser.findWithdrawals, 'function');
const appointments = vm.runInNewContext(`${readProjectFile('nomeacoes-concurso.js')}\nappointedCandidates`);
const officialCandidates = new Set(data.flatMap(career => career.resultados.map(result => `${career.cargo}|${result.nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleUpperCase('pt-BR')}`)));
assert.equal(appointments.length, 41);
assert.equal(new Set(appointments.map(appointment => `${appointment.cargo}|${appointment.nome}`)).size, appointments.length);
appointments.forEach(appointment => {
  assert.equal(appointment.fase, 'concurso');
  assert.ok(appointment.portaria);
  assert.ok(officialCandidates.has(`${appointment.cargo}|${appointment.nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleUpperCase('pt-BR')}`));
});
const vacancies = vm.runInNewContext(`${readProjectFile('vagas-concurso.js')}\nvacancyData`);
assert.equal(vacancies.length, 10);
assert.deepEqual(vacancies.reduce((totals, vacancy) => ({
  total: totals.total + vacancy.vagas_quadro_total,
  ampla: totals.ampla + vacancy.vagas_quadro_ac,
  pcd: totals.pcd + vacancy.vagas_quadro_pcd,
  negro: totals.negro + vacancy.vagas_quadro_ppp
}), { total: 0, ampla: 0, pcd: 0, negro: 0 }), { total: 73, ampla: 51, pcd: 6, negro: 16 });
assert.deepEqual(vacancies.reduce((totals, vacancy) => {
  totals[vacancy.cargo] = (totals[vacancy.cargo] || 0) + vacancy.vagas_quadro_total;
  return totals;
}, {}), {
  'Auditor de Controle Externo': 24,
  'Analista de Controle Externo': 28,
  'Analista de Gestão': 20,
  'Procurador do Tribunal de Contas': 1
});
assert.deepEqual(vacancies.reduce((totals, vacancy) => ({
  total: totals.total + vacancy.edital_total_sem_cr,
  ampla: totals.ampla + vacancy.edital_vagas_ac,
  pcd: totals.pcd + vacancy.edital_vagas_pcd,
  negro: totals.negro + vacancy.edital_vagas_negros
}), { total: 0, ampla: 0, pcd: 0, negro: 0 }), { total: 59, ampla: 36, pcd: 10, negro: 13 });
console.log('Resultados do concurso verificados.');
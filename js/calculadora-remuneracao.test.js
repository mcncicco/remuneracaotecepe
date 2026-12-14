const assert = require('node:assert/strict');
const { calculate, defaults, times } = require('./calculadora-remuneracao.js');

assert.equal(defaults.ceiling, 41845.48);
assert.equal(defaults.health50, false);
const results = calculate(defaults);
assert.deepEqual(results.map(result => result.grade), ['ACE-3', 'ACE-1', 'AGE-1']);
assert.deepEqual(results.map(result => result.net.toFixed(2)), ['23837.51', '21164.33', '16879.90']);
assert.deepEqual(results.map(result => result.health.toFixed(2)), ['1763.71', '1757.51', '1757.51']);
times.forEach((_, time) => {
	calculate({ ...defaults, time }).forEach(result => assert.equal(result.food, 2470.60));
});
[
	{ inflation: true },
	{ oldRegime: false, prevcom: true },
	{ qualification: 3, position: 1, location: 3, field: true, health50: true }
].forEach(options => {
	calculate({ ...defaults, ...options }).forEach(result => assert.equal(result.food, 2470.60));
});
const previousLocation = { benefits: 8203.785, net: 25140.008350499993, gross: 25705.682999999997, deductions: 8769.4596495 };
const locationResult = calculate({ ...defaults, location: 1 })[1];
assert.ok(Math.abs(locationResult.benefits - previousLocation.benefits - 224.60) < 1e-8);
assert.ok(Math.abs(locationResult.net - previousLocation.net - 224.60) < 1e-8);
assert.equal(locationResult.gross, previousLocation.gross);
assert.equal(locationResult.deductions, previousLocation.deductions);
const money = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
assert.equal(money.format(previousLocation.benefits), '8.203,79');
assert.equal(money.format(locationResult.benefits), '8.428,38');
const adjusted = calculate({ ...defaults, inflation: true });
adjusted.forEach((result, index) => {
	assert.equal(result.basePay, results[index].basePay * 1.05);
	assert.equal(result.incentive, results[index].incentive * 1.05);
	assert.equal(result.qualification, result.basePay * 0.03);
	assert.equal(result.pension, result.gross * 0.14);
	assert.equal(result.food, results[index].food);
});
assert.equal(adjusted[0].basePay.toFixed(2), '20576.64');
assert.equal(adjusted[0].incentive.toFixed(2), '10288.32');
assert.ok(adjusted[0].net > results[0].net);
const referenceOptions = { ...defaults, qualification: 0, oldRegime: false, health50: false };
const referenceScenarios = [
	[referenceOptions, ['25594.29', '22547.77', '17663.55']],
	[{ ...referenceOptions, prevcom: true, field: true }, ['26720.15', '23932.05', '17047.96']],
	[{ ...referenceOptions, oldRegime: true, field: true, health50: true }, ['26767.84', '23886.82', '17271.36']]
];
referenceScenarios.forEach(([options, expected]) => {
	assert.deepEqual(calculate(options).map(result => result.net.toFixed(2)), expected);
});
const fieldResults = calculate({ ...defaults, field: true });
assert.deepEqual(fieldResults.map(result => (result.field).toFixed(2)), ['2415.03', '2415.03', '0.00']);
const finalResults = calculate({ ...defaults, time: 7, oldRegime: false, prevcom: true });
assert.deepEqual(finalResults.map(result => result.grade), ['ACE-10', 'ACE-8', 'AGE-8']);
assert.ok(finalResults[0].ceilingReduction > 0);
const cappedOld = calculate({ ...defaults, time: 5 })[0];
assert.equal(cappedOld.ceilingReduction.toFixed(2), '2209.60');
assert.equal(cappedOld.pension.toFixed(2), '5858.37');
assert.equal(cappedOld.tax.toFixed(2), '8987.73');
assert.equal(cappedOld.deductions.toFixed(2), '17055.69');
assert.equal(cappedOld.net.toFixed(2), '32061.46');
const belowCeilingOld = calculate({ ...defaults, time: 4 })[0];
assert.equal(belowCeilingOld.pension.toFixed(2), '5710.84');
assert.equal(belowCeilingOld.tax.toFixed(2), '8738.51');
assert.equal(belowCeilingOld.net.toFixed(2), '31212.47');
const cappedPrevcom = calculate({ ...defaults, time: 5, oldRegime: false, prevcom: true })[0];
assert.equal(cappedPrevcom.pension.toFixed(2), '1186.58');
assert.equal(cappedPrevcom.prevcom.toFixed(2), '2836.44');
assert.equal(cappedPrevcom.tax.toFixed(2), '9492.45');
assert.equal(cappedPrevcom.net.toFixed(2), '33392.09');
const ceilingBelowRgps = calculate({ ...defaults, time: 5, oldRegime: false, prevcom: true, ceiling: 7000 })[0];
assert.equal(ceilingBelowRgps.pension.toFixed(2), '980.00');
assert.equal(ceilingBelowRgps.prevcom, 0);
assert.equal(ceilingBelowRgps.tax.toFixed(2), '746.77');
const oldFinal = calculate({ ...defaults, time: 7, prevcom: true })[0];
assert.ok(oldFinal.ceilingReduction > 0);
assert.equal(oldFinal.deductions, oldFinal.pension + oldFinal.prevcom + oldFinal.tax + oldFinal.ceilingReduction);
assert.equal(oldFinal.tax, (oldFinal.gross - oldFinal.ceilingReduction - oldFinal.pension) * 0.275 - defaults.taxDeduction);
const revisedCeilingScenario = calculate({ ...defaults, time: 7, qualification: 0, prevcom: false, oldRegime: false, health50: false });
assert.deepEqual(revisedCeilingScenario.map(result => result.ceilingReduction.toFixed(2)), ['8532.81', '1345.77', '0.00']);
assert.deepEqual(revisedCeilingScenario.map(result => result.net.toFixed(2)), ['35879.73', '35448.51', '29016.27']);
const revisedOldRegime = calculate({ ...defaults, time: 7, qualification: 0, prevcom: false });
assert.deepEqual(revisedOldRegime.map(result => result.ceilingReduction.toFixed(2)), ['8532.81', '1345.77', '0.00']);
assert.deepEqual(revisedOldRegime.map(result => result.tax.toFixed(2)), ['8987.73', '8987.73', '7074.19']);
const indemnityOptions = { ...defaults, time: 2, location: 1, field: true, health50: true };
const withoutInflation = calculate(indemnityOptions);
const withInflation = calculate({ ...indemnityOptions, inflation: true });
withInflation.forEach((result, index) => {
	assert.equal(result.basePay, withoutInflation[index].basePay * 1.05);
	assert.equal(result.incentive, withoutInflation[index].incentive * 1.05);
	['health', 'food', 'field', 'location'].forEach(benefit => {
		assert.equal(result[benefit], withoutInflation[index][benefit], `${benefit} changed with inflation for ${result.name}`);
	});
});
assert.notEqual(calculate({ ...indemnityOptions, health50: false })[0].health, withoutInflation[0].health);
assert.notEqual(calculate({ ...indemnityOptions, field: false })[0].field, withoutInflation[0].field);
assert.notEqual(calculate({ ...indemnityOptions, location: 0 })[1].location, withoutInflation[1].location);
console.log('Cálculos do simulador verificados.');
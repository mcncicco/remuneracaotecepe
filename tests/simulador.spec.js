const { test, expect } = require('@playwright/test');
const { openTestPage } = require('./helpers/page.js');

test.beforeEach(async ({ page }) => {
  await openTestPage(page);
});

test('exibe os valores iniciais e sincroniza a memória de cálculo', async ({ page }) => {
  await expect(page.locator('.card-value strong')).toHaveText([
    /23\.837,51/,
    /21\.164,33/,
    /16\.879,90/
  ]);
  await expect(page.locator('#breakdown-body tr').filter({ hasText: 'Total líquido' }).locator('td')).toHaveText([
    '23.837,51',
    '21.164,33',
    '16.879,90'
  ]);
  await expect(page.locator('#breakdown-body tr').filter({ hasText: 'Auxílio-alimentação' }).locator('td')).toHaveText([
    '2.470,60', '2.470,60', '2.470,60'
  ]);
  await page.locator('#location').selectOption('1');
  await expect(page.locator('#breakdown-body tr').filter({ hasText: 'Rendimentos indenizatórios' }).locator('td').nth(1)).toHaveText('8.428,38');
});

test('limita as contribuições ao teto e atualiza memória e gráfico', async ({ page }) => {
  const auditor = label => page.locator('#breakdown-body tr')
    .filter({ has: page.getByRole('rowheader', { name: label, exact: true }) }).locator('td').first();
  await page.locator('#time').selectOption('4');
  await expect(auditor('Contribuição previdenciária')).toHaveText('5.710,84');
  await expect(auditor('Imposto de renda (IRPF)')).toHaveText('8.738,51');
  await page.locator('#time').selectOption('5');
  await expect(auditor('Abate teto')).toHaveText('2.209,60');
  await expect(auditor('Contribuição previdenciária')).toHaveText('5.858,37');
  await expect(auditor('Imposto de renda (IRPF)')).toHaveText('8.987,73');
  await expect(auditor('Descontos')).toHaveText('17.055,69');
  await expect(auditor('Total líquido')).toHaveText('32.061,46');
  await expect(page.locator('.card-value strong').first()).toHaveText(/32\.061,46/);
  await page.locator('.advanced summary').click();
  await page.locator('#ceiling').fill('46366.19');
  await expect(auditor('Abate teto')).toHaveText('0,00');
  await expect(auditor('Contribuição previdenciária')).toHaveText('6.167,71');
  await expect(auditor('Imposto de renda (IRPF)')).toHaveText('9.510,30');
  await page.locator('#ceiling').fill('41845.48');
  await page.locator('#all-times').check();
  await page.locator('#prevcom').check();
  const row = page.locator('#career-evolution-values tr').nth(5);
  await expect(row.locator('td[data-regime="oldRegime"][data-career="0"]')).toHaveText('32.061,46');
  await expect(row.locator('td[data-regime="prevcom"][data-career="0"]')).toHaveText('33.392,09');
});

test('atualiza o cenário e restaura os valores iniciais', async ({ page }) => {
  const values = page.locator('.card-value strong');
  const initialValues = await values.allTextContents();
  await page.locator('#time').selectOption('1');
  await expect(values.first()).not.toHaveText(initialValues[0]);
  await page.locator('#reset').click();
  await expect(values).toHaveText(initialValues);
  await expect(page.locator('#breakdown-body tr').filter({ hasText: 'Total líquido' }).locator('td')).toHaveText([
    '23.837,51',
    '21.164,33',
    '16.879,90'
  ]);
});

test('exibe a memória de cálculo na ordem solicitada sem alterar os totais', async ({ page }) => {
  const rows = page.locator('#breakdown-body tr');
  const labels = await rows.locator('th').allTextContents();

  expect(labels.indexOf('Base de remuneração')).toBeLessThan(labels.indexOf('Rendimentos indenizatórios'));
  expect(labels.indexOf('Rendimentos indenizatórios')).toBeLessThan(labels.indexOf('Descontos'));
  expect(labels.indexOf('Descontos')).toBeLessThan(labels.indexOf('Total Bruto'));
  expect(labels.indexOf('Total Bruto')).toBeLessThan(labels.indexOf('Total líquido'));
  expect(labels.at(-1)).toBe('Total líquido');

  const amountsFor = async label => rows
    .filter({ has: page.locator('th', { hasText: new RegExp(`^${label}$`) }) })
    .locator('td')
    .allTextContents();
  const asNumbers = values => values.map(value => Number(value.replaceAll('.', '').replace(',', '.')));

  const base = asNumbers(await amountsFor('Base de remuneração'));
  const benefits = asNumbers(await amountsFor('Rendimentos indenizatórios'));
  const gross = asNumbers(await amountsFor('Total Bruto'));
  expect(gross.map(value => Math.round(value * 100))).toEqual(
    base.map((value, index) => Math.round((value + benefits[index]) * 100))
  );

  await page.locator('#time').selectOption('1');
  await page.locator('#oldRegime').uncheck();
  await page.locator('#prevcom').check();
  const updatedLabels = await rows.locator('th').allTextContents();
  expect(updatedLabels.indexOf('Rendimentos indenizatórios')).toBeLessThan(updatedLabels.indexOf('Descontos'));
  expect(updatedLabels.indexOf('Descontos')).toBeLessThan(updatedLabels.indexOf('Total Bruto'));
  expect(updatedLabels.at(-1)).toBe('Total líquido');
});

test('desmarcar um regime seleciona automaticamente o outro', async ({ page }) => {
  const prevcom = page.locator('#prevcom');
  const oldRegime = page.locator('#oldRegime');

  await expect(oldRegime).toBeChecked();
  await expect(prevcom).not.toBeChecked();

  await oldRegime.uncheck();
  await expect(oldRegime).not.toBeChecked();
  await expect(prevcom).toBeChecked();

  await prevcom.uncheck();
  await expect(prevcom).not.toBeChecked();
  await expect(oldRegime).toBeChecked();

  await page.locator('#reset').click();
  await expect(oldRegime).toBeChecked();
  await expect(prevcom).not.toBeChecked();
});

test('a inflação não altera verbas indenizatórias e mantém seus controles independentes', async ({ page }) => {
  const cellsFor = label => page.locator('#breakdown-body tr')
    .filter({ has: page.locator('th', { hasText: new RegExp(`^${label}$`) }) })
    .locator('td');
  const benefits = [
    'Auxílio-saúde',
    'Auxílio-alimentação',
    'Verba indenizatória de campo',
    'Auxílio por local de exercício'
  ];

  await page.locator('#location').selectOption('1');
  await page.locator('#field').check();
  await page.locator('#health50').check();

  const benefitsBefore = await Promise.all(benefits.map(label => cellsFor(label).allTextContents()));
  await expect(cellsFor('Auxílio-alimentação')).toHaveText(['2.470,60', '2.470,60', '2.470,60']);
  const baseBefore = await cellsFor('Vencimento básico').allTextContents();
  const incentiveBefore = await cellsFor('Gratificação de incentivo').allTextContents();

  await page.locator('#inflation').check();

  for (const [index, label] of benefits.entries()) {
    await expect(cellsFor(label)).toHaveText(benefitsBefore[index]);
  }
  await page.locator('#oldRegime').uncheck();
  await expect(cellsFor('Auxílio-alimentação')).toHaveText(['2.470,60', '2.470,60', '2.470,60']);
  await expect(cellsFor('Vencimento básico')).not.toHaveText(baseBefore);
  await expect(cellsFor('Gratificação de incentivo')).not.toHaveText(incentiveBefore);

  const healthBeforeControl = await cellsFor('Auxílio-saúde').allTextContents();
  await page.locator('#health50').uncheck();
  await expect(cellsFor('Auxílio-saúde')).not.toHaveText(healthBeforeControl);

  const fieldBeforeControl = await cellsFor('Verba indenizatória de campo').allTextContents();
  await page.locator('#field').uncheck();
  await expect(cellsFor('Verba indenizatória de campo')).not.toHaveText(fieldBeforeControl);

  const locationBeforeControl = await cellsFor('Auxílio por local de exercício').allTextContents();
  await page.locator('#location').selectOption('0');
  await expect(cellsFor('Auxílio por local de exercício')).not.toHaveText(locationBeforeControl);
});

test('ativa e desativa todos os anos com o novo controle, preservando a faixa anterior', async ({ page }) => {
  const allTimes = page.getByRole('checkbox', { name: 'Todos Mostrar todos os anos' });
  const time = page.locator('#time');
  await expect(allTimes).not.toBeChecked();
  await expect(allTimes.locator('..')).toHaveClass('switch');
  await time.selectOption('3');
  await page.locator('#inflation').check();
  const individualValues = await page.locator('.card-value strong').allTextContents();
  await allTimes.focus();
  await page.keyboard.press('Space');
  await expect(time).toHaveValue('all');
  await expect(page.locator('#career-graph')).toBeVisible();
  await expect(page.locator('#career-evolution-values')).toBeVisible();
  await expect(page.locator('#result-cards')).toBeHidden();
  await page.locator('#prevcom').check();
  await page.locator('#career-values-toggle').click();
  await allTimes.uncheck();
  await expect(time).toHaveValue('3');
  await expect(page.locator('#oldRegime')).toBeChecked();
  await expect(page.locator('#prevcom')).not.toBeChecked();
  await expect(page.locator('#inflation')).toBeChecked();
  await expect(page.locator('#breakdown-content')).toBeVisible();
  await expect(page.locator('#result-cards')).toBeVisible();
  await expect(page.locator('.card-value strong')).toHaveText(individualValues);

  await time.selectOption({ label: 'Todos' });
  await expect(allTimes).toBeChecked();
  await expect(page.locator('#career-evolution-values')).toBeVisible();
  await page.locator('#career-values-toggle').click();
  await expect(page.locator('#career-evolution-values')).toBeHidden();
  await page.locator('#field').check();
  await expect(page.locator('#career-evolution-values')).toBeHidden();
  await time.selectOption('1');
  await expect(allTimes).not.toBeChecked();
  await allTimes.check();
  await expect(page.locator('#career-evolution-values')).toBeVisible();
  await page.locator('#reset').click();
  await expect(allTimes).not.toBeChecked();
  await expect(time).toHaveValue('0');
  await expect(page.locator('#breakdown-content')).toBeVisible();
  await allTimes.check();
  await allTimes.uncheck();
  await expect(time).toHaveValue('0');
});

test('compara as três carreiras em todas as faixas com escala proporcional', async ({ page }) => {
  const expected = [];
  for (let time = 0; time < 8; time++) {
    await page.locator('#time').selectOption(String(time));
    expected.push(await page.locator('#breakdown-body tr').filter({ hasText: 'Total líquido' }).locator('td').allTextContents());
  }
  await page.locator('#time').selectOption({ label: 'Todos' });
  await expect(page.locator('#breakdown-content')).toBeHidden();
  await expect(page.locator('#result-cards')).toBeHidden();
  await expect(page.locator('#career-graph')).toBeVisible();
  await expect(page.locator('#career-chart polyline[data-career]')).toHaveCount(3);
  await expect(page.locator('#career-chart circle[data-career]')).toHaveCount(24);
  await expect(page.locator('#career-graph')).toContainText('Tempo na carreira');
  await expect(page.locator('#career-graph')).toContainText('Remuneração líquida');
  await expect(page.locator('#career-graph')).toContainText('12 anos ou mais');
  await expect(page.locator('#career-evolution-values')).toBeVisible();
  for (let time = 0; time < 8; time++) {
    await expect(page.locator('#career-evolution-values tr').nth(time).locator('td')).toHaveText(expected[time]);
  }
  const points = page.locator('#career-chart circle[data-career="0"]');
  await points.first().focus();
  await expect(page.locator('#career-point-detail')).toContainText('Auditor de Controle Externo, 0 anos (início): R$');
  const xs = await points.evaluateAll(nodes => nodes.slice(0, 3).map(node => Number(node.getAttribute('cx'))));
  expect(xs[1] - xs[0]).toBeCloseTo(2 * (xs[2] - xs[1]), 5);
});

test('projeta no eixo o valor do ponto consultado e limpa a projeção ao recalcular', async ({ page }) => {
  await page.locator('#all-times').check();
  await page.locator('#prevcom').check();
  const projection = page.locator('#career-chart-projection');
  const line = projection.locator('line');
  const label = projection.locator('text');
  await expect(projection).toBeHidden();

  const checkPoint = async (regime, career, time, action) => {
    const point = page.locator(`#career-chart circle[data-regime="${regime}"][data-career="${career}"][data-time="${time}"]`);
    const cell = page.locator('#career-evolution-values tr').nth(time).locator(`td[data-regime="${regime}"][data-career="${career}"]`);
    await point[action]();
    await expect(projection).toBeVisible();
    await expect(label).toHaveText(await cell.textContent());
    await expect(line).toHaveAttribute('x1', '110');
    await expect(line).toHaveAttribute('x2', await point.getAttribute('cx'));
    await expect(line).toHaveAttribute('y1', await point.getAttribute('cy'));
    await expect(line).toHaveAttribute('y2', await point.getAttribute('cy'));
  };
  await checkPoint('oldRegime', 0, 5, 'focus');
  await checkPoint('prevcom', 1, 3, 'hover');
  await checkPoint('prevcom', 2, 7, 'click');
  await page.locator('#inflation').check();
  await expect(projection).toBeHidden();
  await checkPoint('prevcom', 2, 7, 'focus');
});

test('exibe resumo consolidado da memória no tooltip do ponto consultado', async ({ page }) => {
  await page.locator('#time').selectOption('5');
  const memoryRow = label => page.locator('#breakdown-body tr')
    .filter({ has: page.getByRole('rowheader', { name: label, exact: true }) }).locator('td').first();
  const expected = [
    await memoryRow('Base de remuneração').textContent(),
    await memoryRow('Rendimentos indenizatórios').textContent(),
    await memoryRow('Descontos').textContent(),
    await memoryRow('Total Bruto').textContent(),
    await memoryRow('Total líquido').textContent()
  ];
  await page.locator('#all-times').check();
  await page.locator('#prevcom').check();
  const point = page.locator('#career-chart circle[data-regime="oldRegime"][data-career="0"][data-time="5"]');
  await point.hover();
  const tooltip = page.locator('#career-tooltip');
  await expect(tooltip).toBeVisible();
  await expect(tooltip).toContainText('Auditor de Controle Externo');
  await expect(tooltip).toContainText('Regime antigo RPPS');
  await expect(tooltip).toContainText('9 anos');
  await expect(tooltip).toContainText('Base da remuneração');
  await expect(tooltip).toContainText('Rendimentos indenizatórios');
  await expect(tooltip).toContainText('Descontos');
  await expect(tooltip).toContainText('Bruto');
  await expect(tooltip).toContainText('Líquido');
  await expect(tooltip.locator('[data-tooltip-field]')).toHaveText(expected);

  await page.locator('#career-graph-title').hover();
  await expect(tooltip).toBeHidden();

  await point.focus();
  const before = await tooltip.locator('[data-tooltip-field]').allTextContents();
  await page.locator('#inflation').check();
  await expect(tooltip).toBeVisible();
  const after = await tooltip.locator('[data-tooltip-field]').allTextContents();
  expect(after).not.toEqual(before);

  await point.focus();
  await page.keyboard.press('Escape');
  await expect(tooltip).toBeHidden();
});

test('limita a escala vertical a dois mil abaixo do menor e acima do maior líquido ativo', async ({ page }) => {
  await page.locator('#time').selectOption({ label: 'Todos' });
  const ticks = page.locator('#career-chart line.career-chart-grid + text');
  const points = page.locator('#career-chart circle[data-career]');
  const number = text => Number(text.replaceAll('.', '').replace(',', '.'));
  const numberFromText = text => number(text);
  const netLimits = async () => {
    const values = await page.locator('#career-evolution-values td').allTextContents();
    const nets = values.map(numberFromText);
    return { minimum: Math.min(...nets), maximum: Math.max(...nets) };
  };
  const expectedLowerText = async () => new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format((await netLimits()).minimum - 2000);
  const expectedUpperText = async () => new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format((await netLimits()).maximum + 2000);
  const expectPointsWithinAxis = async () => {
    const positions = await points.evaluateAll(nodes => nodes.map(node => Number(node.getAttribute('cy'))));
    expect(positions.every(position => position >= 25 && position <= 270)).toBe(true);
  };
  await expect(ticks.first()).toHaveText(await expectedLowerText());
  await expect(ticks.last()).toHaveText(await expectedUpperText());
  await page.locator('#inflation').check();
  await expect(ticks.first()).toHaveText(await expectedLowerText());
  await expect(ticks.last()).toHaveText(await expectedUpperText());

  await page.locator('#prevcom').check();
  await page.locator('#oldRegime').uncheck();
  await page.locator('.advanced summary').click();
  await page.locator('#ceiling').fill('7000');
  await expect(ticks.first()).toHaveText(await expectedLowerText());
  await expect(ticks.last()).toHaveText(await expectedUpperText());
  await expectPointsWithinAxis();

  await page.locator('#ceiling').fill('41845.48');
  await page.locator('#field').check();
  await page.locator('#fieldAmount').fill('20000');
  await expect(ticks.first()).toHaveText(await expectedLowerText());
  await expect(ticks.last()).toHaveText(await expectedUpperText());
  await expectPointsWithinAxis();
  await page.locator('#fieldAmount').fill('100000');
  await expect(ticks.first()).toHaveText(await expectedLowerText());
  await expect(ticks.last()).toHaveText(await expectedUpperText());
  await expectPointsWithinAxis();

  await page.locator('#fieldAmount').fill('2415.03');
  await expect(ticks.last()).toHaveText(await expectedUpperText());
});

test('atualiza o gráfico, retorna à memória e restaura os parâmetros', async ({ page }) => {
  await page.locator('#time').selectOption({ label: 'Todos' });
  const values = page.locator('#career-evolution-values tr').first().locator('td');
  const initial = await values.allTextContents();
  await page.locator('#career-chart circle[data-career="0"]').first().focus();
  await expect(page.locator('#career-point-detail')).toContainText('Auditor de Controle Externo');
  await page.locator('#inflation').check();
  await expect(page.locator('#career-point-detail')).toHaveText('Selecione um ponto ou consulte os valores abaixo.');
  await page.locator('#prevcom').check();
  await page.locator('#oldRegime').uncheck();
  await page.locator('#field').check();
  await page.locator('.advanced summary').click();
  await page.locator('#ceiling').fill('40000');
  await expect(values).not.toHaveText(initial);
  const updated = await values.allTextContents();
  await page.locator('#time').selectOption('0');
  await expect(page.locator('#career-graph')).toBeHidden();
  await expect(page.locator('#result-cards')).toBeVisible();
  await expect(page.locator('#breakdown-content')).toBeVisible();
  await expect(page.locator('#breakdown-body tr').filter({ hasText: 'Total líquido' }).locator('td')).toHaveText(updated);
  await expect(page.locator('#inflation')).toBeChecked();
  await expect(page.locator('#field')).toBeChecked();
  await expect(page.locator('#ceiling')).toHaveValue('40000');
  await page.locator('#time').selectOption({ label: 'Todos' });
  await page.locator('#reset').click();
  await expect(page.locator('#time')).toHaveValue('0');
  await expect(page.locator('#inflation')).not.toBeChecked();
  await expect(page.locator('#result-cards')).toBeVisible();
  await expect(page.locator('#breakdown-content')).toBeVisible();
  await expect(page.locator('#career-graph')).toBeHidden();
});

test('compara os 48 pontos com as memórias individuais dos dois regimes', async ({ page }) => {
  const expected = {};
  const careers = ['Auditor de Controle Externo', 'Analista de Controle Externo', 'Analista de Gestão'];
  const times = ['0 anos (início)', '3 anos', '4,5 anos', '6 anos', '7,5 anos', '9 anos', '10,5 anos', '12 anos ou mais'];
  const regimes = { oldRegime: 'Regime antigo RPPS', prevcom: 'Adesão à PREVCOM-PE' };
  const totals = page.locator('#breakdown-body tr').filter({ hasText: 'Total líquido' }).locator('td');
  for (const regime of ['oldRegime', 'prevcom']) {
    await page.locator(`#${regime}`).check();
    expected[regime] = [];
    for (let time = 0; time < 8; time++) {
      await page.locator('#time').selectOption(String(time));
      expected[regime].push(await totals.allTextContents());
    }
  }
  await page.evaluate(() => {
    window.regimeCalls = [];
    const calculate = SalaryCalculator.calculate;
    SalaryCalculator.calculate = options => {
      window.regimeCalls.push({ ...options });
      return calculate(options);
    };
  });
  await page.locator('#time').selectOption({ label: 'Todos' });
  await page.locator('#oldRegime').check();
  await expect(page.locator('#career-chart polyline[data-career]')).toHaveCount(6);
  await expect(page.locator('#career-chart circle[data-career]')).toHaveCount(48);
  await expect(page.locator('#career-graph')).toContainText('abate-teto');
  for (const regime of ['oldRegime', 'prevcom']) {
    for (let time = 0; time < 8; time++) {
      for (let career = 0; career < 3; career++) {
        const point = page.locator(`#career-chart circle[data-regime="${regime}"][data-career="${career}"][data-time="${time}"]`);
        const cell = page.locator(`#career-evolution-values tr`).nth(time).locator(`td[data-regime="${regime}"][data-career="${career}"]`);
        const description = await point.getAttribute('aria-label');
        expect(description).toContain(careers[career]);
        expect(description).toContain(times[time]);
        expect(description).toContain(regimes[regime]);
        expect(description).toContain(expected[regime][time][career]);
        await expect(cell).toHaveText(expected[regime][time][career]);
      }
    }
  }
  const allCalls = await page.evaluate(() => window.regimeCalls);
  expect(allCalls).toHaveLength(24);
  const calls = allCalls.slice(-16);
  expect(calls).toHaveLength(16);
  expect(calls.every(call => Number.isInteger(call.time) && call.time >= 0 && call.time < 8 && call.oldRegime !== call.prevcom)).toBe(true);
  expect(new Set(calls.map(call => `${call.time}:${call.oldRegime}`)).size).toBe(16);
});

test('preserva o último regime individual nas transições e impede seleção vazia', async ({ page }) => {
  const oldRegime = page.locator('#oldRegime');
  const prevcom = page.locator('#prevcom');
  await page.locator('#time').selectOption({ label: 'Todos' });
  await oldRegime.click();
  await expect(oldRegime).toBeChecked();
  await expect(page.locator('#career-regime-message')).toContainText('pelo menos um regime');
  await prevcom.check();
  await expect(page.locator('#career-chart circle[data-career]')).toHaveCount(48);
  await oldRegime.uncheck();
  await expect(page.locator('#career-chart circle[data-career]')).toHaveCount(24);
  await oldRegime.check();
  await page.locator('#time').selectOption('1');
  await expect(prevcom).toBeChecked();
  await expect(oldRegime).not.toBeChecked();
  await page.locator('#time').selectOption({ label: 'Todos' });
  await oldRegime.check();
  await prevcom.uncheck();
  await prevcom.check();
  await page.locator('#time').selectOption('0');
  await expect(oldRegime).toBeChecked();
  await expect(prevcom).not.toBeChecked();
  await expect(page.locator('#result-cards')).toBeVisible();
});

test('recalcula os dois regimes e usa escala comum para todos os valores', async ({ page }) => {
  await page.locator('#time').selectOption({ label: 'Todos' });
  await page.locator('#prevcom').check();
  const ticks = page.locator('#career-chart line.career-chart-grid + text');
  const netLimits = async () => {
    const values = await page.locator('#career-evolution-values td').allTextContents();
    const nets = values.map(value => Number(value.replaceAll('.', '').replace(',', '.')));
    return { minimum: Math.min(...nets), maximum: Math.max(...nets) };
  };
  const expectedLowerText = async () => new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format((await netLimits()).minimum - 2000);
  const expectedUpperText = async () => new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format((await netLimits()).maximum + 2000);
  await expect(ticks.first()).toHaveText(await expectedLowerText());
  await expect(ticks.last()).toHaveText(await expectedUpperText());
  const cells = page.locator('#career-evolution-values td');
  const initial = await cells.allTextContents();
  await page.locator('#inflation').check();
  await page.locator('#field').check();
  await page.locator('.advanced summary').click();
  await page.locator('#ceiling').fill('40000');
  const updated = await cells.allTextContents();
  expect(updated).toHaveLength(48);
  expect(updated).not.toEqual(initial);
  await expect(page.locator('#oldRegime')).toBeChecked();
  await expect(page.locator('#prevcom')).toBeChecked();
  for (const [regimeIndex, regime] of ['oldRegime', 'prevcom'].entries()) {
    await page.locator('#time').selectOption('0');
    await page.locator(`#${regime}`).check();
    for (let time = 0; time < 8; time++) {
      await page.locator('#time').selectOption(String(time));
      const expected = updated.slice(time * 6 + regimeIndex * 3, time * 6 + regimeIndex * 3 + 3);
      await expect(page.locator('#breakdown-body tr').filter({ hasText: 'Total líquido' }).locator('td')).toHaveText(expected);
    }
  }
  await page.locator('#time').selectOption({ label: 'Todos' });
  await page.locator('#oldRegime').check();
  await page.locator('#ceiling').fill('7000');
  await expect(ticks.first()).toHaveText(await expectedLowerText());
  await page.locator('#ceiling').fill('40000');
  await page.locator('#fieldAmount').fill('100000');
  await expect(ticks.last()).toHaveText(await expectedUpperText());
  const positions = await page.locator('#career-chart circle[data-career]').evaluateAll(nodes => nodes.map(node => Number(node.getAttribute('cy'))));
  expect(positions.every(position => position >= 25 && position <= 270)).toBe(true);
  await page.locator('#reset').click();
  await expect(page.locator('#time')).toHaveValue('0');
  await expect(page.locator('#oldRegime')).toBeChecked();
  await expect(page.locator('#prevcom')).not.toBeChecked();
});

for (const net of [0, -250, 300]) {
  test(`apresenta séries coincidentes com líquido ${net}`, async ({ page }) => {
    await page.evaluate(value => {
      const original = SalaryCalculator.calculate;
      SalaryCalculator.calculate = options => original(options).map(result => ({ ...result, net: value }));
    }, net);
    await page.locator('#time').selectOption({ label: 'Todos' });
    await page.locator('#prevcom').check();
    const points = page.locator('#career-chart circle[data-career]');
    await expect(points).toHaveCount(48);
    const coordinates = await points.evaluateAll(nodes => nodes.map(node => [Number(node.getAttribute('cx')), Number(node.getAttribute('cy'))]));
    expect(coordinates.every(pair => pair.every(Number.isFinite))).toBe(true);
    const formatted = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(net);
    await expect(page.locator('#career-evolution-values tr').first().locator('td')).toHaveText(Array(6).fill(formatted));
    await points.last().focus();
    await expect(page.locator('#career-chart-projection text')).toHaveText(formatted);
  });
}

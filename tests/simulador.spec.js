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

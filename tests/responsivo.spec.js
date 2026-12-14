const { test, expect } = require('@playwright/test');
const { openTestPage } = require('./helpers/page.js');

test('mantém simulação e memória acessíveis em viewport de celular', async ({ page }) => {
  test.skip(page.viewportSize()?.width !== 375, 'Executado apenas no projeto móvel.');
  await openTestPage(page);
  await expect(page.locator('.result-card')).toHaveCount(3);
  await expect(page.locator('#memoria')).toBeVisible();
  const firstValue = await page.locator('.card-value strong').first().textContent();
  await page.locator('#time').selectOption('1');
  await expect(page.locator('.card-value strong').first()).not.toHaveText(firstValue);

  await page.locator('#tab-staff').click();
  const tableScroll = page.locator('#panel-staff .table-scroll').first();
  const canScroll = await tableScroll.evaluate(element => {
    const canScrollHorizontally = element.scrollWidth > element.clientWidth;
    element.scrollLeft = element.scrollWidth;
    return canScrollHorizontally && element.scrollLeft > 0;
  });
  expect(canScroll).toBe(true);
});

test('exibe o controle de todos os anos abaixo do seletor e permite toque no celular', async ({ page }) => {
  test.skip(page.viewportSize()?.width !== 375, 'Executado apenas no projeto móvel.');
  await openTestPage(page);
  const time = page.locator('#time');
  const allTimes = page.getByRole('checkbox', { name: 'Todos Mostrar todos os anos' });
  await expect(allTimes).toBeVisible();
  const timeBox = await time.boundingBox();
  const allTimesBox = await allTimes.boundingBox();
  expect(allTimesBox.y).toBeGreaterThanOrEqual(timeBox.y + timeBox.height);
  await time.selectOption('2');
  await allTimes.tap();
  await expect(allTimes).toBeChecked();
  await expect(page.locator('#career-graph')).toBeVisible();
  await expect(page.locator('#career-evolution-values')).toBeVisible();
  await allTimes.tap();
  await expect(time).toHaveValue('2');
  await expect(page.locator('#breakdown-content')).toBeVisible();
});

test('permite consultar e atualizar a evolução no celular', async ({ page }) => {
  test.skip(page.viewportSize()?.width !== 375, 'Executado apenas no projeto móvel.');
  await openTestPage(page);
  await page.locator('#time').selectOption({ label: 'Todos' });
  await expect(page.locator('#career-graph')).toBeVisible();
  await expect(page.locator('#result-cards')).toBeHidden();
  await page.locator('#career-chart circle[data-career="0"]').first().tap();
  await expect(page.locator('#career-point-detail')).toContainText('Auditor de Controle Externo, 0 anos (início): R$');
  await expect(page.locator('#career-chart-projection')).toBeVisible();
  await expect(page.locator('#career-chart-projection text')).toHaveText(
    await page.locator('#career-evolution-values tr').first().locator('td').first().textContent()
  );
  await expect(page.locator('#career-tooltip')).toBeVisible();
  await expect(page.locator('#career-tooltip')).toContainText('Base da remuneração');
  await expect(page.locator('#career-tooltip')).toContainText('Rendimentos indenizatórios');
  await expect(page.locator('#career-tooltip')).toContainText('Descontos');
  await expect(page.locator('#career-tooltip')).toContainText('Bruto');
  await expect(page.locator('#career-tooltip')).toContainText('Líquido');
  const toggle = page.locator('#career-values-toggle');
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#career-evolution-values')).toBeHidden();
  await page.keyboard.press('Enter');
  await expect(page.locator('#career-evolution-values')).toBeVisible();
  await expect(page.locator('#career-evolution-values td')).toHaveCount(24);
  await expect(page.locator('#career-graph')).toContainText('Auditor de Controle Externo');
  await expect(page.locator('#career-graph')).toContainText('Analista de Controle Externo');
  await expect(page.locator('#career-graph')).toContainText('Analista de Gestão');
  const first = page.locator('#career-evolution-values td').first();
  const initial = await first.textContent();
  await page.locator('#inflation').check();
  await expect(first).not.toHaveText(initial);
  await toggle.tap();
  await expect(page.locator('#career-evolution-values')).toBeHidden();
  await toggle.tap();
  await expect(page.locator('#career-evolution-values')).toBeVisible();
  await page.locator('#time').selectOption('1');
  await expect(page.locator('#career-graph')).toBeHidden();
  await expect(page.locator('#result-cards')).toBeVisible();
  await expect(page.locator('#breakdown-content')).toBeVisible();
});

test('consulta os dois regimes no celular mesmo com pontos coincidentes', async ({ page }) => {
  test.skip(page.viewportSize()?.width !== 375, 'Executado apenas no projeto móvel.');
  await openTestPage(page);
  await page.evaluate(() => {
    const original = SalaryCalculator.calculate;
    SalaryCalculator.calculate = options => original(options).map(result => ({ ...result, net: 0 }));
  });
  await page.locator('#time').selectOption({ label: 'Todos' });
  await page.locator('#prevcom').check();
  const points = page.locator('#career-chart circle[data-career]');
  await expect(points).toHaveCount(48);
  await points.last().focus();
  await expect(page.locator('#career-point-detail')).toContainText('PREVCOM');
  const toggle = page.locator('#career-values-toggle');
  await expect(page.locator('#career-evolution-values')).toBeVisible();
  await expect(page.locator('#career-evolution-values td')).toHaveCount(48);
  await expect(page.locator('#career-evolution-values td')).toHaveText(Array(48).fill('0,00'));
  await expect(page.locator('#career-values-head th')).toHaveCount(7);
  await expect(page.locator('#career-values-head')).toContainText('Regime antigo RPPS');
  await expect(page.locator('#career-values-head')).toContainText('Adesão à PREVCOM-PE');
  await expect(page.locator('#career-values-head')).toContainText('Analista de Gestão');
  await expect(page.locator('#career-graph')).toContainText('abate-teto');
  await toggle.tap();
  await expect(page.locator('#career-evolution-values')).toBeHidden();
  await toggle.tap();
  await expect(page.locator('#career-evolution-values')).toBeVisible();
  await page.locator('#time').selectOption('1');
  await expect(page.locator('#oldRegime')).toBeChecked();
  await expect(page.locator('#prevcom')).not.toBeChecked();
  await expect(page.locator('#breakdown-content')).toBeVisible();
  await expect(page.locator('#result-cards')).toBeVisible();
});

test('atualiza a tabela dos dois regimes e restaura os padrões no celular', async ({ page }) => {
  test.skip(page.viewportSize()?.width !== 375, 'Executado apenas no projeto móvel.');
  await openTestPage(page);
  await page.locator('#time').selectOption({ label: 'Todos' });
  await page.locator('#prevcom').check();
  await expect(page.locator('#career-evolution-values')).toBeVisible();
  const cells = page.locator('#career-evolution-values td');
  const initial = await cells.allTextContents();
  await page.locator('#career-chart circle[data-career]').first().focus();
  await expect(page.locator('#career-point-detail')).toContainText('Regime antigo RPPS');
  await page.locator('#inflation').check();
  await expect(page.locator('#career-point-detail')).toHaveText('Selecione um ponto ou consulte os valores abaixo.');
  await expect(cells.nth(0)).not.toHaveText(initial[0]);
  await expect(cells.nth(3)).not.toHaveText(initial[3]);
  await expect(page.locator('#prevcom')).toBeChecked();
  await expect(page.locator('#oldRegime')).toBeChecked();
  await page.locator('#reset').tap();
  await expect(page.locator('#time')).toHaveValue('0');
  await expect(page.locator('#oldRegime')).toBeChecked();
  await expect(page.locator('#prevcom')).not.toBeChecked();
  await expect(page.locator('#breakdown-content')).toBeVisible();
});

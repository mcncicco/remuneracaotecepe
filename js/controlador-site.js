const calculator = SalaryCalculator;
const form = document.querySelector('#settings-form');
const formatMoney = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const formatNumber = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const selectFields = ['time', 'qualification', 'location', 'position'];
const booleanFields = ['prevcom', 'oldRegime', 'field', 'health50', 'inflation'];
const numberFields = ['ceiling', 'rgps', 'taxDeduction', 'fieldAmount'];
const careerRegimes = [
  { id: 'oldRegime', name: 'Regime antigo RPPS' },
  { id: 'prevcom', name: 'Adesão à PREVCOM-PE' }
];
let previousTime = String(calculator.defaults.time);
let lastIndividualTime = previousTime;
let lastSingleRegime = calculator.defaults.oldRegime ? 'oldRegime' : 'prevcom';
let activeCareerPoint = null;

function fillSelect(id, items, label) {
  const select = document.getElementById(id);
  items.forEach((item, index) => {
    const option = document.createElement('option');
    option.value = index;
    option.textContent = label(item);
    select.append(option);
  });
}

fillSelect('time', calculator.times, item => item);
document.getElementById('time').add(new Option('Todos', 'all'));
fillSelect('qualification', calculator.qualifications, item => item[1] ? `${item[0]} (${new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 2 }).format(item[1])})` : item[0]);
fillSelect('location', calculator.locations, item => item[0]);
fillSelect('position', calculator.functions, item => item[0]);

function resetForm() {
  selectFields.forEach(key => { document.getElementById(key).value = calculator.defaults[key]; });
  booleanFields.forEach(key => { document.getElementById(key).checked = calculator.defaults[key]; });
  numberFields.forEach(key => { document.getElementById(key).value = calculator.defaults[key]; });
  previousTime = String(calculator.defaults.time);
  lastIndividualTime = previousTime;
  document.getElementById('all-times').checked = false;
  lastSingleRegime = calculator.defaults.oldRegime ? 'oldRegime' : 'prevcom';
  document.getElementById('career-regime-message').textContent = '';
  hideCareerTooltip(true);
  render();
}

function readOptions() {
  const options = {};
  selectFields.forEach(key => {
    const value = document.getElementById(key).value;
    options[key] = key === 'time' && value === 'all' ? value : Number(value);
  });
  booleanFields.forEach(key => { options[key] = document.getElementById(key).checked; });
  numberFields.forEach(key => {
    const input = document.getElementById(key);
    options[key] = input.value !== '' && input.validity.valid ? Number(input.value) : calculator.defaults[key];
  });
  return options;
}

function render() {
  const options = readOptions();
  const allTimes = options.time === 'all';
  if (!allTimes) {
    hideCareerTooltip(true);
  }
  document.querySelector('#result-cards').hidden = allTimes;
  document.querySelector('#breakdown-content').hidden = allTimes;
  document.querySelector('#career-graph').hidden = !allTimes;
  document.querySelector('#memoria').setAttribute('aria-labelledby', allTimes ? 'career-graph-title' : 'breakdown-title');
  if (allTimes) {
    renderCareerGraph(options);
    return;
  }
  const results = calculator.calculate(options);
  document.querySelector('#result-cards').innerHTML = results.map((result, index) => `
    <article class="result-card card-${index}">
      <div class="card-top"><span class="card-number">0${index + 1}</span><span class="grade">${result.grade}</span></div>
      <h3>${result.name}</h3>
      <div class="card-value"><span>LÍQUIDO ESTIMADO</span><strong>${formatMoney.format(result.net)}</strong></div>
      <div class="card-bottom"><span>Base de remuneração</span><strong>${formatMoney.format(result.gross)}</strong></div>
    </article>`).join('');

  const rows = [
    ['section', 'Base de remuneração', 'gross'],
    ['row', 'Vencimento básico', 'basePay'],
    ['row', 'Gratificação de incentivo', 'incentive'],
    ['row', 'Adicional de qualificação', 'qualification'],
    ['row', 'Função gratificada', 'position'],
    ['section', 'Rendimentos indenizatórios', 'benefits'],
    ['row', 'Auxílio-saúde', 'health'],
    ['row', 'Auxílio-alimentação', 'food'],
    ['row', 'Verba indenizatória de campo', 'field'],
    ['row', 'Auxílio por local de exercício', 'location'],
    ['section', 'Descontos', 'deductions'],
    ['row', 'Abate teto', 'ceilingReduction'],
    ['row', 'Contribuição previdenciária', 'pension'],
    ['row', 'PREVCOM-PE', 'prevcom'],
    ['row', 'Imposto de renda (IRPF)', 'tax'],
    ['total', 'Total Bruto', result => (Math.round(result.gross * 100) + Math.round(result.benefits * 100)) / 100],
    ['total', 'Total líquido', 'net']
  ];
  document.querySelector('#breakdown-body').innerHTML = rows.map(([type, label, value]) => `<tr class="${type}"><th scope="row">${label}</th>${results.map(result => `<td>${formatNumber.format(typeof value === 'function' ? value(result) : result[value])}</td>`).join('')}</tr>`).join('');
}

function hideCareerTooltip(clearActive = true) {
  const tooltip = document.querySelector('#career-tooltip');
  if (tooltip) tooltip.hidden = true;
  if (clearActive) activeCareerPoint = null;
}

function showCareerTooltip(point, mode) {
  const tooltip = document.querySelector('#career-tooltip');
  if (!tooltip || !point) return;
  const identity = {
    regime: point.dataset.regime,
    career: point.dataset.career,
    time: point.dataset.time,
    mode
  };
  activeCareerPoint = identity;
  document.querySelector('#career-tooltip-career').textContent = point.dataset.careerName;
  document.querySelector('#career-tooltip-context').textContent =
    `${point.dataset.regimeName} • ${point.dataset.timeLabel}`;
  tooltip.querySelector('[data-tooltip-field="gross"]').textContent = point.dataset.gross;
  tooltip.querySelector('[data-tooltip-field="benefits"]').textContent = point.dataset.benefits;
  tooltip.querySelector('[data-tooltip-field="deductions"]').textContent = point.dataset.deductions;
  tooltip.querySelector('[data-tooltip-field="grossTotal"]').textContent = point.dataset.grossTotal;
  tooltip.querySelector('[data-tooltip-field="net"]').textContent = point.dataset.net;
  tooltip.hidden = false;

  const bodyRect = document.querySelector('.career-graph-body').getBoundingClientRect();
  const pointRect = point.getBoundingClientRect();
  const tooltipRect = tooltip.getBoundingClientRect();
  const bodyWidth = document.querySelector('.career-graph-body').clientWidth;
  const bodyHeight = document.querySelector('.career-graph-body').clientHeight;
  let left = pointRect.left - bodyRect.left + (pointRect.width / 2) - (tooltipRect.width / 2);
  left = Math.max(8, Math.min(left, bodyWidth - tooltipRect.width - 8));
  let top = pointRect.top - bodyRect.top - tooltipRect.height - 12;
  if (top < 8) top = pointRect.bottom - bodyRect.top + 12;
  top = Math.max(8, Math.min(top, bodyHeight - tooltipRect.height - 8));
  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${top}px`;
}

function renderCareerGraph(options) {
  const years = calculator.times.map(label => Number.parseFloat(label.replace(',', '.')));
  if (years.some(year => !Number.isFinite(year)) || years[years.length - 1] <= years[0]) {
    throw new Error('Os tempos de carreira não permitem construir o gráfico.');
  }
  const scenarios = careerRegimes.filter(regime => options[regime.id]).map(regime => ({
    ...regime,
    results: calculator.times.map((_, time) => calculator.calculate({
      ...options, time, oldRegime: regime.id === 'oldRegime', prevcom: regime.id === 'prevcom'
    }))
  }));
  if (!scenarios.length) {
    throw new Error('Selecione pelo menos um regime para construir o gráfico.');
  }
  const values = scenarios.flatMap(scenario => scenario.results.flatMap(row => row.map(result => result.net)));
  if (values.some(value => !Number.isFinite(value))) {
    throw new Error('Os resultados não permitem construir o gráfico de remuneração.');
  }
  const lower = Math.min(...values) - 2000;
  const upper = Math.max(...values) + 2000;
  const left = 110, right = 770, top = 25, bottom = 270;
  const x = year => left + (year - years[0]) / (years[years.length - 1] - years[0]) * (right - left);
  const y = value => bottom - (value - lower) / (upper - lower) * (bottom - top);
  const grid = Array.from({ length: 5 }, (_, index) => {
    const value = lower + (upper - lower) * index / 4;
    const position = y(value);
    return `<line class="career-chart-grid" x1="${left}" y1="${position}" x2="${right}" y2="${position}"></line><text class="career-chart-axis" x="${left - 8}" y="${position + 4}" text-anchor="end">${formatNumber.format(value)}</text>`;
  }).join('');
  const ticks = years.map((year, index) => {
    const last = index === years.length - 1;
    const label = last ? calculator.times[index] : String(year).replace('.', ',');
    return `<text class="career-chart-axis" x="${x(year)}" y="${bottom + (last ? 38 : 20)}" text-anchor="${last ? 'end' : 'middle'}">${label}</text>`;
  }).join('');
  const series = scenarios.map(scenario => calculator.careers.map((career, index) => {
    const points = scenario.results.map((row, time) => `${x(years[time])},${y(row[index].net)}`).join(' ');
    const circles = scenario.results.map((row, time) => {
      const description = `${career.name}, ${calculator.times[time]}: ${formatMoney.format(row[index].net)} — ${scenario.name}`;
      const grossTotal = (Math.round(row[index].gross * 100) + Math.round(row[index].benefits * 100)) / 100;
      return `<circle class="career-chart-point career-chart-${index} career-regime-${scenario.id}" data-regime="${scenario.id}" data-career="${index}" data-time="${time}" data-value="${formatNumber.format(row[index].net)}" data-career-name="${career.name}" data-regime-name="${scenario.name}" data-time-label="${calculator.times[time]}" data-gross="${formatNumber.format(row[index].gross)}" data-benefits="${formatNumber.format(row[index].benefits)}" data-deductions="${formatNumber.format(row[index].deductions)}" data-gross-total="${formatNumber.format(grossTotal)}" data-net="${formatNumber.format(row[index].net)}" cx="${x(years[time])}" cy="${y(row[index].net)}" r="4" tabindex="0" aria-label="${description}"><title>${description}</title></circle>`;
    }).join('');
    return `<polyline class="career-chart-line career-chart-${index}" data-career="${index}" data-regime="${scenario.id}" points="${points}"></polyline>${circles}`;
  }).join('')).join('');
  document.querySelector('#career-chart-content').innerHTML = `${grid}${ticks}<text class="career-chart-label" x="${(left + right) / 2}" y="330" text-anchor="middle">Tempo na carreira (anos)</text><text class="career-chart-label" transform="translate(18 ${(top + bottom) / 2}) rotate(-90)" text-anchor="middle">Remuneração líquida mensal (R$)</text><g id="career-chart-projection" class="career-chart-projection" aria-hidden="true" hidden><line x1="${left}"></line><rect></rect><text x="${left - 8}" text-anchor="end"></text></g>${series}`;
  document.querySelector('#career-graph-legend').innerHTML = scenarios.map(scenario => calculator.careers.map((career, index) => `<li><span class="career-legend-swatch career-legend-${index} career-regime-${scenario.id}" aria-hidden="true"></span>${career.name} — ${scenario.name}</li>`).join('')).join('');
  document.querySelector('#career-values-head').innerHTML = `<tr><th scope="col">TEMPO NA CARREIRA</th>${scenarios.map(scenario => calculator.careers.map(career => `<th scope="col">${career.name} — ${scenario.name}</th>`).join('')).join('')}</tr>`;
  document.querySelector('#career-evolution-values').innerHTML = calculator.times.map((label, time) => `<tr><th scope="row">${label}</th>${scenarios.map(scenario => scenario.results[time].map((result, index) => `<td data-regime="${scenario.id}" data-career="${index}">${formatNumber.format(result.net)}</td>`).join('')).join('')}</tr>`).join('');
  document.querySelector('#career-point-detail').textContent = 'Selecione um ponto ou consulte os valores abaixo.';
  if (activeCareerPoint) {
    const active = activeCareerPoint;
    const point = document.querySelector(
      `#career-chart circle[data-regime="${active.regime}"][data-career="${active.career}"][data-time="${active.time}"]`
    );
    if (point) showCareerTooltip(point, active.mode);
    else hideCareerTooltip(true);
  }
}

['focusin', 'pointerover', 'click'].forEach(eventName => {
  document.querySelector('#career-chart').addEventListener(eventName, event => {
    if (!event.target.matches('.career-chart-point')) return;
    document.querySelector('#career-point-detail').textContent = event.target.getAttribute('aria-label');
    const projection = document.querySelector('#career-chart-projection');
    const line = projection.querySelector('line');
    const label = projection.querySelector('text');
    const position = event.target.getAttribute('cy');
    line.setAttribute('x2', event.target.getAttribute('cx'));
    line.setAttribute('y1', position);
    line.setAttribute('y2', position);
    label.setAttribute('y', Number(position) + 4);
    label.textContent = event.target.dataset.value;
    projection.removeAttribute('hidden');
    const bounds = label.getBBox();
    const background = projection.querySelector('rect');
    background.setAttribute('x', bounds.x - 3);
    background.setAttribute('y', bounds.y - 1);
    background.setAttribute('width', bounds.width + 6);
    background.setAttribute('height', bounds.height + 2);
    const mode = eventName === 'focusin' ? 'keyboard' : eventName === 'click' ? 'touch' : 'pointer';
    showCareerTooltip(event.target, mode);
  });
});

document.querySelector('#career-chart').addEventListener('pointerout', event => {
  if (event.target.matches('.career-chart-point') && activeCareerPoint?.mode === 'pointer') {
    hideCareerTooltip(true);
  }
});

document.querySelector('#career-chart').addEventListener('keydown', event => {
  if (event.key === 'Escape') hideCareerTooltip(true);
});

document.addEventListener('pointerdown', event => {
  if (event.target.closest('#settings-form')) return;
  if (!event.target.closest('#career-chart') && !event.target.closest('#career-tooltip')) {
    hideCareerTooltip(true);
  }
});

form.addEventListener('input', event => {
  const oldRegime = document.getElementById('oldRegime');
  const prevcom = document.getElementById('prevcom');
  const timeSelect = document.getElementById('time');
  const allTimes = document.getElementById('all-times');
  if (event.target === allTimes) {
    timeSelect.value = allTimes.checked ? 'all' : lastIndividualTime;
  }
  const time = timeSelect.value;
  const message = document.getElementById('career-regime-message');
  if (event.target === timeSelect || event.target === allTimes) {
    allTimes.checked = time === 'all';
    if (time !== 'all') lastIndividualTime = time;
    if (previousTime !== 'all' && time === 'all') {
      document.querySelector('.career-values').open = true;
    }
    if (previousTime === 'all' && time !== 'all' && oldRegime.checked && prevcom.checked) {
      oldRegime.checked = lastSingleRegime === 'oldRegime';
      prevcom.checked = lastSingleRegime === 'prevcom';
    }
    previousTime = time;
    message.textContent = '';
  } else if (event.target.id === 'oldRegime' || event.target.id === 'prevcom') {
    if (time === 'all') {
      if (!oldRegime.checked && !prevcom.checked) {
        event.target.checked = true;
        message.textContent = 'Selecione pelo menos um regime.';
      } else {
        message.textContent = '';
        if (oldRegime.checked && prevcom.checked) {
          lastSingleRegime = event.target.id === 'oldRegime' ? 'prevcom' : 'oldRegime';
        } else {
          lastSingleRegime = oldRegime.checked ? 'oldRegime' : 'prevcom';
        }
      }
    } else if (event.target.id === 'oldRegime') {
      prevcom.checked = !event.target.checked;
    } else {
      oldRegime.checked = !event.target.checked;
    }
  }
  render();
});
document.querySelector('#reset').addEventListener('click', resetForm);
resetForm();

const statisticsTabs = Array.from(document.querySelectorAll('.statistics-tab'));

function selectStatisticsTab(selectedTab) {
  statisticsTabs.forEach(tab => {
    const selected = tab === selectedTab;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
  });
}

statisticsTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectStatisticsTab(tab));
  tab.addEventListener('keydown', event => {
    let nextIndex;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % statisticsTabs.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + statisticsTabs.length) % statisticsTabs.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = statisticsTabs.length - 1;
    else return;
    event.preventDefault();
    selectStatisticsTab(statisticsTabs[nextIndex]);
    statisticsTabs[nextIndex].focus();
  });
});

const positionsLocation = document.querySelector('#positions-location');
const positionsRole = document.querySelector('#positions-role');
const positionsGrade = document.querySelector('#positions-grade');
const positionsGrouping = {
  lotacao: document.querySelector('#positions-group-location'),
  cargo: document.querySelector('#positions-group-role'),
  classe: document.querySelector('#positions-group-grade')
};
const positionDimensions = ['lotacao', 'cargo', 'classe'];
const positionsTable = document.querySelector('.positions-table');
const positionsBody = document.querySelector('#positions-body');
const positionsPrev = document.querySelector('#positions-prev');
const positionsNext = document.querySelector('#positions-next');
const positionsPageSize = 10;
let positionsPage = 0;

function addStatisticsTooltip(cell, description, accessibleLabel) {
  if (!description) return;
  cell.title = description;
  const info = document.createElement('span');
  info.className = 'statistics-info';
  info.title = description;
  info.setAttribute('role', 'img');
  info.setAttribute('aria-label', `${accessibleLabel}: ${description}`);
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icon.setAttribute('viewBox', '0 0 20 20');
  icon.setAttribute('aria-hidden', 'true');
  const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  circle.setAttribute('cx', '10');
  circle.setAttribute('cy', '10');
  circle.setAttribute('r', '8.25');
  circle.setAttribute('fill', '#eaf3ed');
  circle.setAttribute('stroke', 'currentColor');
  circle.setAttribute('stroke-width', '1.5');
  const stem = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  stem.setAttribute('d', 'M10 9v5');
  stem.setAttribute('stroke', 'currentColor');
  stem.setAttribute('stroke-width', '1.7');
  stem.setAttribute('stroke-linecap', 'round');
  const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  dot.setAttribute('cx', '10');
  dot.setAttribute('cy', '6.3');
  dot.setAttribute('r', '1');
  dot.setAttribute('fill', 'currentColor');
  icon.append(circle, stem, dot);
  info.append(icon);
  cell.append(info);
}

function addLocationTooltip(cell, location) {
  addStatisticsTooltip(cell, locationLabels[location], `Descrição da lotação ${location}`);
}

function createStatisticsSorter(table, columns, initialColumn, onChange, initialDirection = -1) {
  const headers = Array.from(table.querySelectorAll('thead th'));
  const collator = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' });
  let column = initialColumn;
  let direction = initialDirection;

  function updateHeaders() {
    headers.forEach((header, index) => {
      if (index === column) header.setAttribute('aria-sort', direction === 1 ? 'ascending' : 'descending');
      else header.removeAttribute('aria-sort');
    });
  }

  headers.forEach((header, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'statistics-sort';
    button.textContent = header.textContent;
    button.addEventListener('click', () => {
      direction = column === index ? -direction : (columns[index].numeric ? -1 : 1);
      column = index;
      updateHeaders();
      onChange();
    });
    header.replaceChildren(button);
  });
  updateHeaders();

  const sort = rows => rows.sort((first, second) => {
    const firstValue = columns[column].value(first);
    const secondValue = columns[column].value(second);
    if (firstValue == null || secondValue == null) return firstValue == null ? (secondValue == null ? 0 : 1) : -1;
    return direction * (columns[column].numeric ? firstValue - secondValue : collator.compare(firstValue, secondValue));
  });
  sort.set = (nextColumn, nextDirection) => { column = nextColumn; direction = nextDirection; updateHeaders(); };
  return sort;
}

const vacanciesTable = document.querySelector('.vacancies-table');
const vacanciesData = Array.from(vacanciesTable.tBodies).flatMap(group => {
  const cargo = group.querySelector('th[scope="rowgroup"]').textContent;
  const totalCargo = Number(group.querySelector('.career-total').textContent);
  return Array.from(group.rows).map(row => {
    const specialty = row.querySelector('.specialty');
    const counts = [];
    let cell = specialty.nextElementSibling;
    for (let index = 0; index < 4; index++) {
      counts.push(Number(cell.textContent));
      cell = cell.nextElementSibling;
    }
    return { cargo, especialidade: specialty.textContent, vagas: counts[0], ac: counts[1], pcd: counts[2], ppp: counts[3], totalCargo };
  });
});
Array.from(vacanciesTable.tBodies).forEach(group => group.remove());
const vacanciesBody = document.createElement('tbody');
vacanciesTable.insertBefore(vacanciesBody, vacanciesTable.tFoot);
const sortVacancies = createStatisticsSorter(vacanciesTable, [
  { value: row => row.cargo },
  { value: row => row.especialidade },
  { value: row => row.vagas, numeric: true },
  { value: row => row.ac, numeric: true },
  { value: row => row.pcd, numeric: true },
  { value: row => row.ppp, numeric: true },
  { value: row => row.totalCargo, numeric: true }
], 2, renderVacancies);

function renderVacancies() {
  vacanciesBody.replaceChildren();
  sortVacancies([...vacanciesData]).forEach(item => {
    const row = document.createElement('tr');
    [item.cargo, item.especialidade, item.vagas, item.ac, item.pcd, item.ppp, item.totalCargo].forEach((value, index) => {
      const cell = document.createElement(index === 0 ? 'th' : 'td');
      if (index === 0) cell.scope = 'row';
      if (index === 1) cell.className = 'specialty';
      if (index === 6) cell.className = 'career-total';
      cell.textContent = value;
      row.append(cell);
    });
    vacanciesBody.append(row);
  });
}
renderVacancies();

const sortPositions = createStatisticsSorter(positionsTable, [
  { value: row => row.lotacao },
  { value: row => row.cargo },
  { value: row => row.classe || 'Não informada' },
  { value: row => row.quantidade, numeric: true },
  { value: row => row.campo, numeric: true }
], 3, () => { positionsPage = 0; renderPositions(); });

[...new Set(positionsData.map(row => row.lotacao))].sort((first, second) => first.localeCompare(second, 'pt-BR', { numeric: true })).forEach(location => {
  const option = document.createElement('option');
  option.value = location;
  option.textContent = location;
  positionsLocation.append(option);
});

[...new Set(positionsData.map(row => row.cargo))].sort((first, second) => first.localeCompare(second, 'pt-BR')).forEach(role => {
  const option = document.createElement('option');
  option.value = role;
  option.textContent = role;
  positionsRole.append(option);
});

[...new Set(positionsData.map(row => row.classe))].sort((first, second) => first.localeCompare(second, 'pt-BR', { numeric: true })).forEach(grade => {
  const option = document.createElement('option');
  option.value = grade || '__sem_classe__';
  option.textContent = grade || 'Não informada';
  positionsGrade.append(option);
});

function renderPositions() {
  const groupedDimensions = positionDimensions.filter(dimension => positionsGrouping[dimension].checked);
  const selectedRows = positionsData.filter(row => (!positionsLocation.value || row.lotacao === positionsLocation.value) && (!positionsRole.value || row.cargo === positionsRole.value) && (!positionsGrade.value || row.classe === (positionsGrade.value === '__sem_classe__' ? '' : positionsGrade.value)));
  let rows = selectedRows;
  if (groupedDimensions.length) {
    const groups = new Map();
    selectedRows.forEach(item => {
      const key = JSON.stringify(positionDimensions.filter(dimension => !groupedDimensions.includes(dimension)).map(dimension => item[dimension]));
      if (!groups.has(key)) {
        const group = { ...item, quantidade: 0, campo: 0 };
        groupedDimensions.forEach(dimension => { group[dimension] = ''; });
        groups.set(key, group);
      }
      const group = groups.get(key);
      group.quantidade += item.quantidade;
      group.campo += item.campo;
    });
    rows = [...groups.values()];
  }
  positionsTable.querySelectorAll('thead th').forEach((header, index) => {
    header.hidden = index < positionDimensions.length && groupedDimensions.includes(positionDimensions[index]);
  });
  const filtered = sortPositions(rows);
  const pages = Math.max(1, Math.ceil(filtered.length / positionsPageSize));
  positionsPage = Math.min(positionsPage, pages - 1);
  positionsBody.replaceChildren();
  filtered.slice(positionsPage * positionsPageSize, (positionsPage + 1) * positionsPageSize).forEach(item => {
    const row = document.createElement('tr');
    [item.lotacao, item.cargo, item.classe || 'Não informada', item.quantidade, item.campo].forEach((value, index) => {
      const cell = document.createElement('td');
      cell.textContent = value;
      if (index === 0) addLocationTooltip(cell, item.lotacao);
      cell.hidden = index < positionDimensions.length && groupedDimensions.includes(positionDimensions[index]);
      row.append(cell);
    });
    positionsBody.append(row);
  });
  if (!filtered.length) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 5 - groupedDimensions.length;
    cell.textContent = 'Nenhum registro encontrado.';
    row.append(cell);
    positionsBody.append(row);
  }
  document.querySelector('#positions-count').textContent = groupedDimensions.length
    ? `${filtered.length} combinações agrupadas`
    : `${filtered.length} combinações de cargo, classe e lotação`;
  const total = filtered.reduce((sum, item) => sum + item.quantidade, 0);
  const fieldTotal = filtered.reduce((sum, item) => sum + item.campo, 0);
  document.querySelector('#positions-total').textContent = `${total.toLocaleString('pt-BR')} registros · ${fieldTotal.toLocaleString('pt-BR')} com campo estimado`;
  document.querySelector('#positions-page').textContent = `Página ${positionsPage + 1} de ${pages}`;
  positionsPrev.disabled = positionsPage === 0;
  positionsNext.disabled = positionsPage === pages - 1;
}

[positionsLocation, positionsRole, positionsGrade].forEach(input => input.addEventListener('input', () => {
  positionsPage = 0;
  renderPositions();
}));
Object.values(positionsGrouping).forEach(input => input.addEventListener('change', () => {
  positionsPage = 0;
  renderPositions();
}));
positionsPrev.addEventListener('click', () => { positionsPage--; renderPositions(); });
positionsNext.addEventListener('click', () => { positionsPage++; renderPositions(); });
renderPositions();

const functionsLocation = document.querySelector('#functions-location');
const functionsType = document.querySelector('#functions-type');
const functionsRole = document.querySelector('#functions-role');
const functionsGrade = document.querySelector('#functions-grade');
const functionsGrouping = {
  lotacao: document.querySelector('#functions-group-location'),
  codigo: document.querySelector('#functions-group-type'),
  classe: document.querySelector('#functions-group-grade'),
  cargo: document.querySelector('#functions-group-role')
};
const functionsTable = document.querySelector('.functions-table');
const functionsBody = document.querySelector('#functions-body');
const functionsPrev = document.querySelector('#functions-prev');
const functionsNext = document.querySelector('#functions-next');
const functionsDimensions = ['lotacao', 'cargo', 'classe', 'codigo'];
let functionsPage = 0;

[...new Set(functionData.filter(row => row.codigo !== 'SEM_VALOR').map(row => row.lotacao))].sort((first, second) => first.localeCompare(second, 'pt-BR', { numeric: true })).forEach(location => {
  const option = document.createElement('option');
  option.value = location;
  option.textContent = location;
  functionsLocation.append(option);
});

[...new Set(functionData.filter(row => row.codigo !== 'SEM_VALOR').map(row => row.cargo))].sort((first, second) => first.localeCompare(second, 'pt-BR')).forEach(role => {
  const option = document.createElement('option');
  option.value = role;
  option.textContent = role;
  functionsRole.append(option);
});

[...new Set(functionData.filter(row => row.codigo !== 'SEM_VALOR').map(row => row.classe))].sort((first, second) => first.localeCompare(second, 'pt-BR', { numeric: true })).forEach(grade => {
  const option = document.createElement('option');
  option.value = grade || '__sem_classe__';
  option.textContent = grade || 'Não informada';
  functionsGrade.append(option);
});

Object.keys(functionLabels).filter(code => code !== 'SEM_VALOR').forEach(code => {
  const option = document.createElement('option');
  option.value = code;
  option.textContent = code === 'NAO_IDENTIFICADA' || code === 'SEM_VALOR' ? functionLabels[code] : code;
  functionsType.append(option);
});

const sortFunctions = createStatisticsSorter(functionsTable, [
  { value: row => row.lotacao },
  { value: row => row.cargo },
  { value: row => row.classe || 'Não informada' },
  { value: row => row.codigo === 'NAO_IDENTIFICADA' || row.codigo === 'SEM_VALOR' ? '—' : row.codigo },
  { value: row => row.quantidade, numeric: true }
], 4, () => { functionsPage = 0; renderFunctions(); });

function renderFunctions() {
  const groups = new Map();
  const groupedDimensions = functionsDimensions.filter(dimension => functionsGrouping[dimension].checked);
  functionData.filter(row => row.codigo !== 'SEM_VALOR' && (!functionsLocation.value || row.lotacao === functionsLocation.value) && (!functionsType.value || row.codigo === functionsType.value) && (!functionsRole.value || functionsGrouping.cargo.checked || row.cargo === functionsRole.value) && (!functionsGrade.value || functionsGrouping.classe.checked || row.classe === (functionsGrade.value === '__sem_classe__' ? '' : functionsGrade.value))).forEach(row => {
    const key = JSON.stringify(functionsDimensions.filter(dimension => !groupedDimensions.includes(dimension)).map(dimension => row[dimension]));
    if (!groups.has(key)) {
      const group = { ...row, quantidade: 0 };
      groupedDimensions.forEach(dimension => { group[dimension] = ''; });
      groups.set(key, group);
    }
    groups.get(key).quantidade += row.quantidade;
  });
  functionsTable.querySelectorAll('thead th').forEach((header, index) => {
    const dimension = functionsDimensions[index];
    header.hidden = dimension ? groupedDimensions.includes(dimension) : false;
  });
  const filtered = sortFunctions([...groups.values()]);
  const pages = Math.max(1, Math.ceil(filtered.length / positionsPageSize));
  functionsPage = Math.min(functionsPage, pages - 1);
  functionsBody.replaceChildren();
  filtered.slice(functionsPage * positionsPageSize, (functionsPage + 1) * positionsPageSize).forEach(item => {
    const row = document.createElement('tr');
    const code = item.codigo === 'NAO_IDENTIFICADA' || item.codigo === 'SEM_VALOR' ? '—' : item.codigo;
    [item.lotacao, item.cargo, item.classe || 'Não informada', code, item.quantidade].forEach((value, index) => {
      const cell = document.createElement('td');
      cell.textContent = value;
      if (index === 0) addLocationTooltip(cell, item.lotacao);
      if (index === 3) addStatisticsTooltip(cell, functionLabels[item.codigo], `Descrição da função ${code}`);
      const dimension = functionsDimensions[index];
      cell.hidden = dimension ? groupedDimensions.includes(dimension) : false;
      row.append(cell);
    });
    functionsBody.append(row);
  });
  if (!filtered.length) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 5 - groupedDimensions.length;
    cell.textContent = 'Nenhum registro encontrado.';
    row.append(cell);
    functionsBody.append(row);
  }
  document.querySelector('#functions-count').textContent = groupedDimensions.length
    ? `${filtered.length} ${filtered.length === 1 ? 'combinação agrupada' : 'combinações agrupadas'}`
    : `${filtered.length} ${filtered.length === 1 ? 'combinação' : 'combinações'} de lotação, cargo, classe e função`;
  document.querySelector('#functions-total').textContent = `${filtered.reduce((sum, item) => sum + item.quantidade, 0).toLocaleString('pt-BR')} registros`;
  document.querySelector('#functions-page').textContent = `Página ${functionsPage + 1} de ${pages}`;
  functionsPrev.disabled = functionsPage === 0;
  functionsNext.disabled = functionsPage === pages - 1;
}

[functionsLocation, functionsType, functionsRole, functionsGrade].forEach(input => input.addEventListener('input', () => { functionsPage = 0; renderFunctions(); }));
Object.values(functionsGrouping).forEach(input => input.addEventListener('change', () => { functionsPage = 0; renderFunctions(); }));
functionsPrev.addEventListener('click', () => { functionsPage--; renderFunctions(); });
functionsNext.addEventListener('click', () => { functionsPage++; renderFunctions(); });
renderFunctions();

const contestCareer = document.querySelector('#contest-career');
const contestStatus = document.querySelector('#contest-status');
const contestSearch = document.querySelector('#contest-search');
const contestBody = document.querySelector('#contest-body');
const contestPrev = document.querySelector('#contest-prev');
const contestNext = document.querySelector('#contest-next');
const contestPageSizeSelect = document.querySelector('#contest-page-size');
const contestScoreFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
let contestPage = 0;
let contestPageSize = Number(contestPageSizeSelect.value);
const contestCareers = [
  ...ContestRanking.sortCareers(contestData.map(career => ({ ...career, fase: 'concurso', resultados: career.resultados.map(result => ({ ...result })) }))),
  ...ContestRanking.sortCareers(contestReapplicationData.map(career => ({ ...career, resultados: ContestRanking.calculate(career.resultados) })))
];
const normalizeContestName = name => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleUpperCase('pt-BR');
const normalizeContestKey = value => normalizeContestName(value).replace(/[^A-Z0-9]+/g, ' ').trim();
const appointmentKey = appointment => `${appointment.fase}|${appointment.cargo}|${normalizeContestName(appointment.nome)}`;
const appointmentsByCandidate = new Map(appointedCandidates.map(appointment => [appointmentKey(appointment), appointment]));
const contestCareerLabels = new Map([
  ['ANALISTA DE CONTROLE EXTERNO-CONTAS PÚBLICAS', 'Analista - Contas Públicas'],
  ['ANALISTA DE CONTROLE EXTERNO-OBRAS PÚBLICAS', 'Analista - Obras Públicas'],
  ['ANALISTA DE CONTROLE EXTERNO-TECNOLOGIA DA INFORMAÇÃO', 'Analista - Tecnologia da Informação'],
  ['ANALISTA DE GESTÃO-ADMINISTRAÇÃO', 'Analista de Gestão - Administração'],
  ['ANALISTA DE GESTÃO-JULGAMENTO', 'Analista de Gestão - Julgamento'],
  ['AUDITOR DE CONTROLE EXTERNO-CONTAS PÚBLICAS', 'Auditor - Contas Públicas'],
  ['AUDITOR DE CONTROLE EXTERNO-CONTAS PÚBLICAS DE SAÚDE', 'Auditor - Contas Públicas de Saúde'],
  ['AUDITOR DE CONTROLE EXTERNO-OBRAS PÚBLICAS', 'Auditor - Obras Públicas'],
  ['AUDITOR DE CONTROLE EXTERNO-TECNOLOGIA DA INFORMAÇÃO', 'Auditor - Tecnologia da Informação'],
  ['PROCURADOR DO TRIBUNAL DE CONTAS', 'Procurador do Tribunal de Contas']
]);
const vacancyPools = [
  { field: 'vagas_quadro_ac', editalField: 'edital_vagas_ac', label: 'Ampla', statuses: new Set(['Aprovado']) },
  { field: 'vagas_quadro_pcd', editalField: 'edital_vagas_pcd', label: 'PCD', statuses: new Set(['Aprovado PCD', 'Aprovado PCD/Negro']) },
  { field: 'vagas_quadro_ppp', editalField: 'edital_vagas_negros', label: 'Negro/PPP', statuses: new Set(['Aprovado Negro', 'Aprovado PCD/Negro']) }
];
contestCareers.forEach(career => {
  const withdrawals = ContestRanking.findWithdrawals(
    career.resultados,
    vacancyPools,
    other => appointmentsByCandidate.has(appointmentKey({ fase: career.fase, cargo: career.cargo, nome: other.nome }))
  );
  career.resultados.forEach(result => { result.desistencia = withdrawals.has(result); });
});
const vacancyTypesByCandidate = new Map();

vacancyData.forEach(vacancy => {
  const specialty = vacancy.especialidade === '—' ? '' : vacancy.especialidade;
  const matchingCareers = contestCareers.filter(career => normalizeContestKey(career.cargo) === normalizeContestKey(`${vacancy.cargo} ${specialty}`));
  if (!matchingCareers.length) throw new Error(`Cargo sem correspondencia para as vagas: ${vacancy.cargo} / ${vacancy.especialidade}.`);
  matchingCareers.forEach(vacancyCareer => {
    const assignedVacancies = ContestRanking.assignVacancyTypes(
      vacancyCareer.resultados,
      vacancyPools,
      vacancy,
      result => appointmentsByCandidate.has(appointmentKey({ fase: vacancyCareer.fase, cargo: vacancyCareer.cargo, nome: result.nome }))
    );
    assignedVacancies.forEach((candidateVacancies, result) => {
      const key = appointmentKey({ fase: vacancyCareer.fase, cargo: vacancyCareer.cargo, nome: result.nome });
      vacancyTypesByCandidate.set(key, candidateVacancies);
    });
  });
});

contestCareers.forEach(career => career.resultados.forEach(result => {
  const key = appointmentKey({ fase: career.fase, cargo: career.cargo, nome: result.nome });
  const candidateVacancies = vacancyTypesByCandidate.get(key);
  result.vaga = candidateVacancies ? candidateVacancies.types.join(' / ') : '';
  result.vagaEdital = candidateVacancies ? candidateVacancies.editalTypes : [];
  result.vagaAdicional = candidateVacancies ? candidateVacancies.additionalTypes : [];
}));

contestCareers.forEach((career, index) => {
  const option = document.createElement('option');
  option.value = index;
  option.textContent = career.fase === 'reaplicacao' ? `${career.cargo} — REAPLICAÇÃO` : career.cargo;
  contestCareer.append(option);
});

const sortContest = createStatisticsSorter(document.querySelector('.competition-table'), [
  { value: row => row.classificacao, numeric: true },
  { value: row => row.nome },
  { value: row => row.nascimento.split('/').reverse().join('-') },
  { value: row => row.objetiva, numeric: true },
  { value: row => row.discursiva, numeric: true },
  { value: row => row.titulos, numeric: true },
  { value: row => row.final, numeric: true },
  { value: row => row.situacao }
], 0, () => { contestPage = 0; renderContest(); }, 1);

function renderContest() {
  const query = contestSearch.value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleUpperCase('pt-BR');
  const career = contestCareers[Number(contestCareer.value)];
  const isReapplication = career.fase === 'reaplicacao';
  const hasTitles = career.cargo === 'PROCURADOR DO TRIBUNAL DE CONTAS';
  const headers = document.querySelectorAll('.competition-table thead th');
  headers[5].hidden = !hasTitles;
  const headerLabels = [
    ['Class.', isReapplication ? 'Colocação estimada' : 'Classificação'],
    ['Nome.', 'Nome do candidato'],
    ['Nasc.', 'Data de nascimento'],
    ['Obj.', isReapplication ? 'Nota objetiva definitiva' : 'Nota objetiva'],
    ['Dis.', isReapplication ? 'Nota discursiva definitiva' : 'Nota discursiva'],
    ['Tit.', 'Nota de títulos'],
    ['N. Fin.', isReapplication ? 'Nota final estimada' : 'Nota final'],
    ['Situação', 'Situação do candidato']
  ];
  headerLabels.forEach(([label, description], index) => {
    const button = headers[index].querySelector('button');
    button.textContent = label;
    button.title = description;
    button.setAttribute('aria-label', `${description}; ordenar`);
  });
  document.querySelector('#contest-stage').textContent = isReapplication
    ? 'Reaplicação: nota final e colocação estimadas pela soma das notas, com desempate por idade e, em empate exato, pela ordem do resultado final oficial; não são classificação oficial e podem mudar após recursos. Candidatos sem nota da discursiva não são classificados. A indicação de vagas é uma projeção separada por fase, baseada nas cotas reconhecidas e nos quantitativos do edital e do quadro atual; não representa nomeação. A situação exibida combina a objetiva definitiva com os resultados definitivos de heteroidentificação e perícia médica.'
    : 'Resultado final com homologação parcial, conforme documento fornecido de 1º de setembro de 2026.';
  const selectedStatuses = contestStatus.value === 'Aprovado PCD' || contestStatus.value === 'Aprovado Negro'
    ? [contestStatus.value, 'Aprovado PCD/Negro']
    : contestStatus.value ? [contestStatus.value] : null;
  const filtered = sortContest(career.resultados.filter(row => (!selectedStatuses || selectedStatuses.includes(row.situacao)) && row.nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleUpperCase('pt-BR').includes(query)));
  const pages = Math.max(1, Math.ceil(filtered.length / contestPageSize));
  contestPage = Math.min(contestPage, pages - 1);
  contestBody.replaceChildren();
  filtered.slice(contestPage * contestPageSize, (contestPage + 1) * contestPageSize).forEach(item => {
    const row = document.createElement('tr');
    const situationNotes = [
      ...(Array.isArray(item.observacoes) ? item.observacoes.map(observation => `(${observation})`) : []),
      ...ContestRanking.findOtherPlacements(contestCareers, career, item).map(placement =>
        `(${placement.classificacao}º ${contestCareerLabels.get(placement.cargo) || placement.cargo})`
      )
    ];
    const appointment = appointmentsByCandidate.get(appointmentKey({ fase: career.fase || 'concurso', cargo: career.cargo, nome: item.nome }));
    if (appointment) {
      row.classList.add('appointed');
      row.title = `Nomeado por ${appointment.portaria}`;
    } else if (item.desistencia) {
      row.classList.add('withdrawal');
      row.title = 'Possível desistência inferida: há pessoa da mesma cota nomeada em colocação posterior.';
    } else if (item.vaga) {
      row.classList.add(item.vagaEdital.length ? 'vacancy-edital' : 'vacancy-eligible');
      const vacancyDetails = [
        item.vagaEdital.length ? `edital: ${item.vagaEdital.join(', ')}` : '',
        item.vagaAdicional.length ? `quadro atual além do edital: ${item.vagaAdicional.join(', ')}` : ''
      ].filter(Boolean).join('; ');
      row.title = `Não nomeado; dentro do quantitativo (${vacancyDetails}).`;
    }
    [item.classificacao === null ? '—' : `${item.classificacao}º`, item.nome, item.nascimento, contestScoreFormat.format(item.objetiva), item.discursiva === null ? '—' : contestScoreFormat.format(item.discursiva), item.titulos === null ? '—' : contestScoreFormat.format(item.titulos), item.final === null ? '—' : contestScoreFormat.format(item.final), item.situacao].forEach((value, index) => {
      const cell = document.createElement('td');
      if (!hasTitles && index === 5) cell.hidden = true;
      cell.textContent = value;
      if (index === 7) {
        situationNotes.forEach(note => {
          cell.append(document.createElement('br'), document.createTextNode(note));
        });
      }
      row.append(cell);
    });
    contestBody.append(row);
  });
  if (!filtered.length) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = hasTitles ? 8 : 7;
    cell.textContent = 'Nenhum resultado encontrado.';
    row.append(cell);
    contestBody.append(row);
  }
  document.querySelector('#contest-count').textContent = `${filtered.length} resultado${filtered.length === 1 ? '' : 's'}`;
  document.querySelector('#contest-page').textContent = `Página ${contestPage + 1} de ${pages}`;
  contestPrev.disabled = contestPage === 0;
  contestNext.disabled = contestPage === pages - 1;
}

contestCareer.addEventListener('input', () => {
  contestPage = 0;
  sortContest.set(0, 1);
  renderContest();
});
contestStatus.addEventListener('input', () => { contestPage = 0; renderContest(); });
contestSearch.addEventListener('input', () => { contestPage = 0; renderContest(); });
contestPageSizeSelect.addEventListener('change', () => {
  contestPageSize = Number(contestPageSizeSelect.value);
  contestPage = 0;
  renderContest();
});
contestPrev.addEventListener('click', () => { contestPage--; renderContest(); });
contestNext.addEventListener('click', () => { contestPage++; renderContest(); });
renderContest();
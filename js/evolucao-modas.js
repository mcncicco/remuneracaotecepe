(function () {
  const csvUrl = 'dados-evolucao/moda-vencimentos.csv';
  const meanCsvUrl = 'dados-evolucao/media-vencimentos.csv';
  const alimentacaoModeCsvUrl = 'dados-evolucao/moda-auxilio-alimentacao.csv';
  const alimentacaoMeanCsvUrl = 'dados-evolucao/media-auxilio-alimentacao.csv';
  const saudeModeCsvUrl = 'dados-evolucao/moda-auxilio-saude.csv';
  const saudeMeanCsvUrl = 'dados-evolucao/media-auxilio-saude.csv';
  const inflationUrl = 'dados-evolucao/indice-inflacao.csv';
  const careerTabs = Array.from(document.querySelectorAll('.career-view-tab'));
  careerTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      careerTabs.forEach(currentTab => {
        const selected = currentTab === tab;
        currentTab.setAttribute('aria-selected', String(selected));
        currentTab.tabIndex = selected ? 0 : -1;
        document.getElementById(currentTab.getAttribute('aria-controls')).hidden = !selected;
      });
    });
    tab.addEventListener('keydown', event => {
      let nextIndex;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % careerTabs.length;
      else       if (event.key === 'ArrowLeft') nextIndex = (index - 1 + careerTabs.length) % careerTabs.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = careerTabs.length - 1;
      else return;
      event.preventDefault();
      careerTabs[nextIndex].click();
      careerTabs[nextIndex].focus();
    });
  });
  const verbasContainer = document.querySelector('#mode-verbas-options');
  const classesContainer = document.querySelector('#mode-classes-options');
  const chart = document.querySelector('#mode-chart');
  const legend = document.querySelector('#mode-chart-legend');
  const status = document.querySelector('#mode-chart-status');
  const tableBody = document.querySelector('#mode-data-body');
  const tooltip = document.querySelector('#mode-tooltip');
  const colors = ['#174b40', '#a3402d', '#705117', '#3d63a3', '#7d4e8d', '#2086a5', '#9a6b20', '#617d3b', '#a85a74', '#59656f'];
  let data = [];
  let meanData = [];
  let alimentacaoModeData = [];
  let alimentacaoMeanData = [];
  let saudeModeData = [];
  let saudeMeanData = [];
  let inflationData = new Map();
  let inflationIndexCache = new Map();

  function parseCsv(text, delimiter = ';') {
    const rows = [];
    let row = [];
    let field = '';
    let quoted = false;

    for (let i = 0; i < text.length; i += 1) {
      const char = text[i];
      if (char === '"') {
        if (quoted && text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          quoted = !quoted;
        }
      } else if (char === delimiter && !quoted) {
        row.push(field);
        field = '';
      } else if ((char === '\n' || char === '\r') && !quoted) {
        if (char === '\r' && text[i + 1] === '\n') i += 1;
        row.push(field);
        if (row.some(value => value !== '')) rows.push(row);
        row = [];
        field = '';
      } else {
        field += char;
      }
    }
    row.push(field);
    if (row.some(value => value !== '')) rows.push(row);

    return rows;
  }

  function parseMoney(text) {
    if (!text || text === '(sem valor)') return null;
    const modes = text.split('|').map(value => value.trim());
    for (const mode of modes) {
      const digits = mode.replace(/[^\d,-]/g, '').replace(/\./g, '').replace(',', '.');
      const value = Number(digits);
      if (Number.isFinite(value) && value > 0) return value;
    }
    return null;
  }

  function formatMoney(value) {
    return 'R$ ' + value.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function formatPercent(value) {
    const sign = value > 0 ? '+' : '';
    return `${sign}${value.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}%`;
  }

  function removeDecreaseOutliers(points) {
    if (!points.length) return { points: [], ignored: 0 };

    const kept = [points[0]];
    let ignored = 0;

    points.slice(1).forEach(point => {
      const previous = kept[kept.length - 1];
      if (previous.rawValue > 0) {
        const change = (point.rawValue - previous.rawValue) / previous.rawValue;
        if (change < -0.10) {
          ignored += 1;
          return;
        }
      }
      kept.push(point);
    });

    return { points: kept, ignored };
  }

  function getVerbaValue(verba, statistic, period, className) {
    let dataset;
    if (verba === 'Vencimentos') {
      dataset = statistic === 'media' ? meanData : data;
    } else if (verba === 'Auxílio-alimentação') {
      dataset = statistic === 'media' ? alimentacaoMeanData : alimentacaoModeData;
    } else {
      dataset = statistic === 'media' ? saudeMeanData : saudeModeData;
    }

    const row = dataset.find(item =>
      `${item.year}_${item.month}` === period &&
      item.className === className
    );
    if (!row) return null;
    return parseMoney(statistic === 'media' ? row.mean : row.mode);
  }

  function showEdgeTooltip(event, title, subtitle, startLabel, endLabel, percent) {
    tooltip.innerHTML =
      `<strong>${title}</strong><br>` +
      `${subtitle}<br>` +
      `${startLabel} → ${endLabel}<br>` +
      `Variação: <strong>${formatPercent(percent)}</strong>`;
    tooltip.hidden = false;
    const rect = event.currentTarget.getBoundingClientRect();
    tooltip.style.left = `${Math.min(window.innerWidth - 290, rect.left + 8)}px`;
    tooltip.style.top = `${rect.top - 95}px`;
  }

  function formatIndex(value) {
    return value.toLocaleString('pt-BR', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1
    });
  }

  function parsePercent(text) {
    if (!text || text === '--') return null;
    const value = Number(String(text).replace('%', '').replace(',', '.').trim());
    return Number.isFinite(value) ? value / 100 : null;
  }

  function periodIndex(period) {
    const [year, month] = period.split('_').map(Number);
    return year * 12 + month - 1;
  }

  function inflationIndexFrom(basePeriod, targetPeriod) {
    if (!inflationData.size) return null;
    const baseIndex = periodIndex(basePeriod);
    const targetIndex = periodIndex(targetPeriod);
    if (targetIndex < baseIndex) return null;

    const cacheKey = `${basePeriod}|${targetPeriod}`;
    if (inflationIndexCache.has(cacheKey)) {
      return inflationIndexCache.get(cacheKey);
    }

    let index = 100;

    for (let cursor = baseIndex + 1; cursor <= targetIndex; cursor += 1) {
      const year = Math.floor(cursor / 12);
      const month = (cursor % 12) + 1;
      const rate = inflationData.get(year)?.get(month);
      if (rate !== null && rate !== undefined) index *= 1 + rate;
    }

    inflationIndexCache.set(cacheKey, index);
    return index;
  }

  function createOption(container, value, checked, disabled = false) {
    const label = document.createElement('label');
    label.className = 'mode-filter-option';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.value = value;
    input.checked = checked;
    input.disabled = disabled;
    input.addEventListener('change', render);
    label.append(input, document.createTextNode(value || '(sem classe/faixa)'));
    container.append(label);
  }

  function selectedValues(container) {
    return Array.from(container.querySelectorAll('input:checked'), input => input.value);
  }

  function setAll(container, checked) {
    container.querySelectorAll('input').forEach(input => {
      input.checked = checked;
    });
    render();
  }

  function svgElement(name, attributes = {}) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', name);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    return element;
  }

  function render() {
    inflationIndexCache = new Map();
    const selectedVerbas = selectedValues(verbasContainer);
    const selectedClasses = selectedValues(classesContainer);
    const statistic = document.querySelector('input[name="mode-stat"]:checked')?.value || 'moda';
    const chartTitle = document.querySelector('#mode-chart-title');
    if (chartTitle) {
      chartTitle.textContent = statistic === 'media'
        ? 'Evolução da média por ano e mês'
        : 'Evolução da moda por ano e mês';
    }
    chart.replaceChildren();
    legend.replaceChildren();
    tableBody.replaceChildren();

    if (!selectedVerbas.length || !selectedClasses.length) {
      status.textContent = 'Selecione ao menos uma verba e uma classe/faixa.';
      const message = svgElement('text', {
        x: 500,
        y: 220,
        'text-anchor': 'middle',
        'class': 'mode-chart-empty'
      });
      message.textContent = 'Nenhuma série selecionada';
      chart.append(message);
      return;
    }

    const periodSets = selectedVerbas.map(verba => {
      if (verba === 'Vencimentos') {
        return statistic === 'media'
          ? meanData.map(row => `${row.year}_${row.month}`)
          : data.map(row => `${row.year}_${row.month}`);
      }
      if (verba === 'Auxílio-alimentação') {
        return statistic === 'media'
          ? alimentacaoMeanData.map(row => `${row.year}_${row.month}`)
          : alimentacaoModeData.map(row => `${row.year}_${row.month}`);
      }
      return statistic === 'media'
        ? saudeMeanData.map(row => `${row.year}_${row.month}`)
        : saudeModeData.map(row => `${row.year}_${row.month}`);
    });
    const periods = Array.from(new Set(periodSets.flat())).sort((a, b) => a.localeCompare(b));
    const series = [];
    let ignoredOutliers = 0;

    selectedClasses.forEach(className => {
      const label = selectedVerbas.join(' + ');
      const points = periods.map(period => {
        let sum = 0;
        let hasValue = false;
        const [year, month] = period.split('_');
        selectedVerbas.forEach(verba => {
          const value = getVerbaValue(verba, statistic, period, className);
          if (value !== null) {
            sum += value;
            hasValue = true;
          }
        });
        if (!hasValue) return null;
        return {
          period,
          year,
          month,
          value: sum,
          rawValue: sum,
          statValue: formatMoney(sum)
        };
      }).filter(point => point !== null);

      const filtered = removeDecreaseOutliers(points);
      ignoredOutliers += filtered.ignored;

      if (filtered.points.length) {
        series.push({ verba: label, className, points: filtered.points });
      }
    });

    if (!series.length) {
      status.textContent = 'Não há dados para os filtros selecionados.';
      return;
    }

    series.forEach(item => {
      item.points.forEach(point => {
        point.rawValue = point.value;
      });
    });

    const salarioSeries = series;
    const salarioPeriods = new Set(
      salarioSeries.flatMap(item => item.points.map(point => point.period))
    );
    const inflationBasePeriod = salarioPeriods.size
      ? Array.from(salarioPeriods).sort((a, b) => a.localeCompare(b))[0]
      : null;
    const inflationBaseSalary = salarioSeries.length && salarioSeries[0].points.length
      ? salarioSeries[0].points[0].rawValue
      : null;
    const inflationPoints = inflationBasePeriod
      ? Array.from(salarioPeriods).sort((a, b) => a.localeCompare(b)).map(period => {
          const [year, month] = period.split('_');
          return {
            period,
            year,
            month,
            index: inflationIndexFrom(inflationBasePeriod, period),
            value: inflationBaseSalary !== null
              ? inflationBaseSalary * (inflationIndexFrom(inflationBasePeriod, period) / 100)
              : null
          };
        }).filter(point => point.value !== null)
      : [];

    const width = 1000;
    const height = 440;
    const margin = { top: 18, right: 28, bottom: 64, left: 92 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    const allValues = [
      ...series.flatMap(item => item.points.map(point => point.value)),
      ...inflationPoints.map(point => point.value)
    ];
    let minValue = Math.min(...allValues);
    let maxValue = Math.max(...allValues);
    if (minValue === maxValue) {
      minValue -= 1;
      maxValue += 1;
    } else {
      const padding = (maxValue - minValue) * 0.08;
      minValue = Math.max(0, minValue - padding);
      maxValue += padding;
    }

    const xByPeriod = new Map(periods.map((period, index) => [
      period,
      periods.length === 1
        ? margin.left + plotWidth / 2
        : margin.left + (index / (periods.length - 1)) * plotWidth
    ]));
    const y = value => margin.top + plotHeight - ((value - minValue) / (maxValue - minValue)) * plotHeight;

    const yTicks = 6;
    for (let i = 0; i <= yTicks; i += 1) {
      const value = minValue + ((maxValue - minValue) * i / yTicks);
      const yPosition = y(value);
      chart.append(svgElement('line', {
        x1: margin.left,
        y1: yPosition,
        x2: width - margin.right,
        y2: yPosition,
        class: 'mode-chart-grid'
      }));
      const label = svgElement('text', {
        x: margin.left - 10,
        y: yPosition + 4,
        'text-anchor': 'end',
        class: 'mode-chart-axis'
      });
      label.textContent = formatMoney(value);
      chart.append(label);
    }

    periods.forEach(period => {
      const x = xByPeriod.get(period);
      chart.append(svgElement('line', {
        x1: x,
        y1: margin.top,
        x2: x,
        y2: margin.top + plotHeight,
        class: 'mode-chart-grid'
      }));
      const [year, month] = period.split('_');
      const label = svgElement('text', {
        x,
        y: height - 38,
        'text-anchor': 'middle',
        class: 'mode-chart-axis'
      });
      label.textContent = `${month}/${year}`;
      chart.append(label);
    });

    const yTitle = svgElement('text', {
      x: 18,
      y: margin.top + plotHeight / 2,
      transform: `rotate(-90 18 ${margin.top + plotHeight / 2})`,
      'text-anchor': 'middle',
      class: 'mode-chart-label'
    });
    yTitle.textContent = 'Valor (R$)';
    chart.append(yTitle);

    if (inflationPoints.length) {
      const inflationCoordinates = inflationPoints
        .map(point => `${xByPeriod.get(point.period)},${y(point.value)}`)
        .join(' ');
      if (inflationPoints.length > 1) {
        chart.append(svgElement('polyline', {
          points: inflationCoordinates,
          class: 'mode-chart-inflation-line'
        }));
      }

      for (let index = 1; index < inflationPoints.length; index += 1) {
        const start = inflationPoints[index - 1];
        const end = inflationPoints[index];
        if (start.value === 0) continue;
        const percent = ((end.value - start.value) / start.value) * 100;
        const edge = svgElement('line', {
          x1: xByPeriod.get(start.period),
          y1: y(start.value),
          x2: xByPeriod.get(end.period),
          y2: y(end.value),
          class: 'mode-chart-edge',
          tabindex: '0',
          'aria-label': `Inflação acumulada de ${start.month}/${start.year} para ${end.month}/${end.year}: ${formatPercent(percent)}`
        });
        const show = event => showEdgeTooltip(
          event,
          'Inflação acumulada',
          `${start.month}/${start.year} → ${end.month}/${end.year}`,
          formatMoney(start.value),
          formatMoney(end.value),
          percent
        );
        edge.addEventListener('mouseenter', show);
        edge.addEventListener('focus', show);
        edge.addEventListener('mouseleave', () => { tooltip.hidden = true; });
        edge.addEventListener('blur', () => { tooltip.hidden = true; });
        chart.append(edge);
      }

      inflationPoints.forEach(point => {
        const circle = svgElement('circle', {
          cx: xByPeriod.get(point.period),
          cy: y(point.value),
          r: 5,
          class: 'mode-chart-inflation-point',
          tabindex: '0',
          'aria-label': `Inflação acumulada em ${point.month}/${point.year}: ${formatMoney(point.value)}`
        });
        const showTooltip = event => {
          tooltip.innerHTML = `<strong>${point.month}/${point.year}</strong><br>Inflação acumulada<br><strong>${formatMoney(point.value)}</strong>`;
          tooltip.hidden = false;
          const rect = event.currentTarget.getBoundingClientRect();
          tooltip.style.left = `${Math.min(window.innerWidth - 290, rect.left + 8)}px`;
          tooltip.style.top = `${rect.top - 95}px`;
        };
        circle.addEventListener('mouseenter', showTooltip);
        circle.addEventListener('focus', showTooltip);
        circle.addEventListener('mouseleave', () => { tooltip.hidden = true; });
        circle.addEventListener('blur', () => { tooltip.hidden = true; });
        chart.append(circle);
      });

      const inflationLegend = document.createElement('li');
      const inflationSwatch = document.createElement('span');
      inflationSwatch.className = 'mode-chart-legend-swatch';
      inflationSwatch.style.color = '#111827';
      const inflationLabel = document.createElement('span');
      inflationLabel.textContent = 'Inflação acumulada';
      inflationLegend.append(inflationSwatch, inflationLabel);
      legend.append(inflationLegend);
    }

    series.forEach((item, seriesIndex) => {
      const color = colors[seriesIndex % colors.length];
      const coordinates = item.points.map(point => `${xByPeriod.get(point.period)},${y(point.value)}`);
      if (coordinates.length > 1) {
        chart.append(svgElement('polyline', {
          points: coordinates.join(' '),
          class: 'mode-chart-line',
          stroke: color
        }));
      }

      for (let index = 1; index < item.points.length; index += 1) {
        const start = item.points[index - 1];
        const end = item.points[index];
        if (!start.rawValue || !end.rawValue) continue;
        const percent = ((end.rawValue - start.rawValue) / start.rawValue) * 100;
        const edge = svgElement('line', {
          x1: xByPeriod.get(start.period),
          y1: y(start.rawValue),
          x2: xByPeriod.get(end.period),
          y2: y(end.rawValue),
          class: 'mode-chart-edge',
          tabindex: '0',
          'aria-label': `${item.verba} ${item.className}, de ${start.month}/${start.year} para ${end.month}/${end.year}: ${formatPercent(percent)}`
        });
        const show = event => showEdgeTooltip(
          event,
          `${item.verba} — ${item.className}`,
          `${start.month}/${start.year} → ${end.month}/${end.year}`,
          formatMoney(start.rawValue),
          formatMoney(end.rawValue),
          percent
        );
        edge.addEventListener('mouseenter', show);
        edge.addEventListener('focus', show);
        edge.addEventListener('mouseleave', () => { tooltip.hidden = true; });
        edge.addEventListener('blur', () => { tooltip.hidden = true; });
        chart.append(edge);
      }

      item.points.forEach(point => {
        const circle = svgElement('circle', {
          cx: xByPeriod.get(point.period),
          cy: y(point.value),
          r: 5,
          class: 'mode-chart-point',
          stroke: color,
          tabindex: '0',
          'aria-label': `${point.month}/${point.year}: ${item.verba}, ${item.className}, ${formatMoney(point.rawValue)}`
        });

        const showTooltip = event => {
          const parts = item.verba.split(' + ');
          const details = parts.map(verba => {
            const modeValue = getVerbaValue(verba, 'moda', point.period, item.className);
            const meanValue = getVerbaValue(verba, 'media', point.period, item.className);
            return `${verba}<br>Moda: <strong>${modeValue !== null ? formatMoney(modeValue) : '(sem valor)'}</strong><br>Média: <strong>${meanValue !== null ? formatMoney(meanValue) : '(sem valor)'}</strong>`;
          }).join('<br>');
          tooltip.innerHTML =
            `<strong>${point.month}/${point.year}</strong><br>` +
            `${item.className || '(sem classe/faixa)'}<br>` +
            details;
          tooltip.hidden = false;
          const rect = event.currentTarget.getBoundingClientRect();
          tooltip.style.left = `${Math.min(window.innerWidth - 290, rect.left + 8)}px`;
          tooltip.style.top = `${rect.top - 95}px`;
        };
        circle.addEventListener('mouseenter', showTooltip);
        circle.addEventListener('focus', showTooltip);
        circle.addEventListener('mouseleave', () => { tooltip.hidden = true; });
        circle.addEventListener('blur', () => { tooltip.hidden = true; });
        chart.append(circle);

        const row = document.createElement('tr');
        row.innerHTML =
          `<td>${point.month}/${point.year}</td>` +
          `<td>${item.verba}</td>` +
          `<td>${item.className || '(sem classe/faixa)'}</td>` +
          `<td>${formatMoney(point.rawValue)}</td>`;
        tableBody.append(row);
      });

      const legendItem = document.createElement('li');
      const swatch = document.createElement('span');
      swatch.className = 'mode-chart-legend-swatch';
      swatch.style.color = color;
      const label = document.createElement('span');
      label.textContent = `${item.verba} — ${item.className || '(sem classe/faixa)'}`;
      legendItem.append(swatch, label);
      legend.append(legendItem);
    });

    status.textContent =
      `${series.length} série(s) • ${periods.length} período(s) • ` +
      `${tableBody.children.length} ponto(s)${ignoredOutliers ? ` • ${ignoredOutliers} outlier(s) ignorado(s)` : ''}`;
  }

  Promise.all([
    fetch(csvUrl).then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status} ao carregar dados de remuneração`);
      return response.text();
    }),
    fetch(meanCsvUrl).then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status} ao carregar médias de remuneração`);
      return response.text();
    }),
    fetch(alimentacaoModeCsvUrl).then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status} ao carregar moda da alimentação`);
      return response.text();
    }),
    fetch(alimentacaoMeanCsvUrl).then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status} ao carregar média da alimentação`);
      return response.text();
    }),
    fetch(saudeModeCsvUrl).then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status} ao carregar moda da saúde`);
      return response.text();
    }),
    fetch(saudeMeanCsvUrl).then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status} ao carregar média da saúde`);
      return response.text();
    }),
    fetch(inflationUrl).then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status} ao carregar índices de inflação`);
      return response.text();
    })
  ])
    .then(([modeText, meanText, alimentacaoModeText, alimentacaoMeanText, saudeModeText, saudeMeanText, inflationText]) => {
      const rows = parseCsv(modeText);
      const headers = rows.shift();
      if (headers[0]) headers[0] = headers[0].replace(/^\ufeff/, '');
      const indices = Object.fromEntries(headers.map((header, index) => [header, index]));

      data = rows.map(row => ({
        year: row[indices.Ano],
        month: row[indices['Mês']],
        className: row[indices['Classe/<br>Faixa']] || '',
        column: row[indices.Coluna],
        mode: row[indices.Moda],
        frequency: row[indices['Frequência da moda']]
      }));

      const meanRows = parseCsv(meanText);
      const meanHeaders = meanRows.shift();
      if (meanHeaders[0]) meanHeaders[0] = meanHeaders[0].replace(/^\ufeff/, '');
      const meanIndices = Object.fromEntries(meanHeaders.map((header, index) => [header, index]));
      meanData = meanRows.map(row => ({
        year: row[meanIndices.Ano],
        month: row[meanIndices['Mês']],
        className: row[meanIndices['Classe/<br>Faixa']] || '',
        column: row[meanIndices.Coluna],
        mean: row[meanIndices.Média]
      }));

      const parseIndemnMode = text => {
        const indemnRows = parseCsv(text);
        const indemnHeaders = indemnRows.shift();
        if (indemnHeaders[0]) indemnHeaders[0] = indemnHeaders[0].replace(/^\ufeff/, '');
        const indemnIndices = Object.fromEntries(indemnHeaders.map((header, index) => [header, index]));
        return indemnRows.map(row => ({
          year: row[indemnIndices.Ano],
          month: row[indemnIndices['Mês']],
          className: row[indemnIndices['Classe/<br>Faixa']] || '',
          column: row[indemnIndices.Verba],
          mode: row[indemnIndices.Moda]
        }));
      };

      const parseIndemnMean = text => {
        const indemnRows = parseCsv(text);
        const indemnHeaders = indemnRows.shift();
        if (indemnHeaders[0]) indemnHeaders[0] = indemnHeaders[0].replace(/^\ufeff/, '');
        const indemnIndices = Object.fromEntries(indemnHeaders.map((header, index) => [header, index]));
        return indemnRows.map(row => ({
          year: row[indemnIndices.Ano],
          month: row[indemnIndices['Mês']],
          className: row[indemnIndices['Classe/<br>Faixa']] || '',
          column: row[indemnIndices.Verba],
          mean: row[indemnIndices.Média]
        }));
      };

      alimentacaoModeData = parseIndemnMode(alimentacaoModeText);
      alimentacaoMeanData = parseIndemnMean(alimentacaoMeanText);
      saudeModeData = parseIndemnMode(saudeModeText);
      saudeMeanData = parseIndemnMean(saudeMeanText);

      const inflationRows = parseCsv(inflationText, ',');
      const inflationHeaders = inflationRows.shift();
      if (inflationHeaders[0]) inflationHeaders[0] = inflationHeaders[0].replace(/^\ufeff/, '');
      const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
      inflationData = new Map();

      inflationRows.forEach(row => {
        const year = Number(row[0]);
        if (!Number.isFinite(year)) return;
        const monthlyRates = new Map();
        monthNames.forEach((name, index) => {
          const columnIndex = inflationHeaders.indexOf(name);
          const rate = columnIndex >= 0 ? parsePercent(row[columnIndex]) : null;
          if (rate !== null) monthlyRates.set(index + 1, rate);
        });
        inflationData.set(year, monthlyRates);
      });

      const verbas = ['Vencimentos', 'Auxílio-alimentação', 'Auxílio-saúde'];
      const classes = Array.from(new Set(data.map(row => row.className)))
        .filter(className => /^(ACE|AGE)-/.test(className))
        .sort((a, b) => (a || '').localeCompare(b || ''));

      verbas.forEach(verba => createOption(verbasContainer, verba, verba === 'Vencimentos'));
      classes.forEach(className => createOption(classesContainer, className, className === 'ACE-10'));

      document.querySelector('#mode-verbas-all').addEventListener('click', () => setAll(verbasContainer, true));
      document.querySelector('#mode-verbas-none').addEventListener('click', () => setAll(verbasContainer, false));
      document.querySelector('#mode-classes-all').addEventListener('click', () => setAll(classesContainer, true));
      document.querySelector('#mode-classes-none').addEventListener('click', () => setAll(classesContainer, false));
      document.querySelectorAll('input[name="mode-stat"]').forEach(input => {
        input.addEventListener('change', render);
      });
      render();
    })
    .catch(error => {
      status.textContent = 'Não foi possível carregar o CSV consolidado.';
      chart.replaceChildren();
      const message = svgElement('text', {
        x: 500,
        y: 220,
        'text-anchor': 'middle',
        class: 'mode-chart-empty'
      });
      message.textContent = error.message;
      chart.append(message);
    });
})();

import Chart from 'chart.js/auto';

let charts = [];

export function renderCharts(rows, scale = 'linear') {
  destroyCharts();
  const labels = rows.map((row) => row.n);
  const common = chartOptions(scale);

  charts.push(new Chart(document.querySelector('#time-chart'), {
    type: 'line',
    data: { labels, datasets: [
      dataset('Força Bruta', rows.map((row) => row.bfTime.mean), '#2456c7'),
      dataset('KMP total', rows.map((row) => row.totalTime.mean), '#74816c')
    ] },
    options: { ...common, plugins: { ...common.plugins, tooltip: tooltip(' ms') } }
  }));

  charts.push(new Chart(document.querySelector('#comparisons-chart'), {
    type: 'line',
    data: { labels, datasets: [
      dataset('Força Bruta', rows.map((row) => row.bfComparisons), '#2456c7'),
      dataset('KMP (LPS + busca)', rows.map((row) => row.kmpComparisons), '#74816c')
    ] }, options: common
  }));

  charts.push(new Chart(document.querySelector('#speedup-chart'), {
    type: 'bar',
    data: { labels, datasets: [{
      label: 'Speedup BF / KMP', data: rows.map((row) => row.speedup),
      backgroundColor: '#9eaa94', borderColor: '#74816c', borderWidth: 1
    }] },
    options: { ...common, scales: { ...common.scales, y: { ...common.scales.y, type: 'linear', beginAtZero: true } }, plugins: { ...common.plugins, tooltip: tooltip('×') } }
  }));

  charts.push(new Chart(document.querySelector('#normalized-chart'), {
    type: 'line',
    data: { labels, datasets: [
      dataset('BF / primeiro ponto', normalize(rows.map((row) => row.bfComparisons)), '#2456c7'),
      dataset('KMP / primeiro ponto', normalize(rows.map((row) => row.kmpComparisons)), '#74816c')
    ] }, options: common
  }));
}

function dataset(label, data, color) {
  return { label, data, borderColor: color, backgroundColor: color, borderWidth: 2, pointRadius: 3, pointHoverRadius: 5, tension: .18 };
}

function chartOptions(scale) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: 'index' },
    plugins: {
      legend: { position: 'bottom', labels: { boxWidth: 9, boxHeight: 9, padding: 14, color: '#60635f', font: { size: 9 } } },
      tooltip: tooltip('')
    },
    scales: {
      x: { type: scale, grid: { color: '#eceee9' }, ticks: { color: '#777b76', font: { size: 9 } }, title: { display: true, text: 'tamanho do texto (n)', color: '#777b76', font: { size: 9 } } },
      y: { type: scale, beginAtZero: scale === 'linear', grid: { color: '#eceee9' }, ticks: { color: '#777b76', font: { size: 9 } } }
    }
  };
}

function tooltip(suffix) {
  return { callbacks: { label: (context) => `${context.dataset.label}: ${format(context.parsed.y)}${suffix}` } };
}

function normalize(values) {
  const baseline = Math.max(1, values[0] ?? 1);
  return values.map((value) => value / baseline);
}

function format(value) {
  if (value == null) return 'medição não confiável';
  if (Math.abs(value) >= 1000) return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(value);
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 4 }).format(value);
}

function destroyCharts() {
  charts.forEach((chart) => chart.destroy());
  charts = [];
}

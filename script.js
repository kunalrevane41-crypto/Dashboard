const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const YEARS = [2022, 2023, 2024, 2025, 2026];

// Sample data: data[year] is a list of 12 monthly unit counts
const data = {};
YEARS.forEach((year, y) => {
  data[year] = MONTHS.map((_, m) =>
    8000 + y * 900 + ((m * 37 + y * 53) % 11) * 350 + (m >= 9 ? 2500 : 0)
  );
});

const $ = id => document.getElementById(id);
const format = n => n.toLocaleString('en-IN');
const total = year => data[year].reduce((a, b) => a + b, 0);

// Updates the percentage text and adds green/red styling
function updateChangeBadge(elementId, now, before, period) {
  const el = $(elementId);
  el.className = 'stat-badge';

  if (!before) {
    el.textContent = `No earlier ${period} to compare`;
    return;
  }

  const percent = ((now - before) / before) * 100;
  const isUp = percent >= 0;
  el.textContent = `${isUp ? '▲ Up' : '▼ Down'} ${Math.abs(percent).toFixed(1)}% vs previous ${period}`;
  el.classList.add(isUp ? 'up' : 'down');
}

// Draws a clickable bar chart
function drawChart(id, labels, values, selected, onPick) {
  const max = Math.max(...values);
  $(id).replaceChildren(...values.map((value, i) => {
    const button = document.createElement('button');
    button.setAttribute('aria-pressed', i === selected);
    button.innerHTML = `
      <span class="value">${(value / 1000).toFixed(1)}k</span>
      <i style="height:${(value / max) * 175}px"></i>
      <span>${labels[i]}</span>
    `;
    button.onclick = () => onPick(i);
    return button;
  }));
}

// Updates everything on the page
function render() {
  const year = Number($('year').value);
  const month = Number($('month').value);
  const sold = data[year][month];
  const previous = month > 0 ? data[year][month - 1] : data[year - 1]?.[11];

  $('monthLabel').textContent = `Phones sold in ${MONTHS[month]} ${year}`;
  $('monthSales').textContent = format(sold);
  updateChangeBadge('monthChange', sold, previous, 'month');

  $('yearLabel').textContent = `Phones sold in ${year}`;
  $('yearSales').textContent = format(total(year));
  updateChangeBadge('yearChange', total(year), data[year - 1] && total(year - 1), 'year');

  $('monthTitle').textContent = `Phones sold per month in ${year}`;
  drawChart('monthChart', MONTHS, data[year], month, i => {
    $('month').value = i;
    render();
  });
  drawChart('yearChart', YEARS, YEARS.map(total), YEARS.indexOf(year), i => {
    $('year').value = YEARS[i];
    render();
  });
}

// Populate dropdowns and start
YEARS.forEach(y => $('year').add(new Option(y, y)));
MONTHS.forEach((m, i) => $('month').add(new Option(m, i)));
$('year').value = 2026;
$('month').value = 11;
$('year').onchange = render;
$('month').onchange = render;
render();
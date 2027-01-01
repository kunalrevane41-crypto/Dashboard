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

// Draws a clickable bar chart. Buttons are reused, so bars animate and keyboard focus stays.
// "earlier" is optional: faded bars showing the same months one year before.
function drawChart(id, labels, values, selected, onPick, earlier) {
  const chart = $(id);
  const max = Math.max(...values, ...(earlier || []));

  if (chart.children.length !== values.length) {
    chart.replaceChildren(...values.map(() => {
      const button = document.createElement('button');
      button.innerHTML = '<span class="value"></span><span class="bars"><b></b><i></i></span><span class="name"></span>';
      return button;
    }));
  }

  values.forEach((value, i) => {
    const button = chart.children[i];
    const before = earlier ? earlier[i] : 0;
    const height = n => `${(n / max) * 175}px`;

    button.setAttribute('aria-pressed', i === selected);
    button.title = `${labels[i]}: ${format(value)}` + (before ? ` (year before: ${format(before)})` : '');
    button.querySelector('.value').textContent = `${(value / 1000).toFixed(1)}k`;
    button.querySelector('.name').textContent = labels[i];
    button.querySelector('.bars').style.height = height(Math.max(value, before));
    button.querySelector('i').style.height = height(value);
    button.querySelector('b').style.height = height(before);
    button.onclick = () => onPick(i);
  });
}

// Writes a plain-English summary of the selected year and month
function updateInsight(year, month) {
  const values = data[year];
  const best = values.indexOf(Math.max(...values));
  const above = (values[best] / (total(year) / 12) - 1) * 100;
  let text = `${MONTHS[best]} was the best month of ${year}, ${above.toFixed(0)}% above the monthly average.`;

  const before = data[year - 1]?.[month];
  if (before) {
    const change = (values[month] / before - 1) * 100;
    text += ` ${MONTHS[month]} ${year} was ${change >= 0 ? 'up' : 'down'} ${Math.abs(change).toFixed(1)}% on ${MONTHS[month]} ${year - 1}.`;
  }
  $('insight').textContent = text;
  $('legend').textContent = data[year - 1]
    ? `Solid bars: ${year}. Faded bars: ${year - 1}.`
    : `No ${year - 1} data to compare.`;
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
  }, data[year - 1]);
  updateInsight(year, month);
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

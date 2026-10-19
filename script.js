const tabs = document.getElementById('tabs');
const fromValue = document.getElementById('fromValue');
const toValue = document.getElementById('toValue');
const fromUnit = document.getElementById('fromUnit');
const toUnit = document.getElementById('toUnit');
const swap = document.getElementById('swap');
const note = document.getElementById('note');

const CATEGORIES = {
  length: {
    base: 'metre',
    units: {
      'metre (m)': 1,
      'kilometre (km)': 1000,
      'centimetre (cm)': 0.01,
      'millimetre (mm)': 0.001,
      'mile (mi)': 1609.344,
      'yard (yd)': 0.9144,
      'foot (ft)': 0.3048,
      'inch (in)': 0.0254,
    },
  },
  mass: {
    base: 'kilogram',
    units: {
      'kilogram (kg)': 1,
      'gram (g)': 0.001,
      'milligram (mg)': 0.000001,
      'tonne (t)': 1000,
      'pound (lb)': 0.45359237,
      'ounce (oz)': 0.028349523125,
      'stone (st)': 6.35029318,
    },
  },
  temperature: {
    base: 'celsius',
    units: {
      'Celsius (°C)': 'C',
      'Fahrenheit (°F)': 'F',
      'Kelvin (K)': 'K',
    },
  },
  volume: {
    base: 'litre',
    units: {
      'litre (L)': 1,
      'millilitre (mL)': 0.001,
      'cubic metre (m³)': 1000,
      'US gallon (gal)': 3.785411784,
      'US quart (qt)': 0.946352946,
      'US pint (pt)': 0.473176473,
      'US cup': 0.2365882365,
      'fluid ounce (fl oz)': 0.0295735295625,
    },
  },
  time: {
    base: 'second',
    units: {
      'second (s)': 1,
      'minute (min)': 60,
      'hour (h)': 3600,
      'day (d)': 86400,
      'week (wk)': 604800,
    },
  },
};

let category = 'length';

function toBase(value, unit) {
  if (category === 'temperature') {
    const scale = unit.charAt(0);
    if (scale === 'C') return value;
    if (scale === 'F') return (value - 32) * 5 / 9;
    return value - 273.15;
  }
  return value * CATEGORIES[category].units[unit];
}

function fromBase(value, unit) {
  if (category === 'temperature') {
    const scale = unit.charAt(0);
    if (scale === 'C') return value;
    if (scale === 'F') return value * 9 / 5 + 32;
    return value + 273.15;
  }
  return value / CATEGORIES[category].units[unit];
}

function format(value) {
  if (!Number.isFinite(value)) return '';
  if (value !== 0 && (Math.abs(value) < 0.0001 || Math.abs(value) >= 1e12)) {
    return value.toExponential(4);
  }
  return String(Number(value.toPrecision(9)));
}

function fillUnits(keepSelection) {
  const units = Object.keys(CATEGORIES[category].units);
  const previousFrom = keepSelection ? fromUnit.value : null;
  const previousTo = keepSelection ? toUnit.value : null;

  [fromUnit, toUnit].forEach((select) => {
    select.innerHTML = '';
    units.forEach((unit) => {
      const option = document.createElement('option');
      option.value = unit;
      option.textContent = unit;
      select.appendChild(option);
    });
  });

  if (keepSelection && units.includes(previousFrom)) fromUnit.value = previousFrom;
  if (keepSelection && units.includes(previousTo)) toUnit.value = previousTo;

  if (fromUnit.value === toUnit.value) {
    toUnit.selectedIndex = units.length > 1 ? 1 : 0;
  }

  fromValue.value = category === 'temperature' ? '0' : '1';
  convert();
}

function convert() {
  const value = parseFloat(fromValue.value);

  if (!Number.isFinite(value)) {
    toValue.value = '';
    note.textContent = 'Enter a number to convert.';
    return;
  }

  const result = fromBase(toBase(value, fromUnit.value), toUnit.value);
  toValue.value = format(result);
  note.textContent = `${format(value)} ${fromUnit.value} = ${format(result)} ${toUnit.value}`;
}

tabs.addEventListener('click', (event) => {
  const tab = event.target.closest('.tab');
  if (!tab || tab.dataset.cat === category) return;

  category = tab.dataset.cat;
  tabs.querySelectorAll('.tab').forEach((item) => {
    item.classList.toggle('is-active', item === tab);
  });
  fillUnits(false);
});

fromValue.addEventListener('input', convert);
fromUnit.addEventListener('change', convert);
toUnit.addEventListener('change', convert);

swap.addEventListener('click', () => {
  const unitA = fromUnit.value;
  const unitB = toUnit.value;
  fromUnit.value = unitB;
  toUnit.value = unitA;

  const converted = parseFloat(toValue.value);
  if (Number.isFinite(converted)) fromValue.value = format(converted);
  convert();
});

fillUnits(false);

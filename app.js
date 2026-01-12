const API_BASE = "https://www.hvakosterstrommen.no/api/v1/prices";
const STORAGE_PREFIX = "yff:price";

const form = document.getElementById("price-form");
const regionSelect = document.getElementById("region");
const dateInput = document.getElementById("date");
const languageSelect = document.getElementById("language");
const statusEl = document.getElementById("status");
const tableBody = document.getElementById("price-table");
const metricsEl = document.getElementById("metrics");
const barsEl = document.getElementById("bars");
const recommendationsEl = document.getElementById("recommendations");
const historyEl = document.getElementById("history");
const statRegion = document.getElementById("stat-region");
const statAverage = document.getElementById("stat-average");
const statWindow = document.getElementById("stat-window");
const greenInfo = document.getElementById("green-info");
const scenariosEl = document.getElementById("scenarios");
const quickGlance = document.getElementById("quick-glance");
const calcForm = document.getElementById("calc-form");
const usageInput = document.getElementById("usage");
const calcMode = document.getElementById("calc-mode");
const calcResult = document.getElementById("calc-result");
const snakeToggle = document.getElementById("snake-toggle");
const snakeModal = document.getElementById("snake-modal");
const snakeClose = document.getElementById("snake-close");
const snakeHint = document.getElementById("snake-hint");
const snakeCanvas = document.getElementById("snake-canvas");

let currentLocale = "ru-RU";
let currentLang = "ru";
let formatter = new Intl.NumberFormat(currentLocale, {
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
});

let latestRows = null;
let latestAnalytics = null;

const translations = {
  ru: {
    eyebrow: "Норвегия · реальная цена",
    heroTitle: "Электричество сегодня: цифры, паттерны, выгода",
    heroLead:
      "Сервис подтягивает почасовые цены из открытого API, сохраняет историю и показывает, когда выгоднее потреблять или покупать энергию.",
    statRegionLabel: "Область",
    statAverageLabel: "Средняя цена",
    statWindowLabel: "Лучшая 3-ч. зона",
    dataTitle: "Данные",
    languageLabel: "Язык",
    regionLabel: "Регион",
    dateLabel: "Дата",
    loadButton: "Загрузить цены",
    statusIdle: "Выберите дату и регион.",
    statusLoading: "Загружаю цены...",
    statusSuccess: "Данные за {date} сохранены локально.",
    statusDateChanged: "Дату обновили, нажмите «Загрузить цены».",
    statusError: "Не удалось получить данные. Проверьте дату или сеть.",
    statusNeedDate: "Нужно выбрать дату.",
    analyticsTitle: "Аналитика дня",
    greenTitle: "Зеленая энергия",
    greenNoData: "Загрузите цены, чтобы показать зеленые окна.",
    greenSummary:
      "Низкая цена часто совпадает с высокой долей ВИЭ в генерации. Сегодня выгодные и условно «зеленые» часы: {hours}. Лучшее окно: {window}.",
    scenariosTitle: "Сценарии потребления",
    scenariosNoData: "Загрузите цены, чтобы предложить сценарии.",
    scenarioLaundry: "Стирка / посудомойка",
    scenarioLaundryHint: "2–3 часа",
    scenarioEv: "Зарядка EV",
    scenarioEvHint: "4–6 часов",
    scenarioHeating: "Подогрев воды / бойлер",
    scenarioHeatingHint: "2 часа",
    quickTitle: "Быстрый обзор",
    quickNoData: "Загрузите цены, чтобы заполнить обзор.",
    quickCheapest: "Самый дешевый час",
    quickPriciest: "Самый дорогой час",
    quickSpread: "Размах цен",
    quickVolatility: "Волатильность",
    chartTitle: "Почасовой профиль",
    tableTitle: "Таблица цен",
    tableHour: "Час",
    tablePrice: "NOK / kWh",
    tableCategory: "Категория",
    calcTitle: "Расчет стоимости",
    calcUsageLabel: "Потребление (kWh)",
    calcModeLabel: "Тариф",
    calcModeAvg: "Средняя цена дня",
    calcModeBest: "Лучшее 3-ч окно",
    calcModeWorst: "Пиковые часы",
    calcButton: "Посчитать",
    calcHint: "Введите потребление и выберите режим.",
    calcNoData: "Сначала загрузите цены.",
    calcResult: "Оценка: {cost}",
    historyTitle: "Локальная история",
    footerSource: "Источник данных: hvakosterstrommen.no",
    metricAverage: "Средняя цена",
    metricMin: "Минимум",
    metricMax: "Максимум",
    metricBestWindow: "Лучшее 3-ч. окно",
    recommendWhen: "Когда выгодно",
    recommendCheap: "самые дешевые часы — {hours}.",
    recommendWindow: "Лучшее окно для потребления: {window}.",
    recommendPricey: "Дорогие часы: {hours} — лучше перенести нагрузку.",
    badgeLow: "выгодно",
    badgeMid: "норма",
    badgeHigh: "дорого",
    historyEmpty: "История пуста. Загрузите цены, чтобы сохранить данные.",
    snakeHint: "Управление: стрелки. Старт: пробел.",
  },
  en: {
    eyebrow: "Norway · live price",
    heroTitle: "Electricity today: numbers, patterns, savings",
    heroLead:
      "The service pulls hourly prices from the public API, stores the history, and highlights the best times to consume or buy energy.",
    statRegionLabel: "Region",
    statAverageLabel: "Average price",
    statWindowLabel: "Best 3-hour window",
    dataTitle: "Data",
    languageLabel: "Language",
    regionLabel: "Region",
    dateLabel: "Date",
    loadButton: "Load prices",
    statusIdle: "Pick a date and region.",
    statusLoading: "Loading prices...",
    statusSuccess: "Data for {date} saved locally.",
    statusDateChanged: "Date changed, click “Load prices”.",
    statusError: "Failed to fetch data. Check the date or network.",
    statusNeedDate: "Date is required.",
    analyticsTitle: "Daily analytics",
    greenTitle: "Green energy",
    greenNoData: "Load prices to show green windows.",
    greenSummary:
      "Lower prices often match higher renewable output. Today’s favorable (\"green\") hours: {hours}. Best window: {window}.",
    scenariosTitle: "Usage scenarios",
    scenariosNoData: "Load prices to generate scenarios.",
    scenarioLaundry: "Laundry / dishwasher",
    scenarioLaundryHint: "2–3 hours",
    scenarioEv: "EV charging",
    scenarioEvHint: "4–6 hours",
    scenarioHeating: "Water heating / boiler",
    scenarioHeatingHint: "2 hours",
    quickTitle: "Quick glance",
    quickNoData: "Load prices to fill the overview.",
    quickCheapest: "Cheapest hour",
    quickPriciest: "Priciest hour",
    quickSpread: "Price spread",
    quickVolatility: "Volatility",
    chartTitle: "Hourly profile",
    tableTitle: "Price table",
    tableHour: "Hour",
    tablePrice: "NOK / kWh",
    tableCategory: "Category",
    calcTitle: "Cost estimate",
    calcUsageLabel: "Consumption (kWh)",
    calcModeLabel: "Tariff",
    calcModeAvg: "Daily average",
    calcModeBest: "Best 3-hour window",
    calcModeWorst: "Peak hours",
    calcButton: "Calculate",
    calcHint: "Enter usage and select a mode.",
    calcNoData: "Load prices first.",
    calcResult: "Estimate: {cost}",
    historyTitle: "Local history",
    footerSource: "Data source: hvakosterstrommen.no",
    metricAverage: "Average price",
    metricMin: "Minimum",
    metricMax: "Maximum",
    metricBestWindow: "Best 3-hour window",
    recommendWhen: "Best times",
    recommendCheap: "cheapest hours — {hours}.",
    recommendWindow: "Best consumption window: {window}.",
    recommendPricey: "Expensive hours: {hours} — shift load if possible.",
    badgeLow: "low",
    badgeMid: "normal",
    badgeHigh: "high",
    historyEmpty: "History is empty. Load prices to save data.",
    snakeHint: "Controls: arrows. Start: space.",
  },
  no: {
    eyebrow: "Norge · live pris",
    heroTitle: "Strøm i dag: tall, mønstre, besparelse",
    heroLead:
      "Tjenesten henter timepriser fra et offentlig API, lagrer historikk og viser når det lønner seg å bruke eller kjøpe strøm.",
    statRegionLabel: "Region",
    statAverageLabel: "Snittpris",
    statWindowLabel: "Beste 3-timers vindu",
    dataTitle: "Data",
    languageLabel: "Språk",
    regionLabel: "Region",
    dateLabel: "Dato",
    loadButton: "Hent priser",
    statusIdle: "Velg dato og region.",
    statusLoading: "Henter priser...",
    statusSuccess: "Data for {date} lagret lokalt.",
    statusDateChanged: "Dato endret, trykk “Hent priser”.",
    statusError: "Kunne ikke hente data. Sjekk dato eller nettverk.",
    statusNeedDate: "Dato må velges.",
    analyticsTitle: "Dagsanalyse",
    greenTitle: "Grønn energi",
    greenNoData: "Hent priser for å vise grønne vinduer.",
    greenSummary:
      "Lavere pris henger ofte sammen med høyere andel fornybar energi. Dagens gunstige («grønne») timer: {hours}. Beste vindu: {window}.",
    scenariosTitle: "Forbruksscenarier",
    scenariosNoData: "Hent priser for å lage scenarier.",
    scenarioLaundry: "Klesvask / oppvask",
    scenarioLaundryHint: "2–3 timer",
    scenarioEv: "Elbillading",
    scenarioEvHint: "4–6 timer",
    scenarioHeating: "Varmtvann / bereder",
    scenarioHeatingHint: "2 timer",
    quickTitle: "Rask oversikt",
    quickNoData: "Hent priser for å fylle oversikten.",
    quickCheapest: "Billigste time",
    quickPriciest: "Dyreste time",
    quickSpread: "Prisforskjell",
    quickVolatility: "Volatilitet",
    chartTitle: "Timeprofil",
    tableTitle: "Pristabell",
    tableHour: "Time",
    tablePrice: "NOK / kWh",
    tableCategory: "Kategori",
    calcTitle: "Kostnadsestimat",
    calcUsageLabel: "Forbruk (kWh)",
    calcModeLabel: "Tariff",
    calcModeAvg: "Dagsnitt",
    calcModeBest: "Beste 3-timers vindu",
    calcModeWorst: "Dyreste timer",
    calcButton: "Beregn",
    calcHint: "Skriv inn forbruk og velg modus.",
    calcNoData: "Hent priser først.",
    calcResult: "Estimert: {cost}",
    historyTitle: "Lokal historikk",
    footerSource: "Datakilde: hvakosterstrommen.no",
    metricAverage: "Snittpris",
    metricMin: "Minimum",
    metricMax: "Maksimum",
    metricBestWindow: "Beste 3-timers vindu",
    recommendWhen: "Når det lønner seg",
    recommendCheap: "billigste timer — {hours}.",
    recommendWindow: "Beste forbruksvindu: {window}.",
    recommendPricey: "Dyre timer: {hours} — flytt forbruk om mulig.",
    badgeLow: "gunstig",
    badgeMid: "normal",
    badgeHigh: "dyrt",
    historyEmpty: "Historikken er tom. Hent priser for å lagre data.",
    snakeHint: "Styring: piltaster. Start: mellomrom.",
  },
};

function getOsloDateString() {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Oslo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return fmt.format(new Date());
}

function toApiPath(dateString, region) {
  const [year, month, day] = dateString.split("-");
  return `${API_BASE}/${year}/${month}-${day}_${region}.json`;
}

function storageKey(dateString, region) {
  return `${STORAGE_PREFIX}:${region}:${dateString}`;
}

function setStatus(message, kind = "info") {
  statusEl.textContent = message;
  statusEl.dataset.kind = kind;
}

function classifyPrice(price, avg) {
  if (price <= avg * 0.85) return "low";
  if (price >= avg * 1.15) return "high";
  return "mid";
}

function hourLabel(dateIso) {
  const date = new Date(dateIso);
  return date.toLocaleTimeString(currentLocale, { hour: "2-digit", minute: "2-digit" });
}

function formatNok(price) {
  return `${formatter.format(price)} NOK`;
}

function formatPercent(value) {
  const percent = new Intl.NumberFormat(currentLocale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  });
  return `${percent.format(value)}%`;
}

function computeAnalytics(rows) {
  const prices = rows.map((row) => row.NOK_per_kWh);
  const total = prices.reduce((sum, value) => sum + value, 0);
  const avg = total / prices.length;
  const min = Math.min(...prices);
  const max = Math.max(...prices);

  let bestWindow = { start: 0, avg: Infinity };
  for (let i = 0; i <= prices.length - 3; i += 1) {
    const slice = prices.slice(i, i + 3);
    const windowAvg = slice.reduce((sum, value) => sum + value, 0) / slice.length;
    if (windowAvg < bestWindow.avg) {
      bestWindow = { start: i, avg: windowAvg };
    }
  }

  const sorted = prices
    .map((price, index) => ({ price, index }))
    .sort((a, b) => a.price - b.price);

  const greenCount = Math.max(4, Math.round(prices.length * 0.25));

  return {
    avg,
    min,
    max,
    bestWindow,
    cheapestHours: sorted.slice(0, 3),
    priciestHours: sorted.slice(-3).reverse(),
    greenHours: sorted.slice(0, greenCount),
  };
}

function renderMetrics(analytics, rows) {
  const metrics = [
    { label: t("metricAverage"), value: formatNok(analytics.avg) },
    { label: t("metricMin"), value: formatNok(analytics.min) },
    { label: t("metricMax"), value: formatNok(analytics.max) },
    {
      label: t("metricBestWindow"),
      value: `${hourLabel(rows[analytics.bestWindow.start].time_start)}–${hourLabel(
        rows[analytics.bestWindow.start + 2].time_end
      )}`,
    },
  ];

  metricsEl.innerHTML = metrics
    .map(
      (metric) =>
        `<div class="metric"><div>${metric.label}</div><span>${metric.value}</span></div>`
    )
    .join("");
}

function renderRecommendations(analytics, rows) {
  const cheapList = analytics.cheapestHours
    .map((item) => hourLabel(rows[item.index].time_start))
    .join(", ");
  const priceyList = analytics.priciestHours
    .map((item) => hourLabel(rows[item.index].time_start))
    .join(", ");

  recommendationsEl.innerHTML = `
    <strong>${t("recommendWhen")}:</strong> ${t("recommendCheap", { hours: cheapList })}<br />
    <strong>${t("recommendWindow", {
      window: `${hourLabel(rows[analytics.bestWindow.start].time_start)}–${hourLabel(
        rows[analytics.bestWindow.start + 2].time_end
      )}`,
    })}</strong>
    <br /><strong>${t("recommendPricey", { hours: priceyList })}</strong>
  `;
}

function bestWindowForLength(prices, length) {
  let best = { start: 0, avg: Infinity };
  for (let i = 0; i <= prices.length - length; i += 1) {
    const slice = prices.slice(i, i + length);
    const windowAvg = slice.reduce((sum, value) => sum + value, 0) / slice.length;
    if (windowAvg < best.avg) {
      best = { start: i, avg: windowAvg, length };
    }
  }
  return best;
}

function formatWindow(rows, start, length) {
  const endIndex = start + length - 1;
  return `${hourLabel(rows[start].time_start)}–${hourLabel(rows[endIndex].time_end)}`;
}

function renderGreenInfo(analytics, rows) {
  if (!analytics || !rows) {
    greenInfo.textContent = t("greenNoData");
    return;
  }
  const greenHours = analytics.greenHours
    .map((item) => hourLabel(rows[item.index].time_start))
    .join(", ");
  const window = formatWindow(rows, analytics.bestWindow.start, 3);
  greenInfo.textContent = t("greenSummary", { hours: greenHours, window });
}

function renderScenarios(analytics, rows) {
  if (!analytics || !rows) {
    scenariosEl.textContent = t("scenariosNoData");
    return;
  }
  const prices = rows.map((row) => row.NOK_per_kWh);
  const laundry = bestWindowForLength(prices, 3);
  const heating = bestWindowForLength(prices, 2);
  const ev = bestWindowForLength(prices, 6);
  const items = [
    {
      title: t("scenarioLaundry"),
      hint: t("scenarioLaundryHint"),
      window: formatWindow(rows, laundry.start, laundry.length),
    },
    {
      title: t("scenarioHeating"),
      hint: t("scenarioHeatingHint"),
      window: formatWindow(rows, heating.start, heating.length),
    },
    {
      title: t("scenarioEv"),
      hint: t("scenarioEvHint"),
      window: formatWindow(rows, ev.start, ev.length),
    },
  ];
  scenariosEl.innerHTML = items
    .map(
      (item) => `
        <div class="scenario-item">
          <div><strong>${item.title}</strong><div class="hint">${item.hint}</div></div>
          <div>${item.window}</div>
        </div>
      `
    )
    .join("");
}

function renderQuickGlance(analytics, rows) {
  if (!analytics || !rows) {
    quickGlance.textContent = t("quickNoData");
    return;
  }
  const cheapest = analytics.cheapestHours[0];
  const priciest = analytics.priciestHours[0];
  const spread = analytics.max - analytics.min;
  const volatility = analytics.avg ? (spread / analytics.avg) * 100 : 0;
  quickGlance.innerHTML = [
    {
      label: t("quickCheapest"),
      value: `${hourLabel(rows[cheapest.index].time_start)} · ${formatNok(cheapest.price)}`,
    },
    {
      label: t("quickPriciest"),
      value: `${hourLabel(rows[priciest.index].time_start)} · ${formatNok(priciest.price)}`,
    },
    {
      label: t("quickSpread"),
      value: formatNok(spread),
    },
    {
      label: t("quickVolatility"),
      value: formatPercent(volatility),
    },
  ]
    .map(
      (item) => `
      <div class="quick__item">
        <div>${item.label}</div>
        <span>${item.value}</span>
      </div>
    `
    )
    .join("");
}

function renderTable(rows, avg) {
  tableBody.innerHTML = rows
    .map((row) => {
      const level = classifyPrice(row.NOK_per_kWh, avg);
      return `
        <tr>
          <td>${hourLabel(row.time_start)}–${hourLabel(row.time_end)}</td>
          <td>${formatNok(row.NOK_per_kWh)}</td>
          <td><span class="badge ${level}">${
            level === "low" ? t("badgeLow") : level === "high" ? t("badgeHigh") : t("badgeMid")
          }</span></td>
        </tr>
      `;
    })
    .join("");
}

function renderBars(rows, avg) {
  const max = Math.max(...rows.map((row) => row.NOK_per_kWh));
  barsEl.innerHTML = rows
    .map((row, index) => {
      const height = (row.NOK_per_kWh / max) * 100;
      const level = classifyPrice(row.NOK_per_kWh, avg);
      return `
        <div class="bar" data-level="${level}" style="height: ${height}%">
          <span>${index}</span>
        </div>
      `;
    })
    .join("");
}

function renderHistory() {
  const keys = Object.keys(localStorage).filter((key) => key.startsWith(STORAGE_PREFIX));
  if (!keys.length) {
    historyEl.innerHTML = t("historyEmpty");
    return;
  }

  const items = keys
    .map((key) => {
      const [_, region, dateString] = key.split(":");
      const data = JSON.parse(localStorage.getItem(key));
      const avg = data.reduce((sum, row) => sum + row.NOK_per_kWh, 0) / data.length;
      return { key, region, dateString, avg };
    })
    .sort((a, b) => a.dateString.localeCompare(b.dateString));

  historyEl.innerHTML = items
    .map(
      (item) => `
      <div class="history__item">
        <div>${item.dateString} · ${item.region}</div>
        <div>${formatNok(item.avg)}</div>
      </div>
    `
    )
    .join("");
}

async function fetchPrices(dateString, region) {
  const url = toApiPath(dateString, region);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }
  return response.json();
}

function hydrateUI(rows, dateString, region) {
  const analytics = computeAnalytics(rows);
  latestRows = rows;
  latestAnalytics = analytics;
  renderMetrics(analytics, rows);
  renderRecommendations(analytics, rows);
  renderGreenInfo(analytics, rows);
  renderScenarios(analytics, rows);
  renderQuickGlance(analytics, rows);
  renderTable(rows, analytics.avg);
  renderBars(rows, analytics.avg);
  statRegion.textContent = region;
  statAverage.textContent = formatNok(analytics.avg);
  statWindow.textContent = `${hourLabel(
    rows[analytics.bestWindow.start].time_start
  )}–${hourLabel(rows[analytics.bestWindow.start + 2].time_end)}`;
  renderHistory();
  setStatus(t("statusSuccess", { date: dateString }), "success");
}

function loadFromStorage(dateString, region) {
  const key = storageKey(dateString, region);
  const stored = localStorage.getItem(key);
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch (error) {
    return null;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const region = regionSelect.value;
  const dateString = dateInput.value;

  if (!dateString) {
    setStatus(t("statusNeedDate"), "error");
    return;
  }

  setStatus(t("statusLoading"), "loading");
  try {
    const rows = await fetchPrices(dateString, region);
    localStorage.setItem(storageKey(dateString, region), JSON.stringify(rows));
    hydrateUI(rows, dateString, region);
  } catch (error) {
    setStatus(t("statusError"), "error");
  }
});

function bootstrap() {
  const today = getOsloDateString();
  dateInput.value = today;
  const region = regionSelect.value;
  statRegion.textContent = region;

  const cached = loadFromStorage(today, region);
  if (cached) {
    hydrateUI(cached, today, region);
    return;
  }
  renderHistory();
}

regionSelect.addEventListener("change", () => {
  statRegion.textContent = regionSelect.value;
});

dateInput.addEventListener("change", () => {
  setStatus(t("statusDateChanged"), "info");
});

bootstrap();

function t(key, vars = {}) {
  const table = translations[currentLang] || translations.ru;
  const phrase = table[key] || translations.ru[key] || key;
  return Object.keys(vars).reduce(
    (result, entry) => result.replace(`{${entry}}`, vars[entry]),
    phrase
  );
}

function applyTranslations() {
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.getAttribute("data-i18n");
    node.textContent = t(key);
  });
  setStatus(t("statusIdle"));
  snakeHint.textContent = t("snakeHint");
  calcResult.textContent = t("calcHint");
  greenInfo.textContent = t("greenNoData");
  scenariosEl.textContent = t("scenariosNoData");
  quickGlance.textContent = t("quickNoData");
}

function setLanguage(lang) {
  currentLang = lang;
  currentLocale = lang === "en" ? "en-GB" : lang === "no" ? "no-NO" : "ru-RU";
  formatter = new Intl.NumberFormat(currentLocale, {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  });
  applyTranslations();
  if (latestRows) {
    hydrateUI(latestRows, dateInput.value, regionSelect.value);
  } else {
    renderHistory();
  }
}

languageSelect.addEventListener("change", () => {
  setLanguage(languageSelect.value);
});

calcForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!latestRows || !latestAnalytics) {
    calcResult.textContent = t("calcNoData");
    return;
  }
  const usage = Number.parseFloat(usageInput.value);
  if (!usage || usage <= 0) {
    calcResult.textContent = t("calcHint");
    return;
  }
  let price = latestAnalytics.avg;
  if (calcMode.value === "best") {
    price = latestAnalytics.bestWindow.avg;
  } else if (calcMode.value === "worst") {
    const top = latestAnalytics.priciestHours.map((item) => item.price);
    price = top.reduce((sum, value) => sum + value, 0) / top.length;
  }
  const cost = usage * price;
  calcResult.textContent = t("calcResult", { cost: formatNok(cost) });
});

function openSnake() {
  snakeModal.classList.add("is-open");
  snakeModal.setAttribute("aria-hidden", "false");
  initSnake();
  if (snakeGame) snakeGame.reset();
}

function closeSnake() {
  snakeModal.classList.remove("is-open");
  snakeModal.setAttribute("aria-hidden", "true");
}

snakeToggle.addEventListener("click", openSnake);
snakeClose.addEventListener("click", closeSnake);
snakeModal.addEventListener("click", (event) => {
  if (event.target === snakeModal) closeSnake();
});

let snakeGame = null;

function initSnake() {
  if (snakeGame) return;
  const ctx = snakeCanvas.getContext("2d");
  const grid = 18;
  const size = snakeCanvas.width;
  const cell = size / grid;
  let direction = { x: 1, y: 0 };
  let nextDirection = direction;
  let running = false;
  let gameOver = false;
  let snake = [
    { x: 4, y: 9 },
    { x: 3, y: 9 },
    { x: 2, y: 9 },
  ];
  let food = { x: 12, y: 9 };
  let score = 0;

  function placeFood() {
    let candidate = null;
    while (!candidate || snake.some((seg) => seg.x === candidate.x && seg.y === candidate.y)) {
      candidate = {
        x: Math.floor(Math.random() * grid),
        y: Math.floor(Math.random() * grid),
      };
    }
    food = candidate;
  }

  function drawCell(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x * cell, y * cell, cell - 1, cell - 1);
  }

  function step() {
    if (!running) return;
    direction = nextDirection;
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
    if (head.x < 0 || head.y < 0 || head.x >= grid || head.y >= grid) {
      running = false;
      gameOver = true;
      return;
    }
    if (snake.some((seg) => seg.x === head.x && seg.y === head.y)) {
      running = false;
      gameOver = true;
      return;
    }
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 1;
      placeFood();
    } else {
      snake.pop();
    }
    render();
  }

  function render() {
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = "#f2efe6";
    ctx.fillRect(0, 0, size, size);
    drawCell(food.x, food.y, "#c64b1c");
    snake.forEach((seg, index) => {
      drawCell(seg.x, seg.y, index === 0 ? "#1d6a6b" : "#6fbcb1");
    });
    ctx.fillStyle = "#5a564f";
    ctx.font = "14px Space Grotesk, sans-serif";
    ctx.fillText(`Score: ${score}`, 10, 18);
  }

  function reset() {
    running = false;
    gameOver = false;
    direction = { x: 1, y: 0 };
    nextDirection = direction;
    snake = [
      { x: 4, y: 9 },
      { x: 3, y: 9 },
      { x: 2, y: 9 },
    ];
    score = 0;
    placeFood();
    render();
  }

  function loop() {
    step();
    setTimeout(loop, 120);
  }

  window.addEventListener("keydown", (event) => {
    if (!snakeModal.classList.contains("is-open")) return;
    if (event.key === " ") {
      if (gameOver) {
        reset();
      }
      running = !running;
      return;
    }
    if (!running) return;
    if (event.key === "ArrowUp" && direction.y !== 1) nextDirection = { x: 0, y: -1 };
    if (event.key === "ArrowDown" && direction.y !== -1) nextDirection = { x: 0, y: 1 };
    if (event.key === "ArrowLeft" && direction.x !== 1) nextDirection = { x: -1, y: 0 };
    if (event.key === "ArrowRight" && direction.x !== -1) nextDirection = { x: 1, y: 0 };
  });

  render();
  loop();
  snakeGame = { reset };
}

setLanguage(languageSelect.value);

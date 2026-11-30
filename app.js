import {
  NAKSHATRAS,
  ANGA_GROUPS,
  ANGA_GROUP_ORDER,
  JANMA_WEEKDAY_FORECAST,
  AUTHOR_NOTES,
} from './data.js';
import {
  BHAVA_NAMES,
  MOON_PLANETS_INTRO,
  MOON_PLANET_ORDER,
  MOON_BHAVA_READINGS,
  lookupMoonBhava,
  TRANSIT_MOON_PLANET_ORDER,
  TRANSIT_MOON_BHAVA_READINGS,
  lookupTransitMoonBhava,
} from './moon-planets-data.js';
import {
  computeMarsNakshatra,
} from './mars-nakshatra-data.js';
import {
  computeSaturnNakshatra,
} from './saturn-nakshatra-data.js';
import {
  NAKSHATRAS_28,
  PATHI_GROUPS,
  PATHI_GROUP_ORDER,
  PATHI_METHOD2,
  PATHI_NOTES,
  computePathiRahu,
} from './pathi-rahu-data.js';
import {
  MALE_STARS,
  FEMALE_STARS,
  NEUTER_STARS,
  CHATU_PABBA,
  PANCHA_PABBA,
  PABBA_BENEFITS,
  PABBA_NOTES,
  nak28Name,
  computePabba,
} from './pabba-chakra-data.js';
import {
  HOUSE_NAK_NOTES,
  computeHouseNakshatra,
} from './house-nakshatra-data.js';
import {
  PADUMA_ZONES,
  PADUMA_GRID_ORDER,
  PADUMA_NOTES,
  findPadumaZone,
} from './paduma-chakra-data.js';
import {
  SUN_PATA_STARS,
  computeSunPata,
} from './sun-pata-data.js';
import {
  DIKA_DIRECTIONS,
  DIKA_GRID_ORDER,
  DIKA_NOTES,
  computeDikaChakra,
} from './dika-chakra-data.js';
import {
  KULA_STARS,
  AKULA_STARS,
  KULAKULA_STARS,
  CLASS_META,
  KULAKULA_NOTES,
  computeKulakula,
  starName28,
} from './kulakula-data.js';
import {
  JANMA6_INTRO,
  JANMA6_ROLES,
  UPAGRAHA_LIST,
  UPA_27_RULES,
  UPA_28_RULES,
  JANMA6_UPA_READINGS,
  evaluateJanma6Upagraha,
} from './janma6-upagraha-data.js';
import {
  toMM,
  formatDMS,
  mstParts,
  mstToDate,
  parse12Hour,
  formatMyanmarDate,
  formatMyanmarDateTime,
  formatRange,
  findPlanetNakshatraWindow,
  computeSnapshot,
  computeAngaPhalaForSnapshot,
  computeJanmaMoonCycles,
} from './ephemeris.js';

const STORAGE_KEY = 'minastro_nakshatra_angaphala_saved_v1';
const QUICK_NAK_KEY = 'minastro_nakshatra_angaphala_quick_nak';
const ALL_VIEWS = ['home', 'angaphala', 'moonplanets', 'marsnak', 'saturnnak', 'pathirahu', 'pabba', 'housenak', 'paduma', 'sunpata', 'dika', 'kulakula', 'janma6upa'];
const AP_TABS = ['natal', 'quick', 'cycle27', 'ref'];

const state = {
  view: 'home',
  apTab: 'natal',
  mnTrMode: 'live',
  mnTrCustomInstant: null,
  snTrMode: 'live',
  snTrCustomInstant: null,
  prTrMode: 'live',
  prTrCustomInstant: null,
  transitFilter: 'all',
  versionMode: 'both',
  quickMode: 'live',
  quickCustomInstant: null,
  c27Mode: 'live',
  c27CustomInstant: null,
  mpFilter: 'all',
  mpTransitFilter: 'all',
  lastMpInput: null,
};

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function tonePillHtml(tone, neutralLabel = 'ခရီး / သာမန်') {
  if (tone === 'good') return '<span class="pill good">ကောင်း</span>';
  if (tone === 'caution') return '<span class="pill caution">သတိပြု</span>';
  return `<span class="pill neutral">${esc(neutralLabel)}</span>`;
}

function normalizeDigits(str) {
  if (!str) return '';
  const mm = '၀၁၂၃၄၅၆၇၈၉';
  return String(str).trim().replace(/[၀-၉]/g, ch => String(mm.indexOf(ch)));
}

function parseDateParts(dayEl, monthEl, yearEl) {
  const d = Number(normalizeDigits(dayEl.value));
  const m = Number(normalizeDigits(monthEl.value));
  const y = Number(normalizeDigits(yearEl.value));
  if (!Number.isInteger(d) || d < 1 || d > 31) throw new RangeError('ရက်ကို ၁ မှ ၃၁ အတွင်း ထည့်ပါ။');
  if (!Number.isInteger(m) || m < 1 || m > 12) throw new RangeError('လကို ၁ မှ ၁၂ အတွင်း ထည့်ပါ။');
  if (!Number.isInteger(y) || y < 1900 || y > 2150) throw new RangeError('နှစ်ကို ၁၉၀၀ မှ ၂၁၅၀ အတွင်း ထည့်ပါ။');
  return { day: d, month: m, year: y };
}

function parseOptionalInstant(dayEl, monthEl, yearEl, hourEl, minEl, secEl, periodEl) {
  const hasAnyDate = [dayEl.value, monthEl.value, yearEl.value].some(v => v.trim() !== '');
  const hasAnyTime = [hourEl.value, minEl.value, periodEl.value].some(v => v.trim() !== '');
  if (!hasAnyDate && !hasAnyTime) return { instant: new Date(), isLive: true };
  const p = mstParts(new Date());
  const dateObj = hasAnyDate
    ? parseDateParts(dayEl, monthEl, yearEl)
    : { day: p.day, month: p.month, year: p.year };
  let timeObj;
  if (hasAnyTime) {
    timeObj = parse12Hour(
      normalizeDigits(hourEl.value),
      normalizeDigits(minEl.value),
      normalizeDigits(secEl.value),
      periodEl.value
    );
  } else {
    timeObj = { hour24: p.hour24, minute: p.minute, second: p.second };
  }
  return {
    instant: mstToDate(dateObj.year, dateObj.month, dateObj.day, timeObj.hour24, timeObj.minute, timeObj.second),
    isLive: false,
  };
}

function fillInputsWithInstant(instant, ids) {
  const p = mstParts(instant);
  const period = p.hour24 >= 12 ? 'PM' : 'AM';
  const h12 = p.hour24 % 12 || 12;
  document.getElementById(ids.day).value = String(p.day).padStart(2, '0');
  document.getElementById(ids.month).value = String(p.month).padStart(2, '0');
  document.getElementById(ids.year).value = String(p.year);
  if (ids.hour) document.getElementById(ids.hour).value = String(h12).padStart(2, '0');
  if (ids.minute) document.getElementById(ids.minute).value = String(p.minute).padStart(2, '0');
  if (ids.second) document.getElementById(ids.second).value = String(p.second).padStart(2, '0');
  if (ids.period) document.getElementById(ids.period).value = period;
}

// --- Rendering Helpers (Anga Phala) ---

function renderVersionBox(label, entry) {
  if (!entry) return '';
  return `
    <div class="anga-ver-box is-${entry.tone}">
      <div class="anga-ver-head">
        <span>${esc(label)}</span>
        ${tonePillHtml(entry.tone)}
      </div>
      <div class="anga-part-row">
        <span class="anga-part-badge">ကိုယ်အင်္ဂါ · ${esc(entry.part)}</span>
        <span class="anga-range-label">${esc(entry.rangeLabel)}</span>
      </div>
      <p class="anga-effect-text">${esc(entry.effect)}</p>
    </div>
  `;
}

function renderPlanetAngaCard(item, options = {}) {
  const { isTransit = true, yatraHint = null, versionMode = 'both' } = options;
  const mainEntry = item.anga?.main;
  const variantEntry = item.anga?.variant;
  const cardTone = mainEntry?.tone || 'neutral';

  const showMain = versionMode === 'both' || versionMode === 'main' || !variantEntry;
  const showVariant = variantEntry && (versionMode === 'both' || versionMode === 'variant');

  const timeBlock = isTransit && item.entry && item.exit
    ? `
      <div class="slot-meta">
        <div class="slot-meta-row">
          <span class="slot-meta-label">နက္ခတ်ဝင် – ထွက် (MST)</span>
          <span class="slot-meta-val">${esc(formatRange(item.entry, item.exit))}</span>
        </div>
        <div class="slot-meta-row">
          <span class="slot-meta-label">နောက်ပြောင်းမည့် နက္ခတ်</span>
          <span class="slot-meta-val">${esc(item.nextNakName)}</span>
        </div>
      </div>
    `
    : '';

  const yatraBlock = yatraHint
    ? `<div class="yatra-opportunity">✦ ${esc(yatraHint)}</div>`
    : '';

  return `
    <article class="entry tone-${cardTone}">
      <div class="entry-heading">
        <span class="badge ${isTransit ? 'goza' : ''}">${esc(item.symbol)} ${esc(item.name)}</span>
        <h4>${esc(item.nakName)} (${toMM(item.pada)} ပါဒ်)</h4>
        <span class="pill neutral">${toMM(item.count)} လုံးမြောက်</span>
        ${item.retrograde && item.id !== 'rahu' && item.id !== 'ketu' ? '<span class="pill retro">ဝကြ</span>' : ''}
      </div>
      <p class="hint" style="margin-top:-4px;">${esc(item.rashiName)} · ${esc(formatDMS(item.degInRashi))}</p>
      <div class="anga-versions">
        ${showMain ? renderVersionBox('မူရင်းမူ', mainEntry) : ''}
        ${showVariant ? renderVersionBox('မူကွဲ', variantEntry) : ''}
      </div>
      ${yatraBlock}
      ${timeBlock}
    </article>
  `;
}

function renderJanmaMoonCycleSection(cycles, openUpcoming = false) {
  const { active, upcoming, janmaNakName, isOngoingNow, daysElapsed } = cycles;
  const statusPill = isOngoingNow
    ? '<span class="pill good">ယခု စန်းယှဉ်နေဆဲ</span>'
    : `<span class="pill neutral">စန်းယှဉ်ပြီး ${toMM(daysElapsed)} ရက်မြောက်</span>`;

  const dayCards = [
    {
      label: active.spansTwoDays ? 'နက္ခတ်စဝင်သည့် နေ့' : 'စန်းယှဉ်သည့် နေ့',
      dateStr: formatMyanmarDate(active.entry),
      forecast: active.entryForecast,
    },
  ];
  if (active.spansTwoDays) {
    dayCards.push({
      label: 'နက္ခတ်ထွက်သည့် နေ့ (နောက်နေ့ကူး)',
      dateStr: formatMyanmarDate(active.exit),
      forecast: active.exitForecast,
    });
  }

  const upcomingRows = upcoming.map((c, idx) => {
    const dayLabel = c.spansTwoDays
      ? `${c.entryForecast.dayName} → ${c.exitForecast.dayName}`
      : c.entryForecast.dayName;
    const effectLabel = c.spansTwoDays
      ? `${c.entryForecast.dayName}: ${c.entryForecast.effect}\n${c.exitForecast.dayName}: ${c.exitForecast.effect}`
      : c.entryForecast.effect;
    return `
      <tr>
        <td class="nowrap">${toMM(idx + 1)}</td>
        <td class="nowrap">${esc(formatRange(c.entry, c.exit))}</td>
        <td class="nowrap"><strong>${esc(dayLabel)}</strong></td>
        <td class="preline">${esc(effectLabel)}</td>
      </tr>
    `;
  }).join('');

  return `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">၂၇</span> ဇနမနက္ခတ် စန်းယှဉ်တဲ့နေ့ — (၂၇) ရက်စာ အတို ဟောနည်း</h3>
        ${statusPill}
      </header>
      <div class="system-block-body cycle-highlight">
        <div class="slot-meta">
          <div class="slot-meta-row">
            <span class="slot-meta-label">ဇနမနက္ခတ်</span>
            <span class="slot-meta-val">${esc(janmaNakName)} နက္ခတ်</span>
          </div>
          <div class="slot-meta-row">
            <span class="slot-meta-label">လက်ရှိ (၂၇) ရက်စာ အဝိုင်း စန်းယှဉ်ချိန် (MST)</span>
            <span class="slot-meta-val">${esc(formatRange(active.entry, active.exit))}</span>
          </div>
        </div>

        <div class="cycle-days-grid">
          ${dayCards.map(dc => `
            <div class="cycle-day-card tone-${dc.forecast.tone}">
              <div class="anga-ver-head">
                <span>${esc(dc.label)} · ${esc(dc.dateStr)}</span>
                ${tonePillHtml(dc.forecast.tone)}
              </div>
              <h4 style="color:var(--sky-accent);">${esc(dc.forecast.dayName)}</h4>
              <p class="anga-effect-text">${esc(dc.forecast.effect)}</p>
            </div>
          `).join('')}
        </div>

        <details class="sub-details" ${openUpcoming ? 'open' : ''}>
          <summary>နောက်လာမည့် (၂၇) ရက်စာ စန်းယှဉ်ကာလ (${toMM(upcoming.length)}) ကြိမ် ကြိုတင်ကြည့်ရန်</summary>
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>အကြိမ်</th>
                  <th>စန်းယှဉ်ချိန် (MST)</th>
                  <th>နေ့နံ</th>
                  <th>(၂၇) ရက်စာ အတို ဟောနည်း</th>
                </tr>
              </thead>
              <tbody>${upcomingRows}</tbody>
            </table>
          </div>
        </details>
      </div>
    </section>
  `;
}

function renderTransitAngaSection(transitItems, containerIdPrefix) {
  const counts = {
    all: transitItems.length,
    good: transitItems.filter(x => x.anga?.main?.tone === 'good').length,
    caution: transitItems.filter(x => x.anga?.main?.tone === 'caution').length,
    neutral: transitItems.filter(x => x.anga?.main?.tone === 'neutral').length,
  };

  const filtered = state.transitFilter === 'all'
    ? transitItems
    : transitItems.filter(x => x.anga?.main?.tone === state.transitFilter);

  const cardsHtml = filtered.length
    ? filtered.map(item => renderPlanetAngaCard(item, { isTransit: true, versionMode: state.versionMode })).join('')
    : '<p class="hint">ရွေးချယ်ထားသော အမျိုးအစားတွင် ဂြိုဟ်မရှိပါ။</p>';

  return `
    <section class="system-block" data-anga-section="${containerIdPrefix}">
      <header class="system-block-header">
        <h3><span class="system-num">ကောဇာ</span> ကောဇာ ဂြိုဟ် (၉) လုံး နက္ခတ္တ အင်္ဂဖလ</h3>
        <div class="pill-filter-group" role="group" aria-label="မူရွေးရန်">
          <button type="button" class="pill-filter-btn" data-ver-mode="both" aria-pressed="${state.versionMode === 'both'}">မူရင်း + မူကွဲ</button>
          <button type="button" class="pill-filter-btn" data-ver-mode="main" aria-pressed="${state.versionMode === 'main'}">မူရင်းသာ</button>
          <button type="button" class="pill-filter-btn" data-ver-mode="variant" aria-pressed="${state.versionMode === 'variant'}">မူကွဲသာ</button>
        </div>
      </header>
      <div class="system-block-body">
        <div class="filter-row">
          <div class="pill-filter-group" role="group" aria-label="အကျိုးပေး စစ်ထုတ်ရန်">
            <button type="button" class="pill-filter-btn" data-tr-filter="all" aria-pressed="${state.transitFilter === 'all'}">အားလုံး (${toMM(counts.all)})</button>
            <button type="button" class="pill-filter-btn" data-tr-filter="good" aria-pressed="${state.transitFilter === 'good'}">ကောင်း (${toMM(counts.good)})</button>
            <button type="button" class="pill-filter-btn" data-tr-filter="caution" aria-pressed="${state.transitFilter === 'caution'}">သတိပြု (${toMM(counts.caution)})</button>
            <button type="button" class="pill-filter-btn" data-tr-filter="neutral" aria-pressed="${state.transitFilter === 'neutral'}">ခရီး/သာမန် (${toMM(counts.neutral)})</button>
          </div>

        </div>

        <div class="anga-grid">
          ${cardsHtml}
        </div>
      </div>
    </section>
  `;
}

function renderNatalAngaSection(natalItems, transitItems) {
  const transitById = Object.fromEntries(transitItems.map(t => [t.id, t]));
  const nonMoonNatal = natalItems.filter(p => p.id !== 'moon');

  const cardsHtml = nonMoonNatal.map(item => {
    const tr = transitById[item.id];
    let yatraHint = null;
    if (item.anga?.main?.tone === 'caution' && tr?.anga?.main?.tone === 'good') {
      yatraHint = `ယတြာချေရန် ကောဇာကောင်းချိန် — ယခု ကောဇာ ${item.name} သည် ${toMM(tr.count)} လုံးမြောက် (${tr.anga.main.part} · ${tr.anga.main.effect}) တွင် ရောက်နေသဖြင့် ယတြာ/အစီအရင် ပြုလုပ်နိုင်ပါသည်။`;
    }
    return renderPlanetAngaCard(item, {
      isTransit: false,
      yatraHint,
      versionMode: state.versionMode,
    });
  }).join('');

  const compareRows = natalItems.map(nItem => {
    const tItem = transitById[nItem.id];
    const natalCell = nItem.id === 'moon'
      ? `<strong>ဇနမနက္ခတ်</strong> (${esc(nItem.nakName)})`
      : `${toMM(nItem.count)} လုံး · <strong>${esc(nItem.anga.main.part)}</strong> — ${esc(nItem.anga.main.effect)}`;
    const transitCell = `${toMM(tItem.count)} လုံး · <strong>${esc(tItem.anga.main.part)}</strong> — ${esc(tItem.anga.main.effect)}`;
    return `
      <tr>
        <th class="nowrap">${esc(nItem.symbol)} ${esc(nItem.name)}</th>
        <td class="nt-natal-col">${natalCell}</td>
        <td class="nt-goza-col">${transitCell}</td>
      </tr>
    `;
  }).join('');

  return `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">မူလ</span> မူလဇာတာ ဂြိုဟ် (၈) လုံး နက္ခတ္တ အင်္ဂဖလ</h3>
        <span class="pill neutral">ဇနမနက္ခတ်မှ ရေတွက်ချက်</span>
      </header>
      <div class="system-block-body">

        <div class="anga-grid">
          ${cardsHtml}
        </div>
        <details class="sub-details">
          <summary>မူလ နှင့် ကောဇာ (၉) ဂြိုဟ် နှိုင်းယှဉ်ဇယား (မူရင်းမူ)</summary>
          <div class="table-scroll">
            <table class="data-table nt-compare-table">
              <thead>
                <tr>
                  <th>ဂြိုဟ်</th>
                  <th>မူလဇာတာ (Natal)</th>
                  <th>ကောဇာ (Transit)</th>
                </tr>
              </thead>
              <tbody>${compareRows}</tbody>
            </table>
          </div>
        </details>
      </div>
    </section>
  `;
}

// --- View 1: Natal + Transit ---

function runNatalCalculation(birthInstant, transitInstant, personName, isLiveTransit) {
  const natalSnap = computeSnapshot(birthInstant);
  const transitSnap = computeSnapshot(transitInstant);
  const janmaIdx = natalSnap.moon.nakIndex;
  const natalItems = computeAngaPhalaForSnapshot(natalSnap, janmaIdx, false);
  const transitItems = computeAngaPhalaForSnapshot(transitSnap, janmaIdx, true);

  const titlePrefix = personName ? `${personName} — ` : '';
  const overviewHtml = `
    <section class="overview-card">
      <div class="overview-top">
        <div>
          <p class="eyebrow">${esc(titlePrefix)}မူလ ဇနမနက္ခတ် နှင့် ကောဇာ ခြုံငုံချက်</p>
          <h2>ဇနမနက္ခတ် · ${esc(natalSnap.moon.nakName)} (${toMM(natalSnap.moon.pada)} ပါဒ်)</h2>
        </div>
        <span class="pill neutral">${esc(natalSnap.moon.rashiName)} · ${esc(formatDMS(natalSnap.moon.degInRashi))}</span>
      </div>
      <div class="basis-chips">
        <span class="basis-chip"><strong>မွေးချိန် (MST):</strong> ${esc(formatMyanmarDateTime(birthInstant))}</span>
        <span class="basis-chip"><strong>ကောဇာအချိန်:</strong> ${esc(formatMyanmarDateTime(transitInstant))}${isLiveTransit ? ' (လက်ရှိ)' : ''}</span>
        <span class="basis-chip"><strong>ကောဇာ စန်း:</strong> ${esc(transitSnap.moon.nakName)} (${toMM(transitItems[1].count)} လုံးမြောက်)</span>
        <span class="basis-chip"><strong>ကောဇာ နေ:</strong> ${esc(transitSnap.sun.nakName)} (${toMM(transitItems[0].count)} လုံးမြောက်)</span>
      </div>
    </section>
  `;

  const out = document.getElementById('natal-output');
  out.innerHTML =
    overviewHtml +
    renderTransitAngaSection(transitItems, 'natal') +
    renderNatalAngaSection(natalItems, transitItems);

  wireSectionFilters(out, () => {
    runNatalCalculation(birthInstant, transitInstant, personName, isLiveTransit);
  });
}

// --- View 2: Quick Nakshatra + Transit ---

function runQuickCalculation() {
  const errEl = document.getElementById('quick-error');
  errEl.textContent = '';
  const nakIdx = Number(document.getElementById('quick-nak-select').value);
  let transitInstant = new Date();
  let isLive = true;

  if (state.quickMode === 'custom') {
    try {
      const dateObj = parseDateParts(
        document.getElementById('qk-day'),
        document.getElementById('qk-month'),
        document.getElementById('qk-year')
      );
      const timeObj = parse12Hour(
        normalizeDigits(document.getElementById('qk-hour').value),
        normalizeDigits(document.getElementById('qk-minute').value),
        normalizeDigits(document.getElementById('qk-second').value),
        document.getElementById('qk-period').value
      );
      transitInstant = mstToDate(dateObj.year, dateObj.month, dateObj.day, timeObj.hour24, timeObj.minute, timeObj.second);
      state.quickCustomInstant = transitInstant;
      isLive = false;
    } catch (e) {
      errEl.textContent = e.message;
      return;
    }
  }

  const transitSnap = computeSnapshot(transitInstant);
  const transitItems = computeAngaPhalaForSnapshot(transitSnap, nakIdx, true);

  const overviewHtml = `
    <section class="overview-card is-goza">
      <div class="overview-top">
        <div>
          <p class="eyebrow">နက္ခတ်တိုက်ရိုက်ရွေး (ဇနမနက္ခတ် / နာမနက္ခတ်) · ကောဇာ</p>
          <h2>${esc(NAKSHATRAS[nakIdx])} နက္ခတ် (${toMM(nakIdx + 1)})</h2>
        </div>
        <span class="pill neutral">${isLive ? 'လက်ရှိအချိန် (Live)' : 'ရွေးချယ်ထားသော အချိန်'}</span>
      </div>
      <div class="basis-chips">
        <span class="basis-chip"><strong>ကောဇာအချိန် (MST):</strong> ${esc(formatMyanmarDateTime(transitInstant))}</span>
        <span class="basis-chip"><strong>ကောဇာ စန်း:</strong> ${esc(transitSnap.moon.nakName)} (${toMM(transitItems[1].count)} လုံးမြောက်)</span>
        <span class="basis-chip"><strong>ကောဇာ နေ:</strong> ${esc(transitSnap.sun.nakName)} (${toMM(transitItems[0].count)} လုံးမြောက်)</span>
      </div>
    </section>
  `;

  const out = document.getElementById('quick-output');
  out.innerHTML = overviewHtml + renderTransitAngaSection(transitItems, 'quick');

  wireSectionFilters(out, runQuickCalculation);
}

// --- View 3: Dedicated 27-Day Short Forecast ---

function runCycle27Calculation() {
  const errEl = document.getElementById('c27-error');
  errEl.textContent = '';
  const nakIdx = Number(document.getElementById('c27-nak-select').value);
  let refInstant = new Date();

  if (state.c27Mode === 'custom') {
    try {
      const dateObj = parseDateParts(
        document.getElementById('c27-day'),
        document.getElementById('c27-month'),
        document.getElementById('c27-year')
      );
      refInstant = mstToDate(dateObj.year, dateObj.month, dateObj.day, 12, 0, 0);
      state.c27CustomInstant = refInstant;
    } catch (e) {
      errEl.textContent = e.message;
      return;
    }
  }

  const cycles = computeJanmaMoonCycles(nakIdx, refInstant, 5);
  const weekdayTableHtml = `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">ဇယား</span> (၇) ရက်သားသမီး / နေ့နံအလိုက် (၂၇) ရက်စာ အတို ဟောနည်း</h3>
      </header>
      <div class="system-block-body">
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>ဇနမနက္ခတ် စန်းယှဉ်တဲ့နေ့</th>
                <th>(၂၇) ရက်စာ အကျိုးပေး</th>
                <th>အခြေအနေ</th>
              </tr>
            </thead>
            <tbody>
              ${JANMA_WEEKDAY_FORECAST.map(r => `
                <tr ${r.weekday === cycles.active.entryWeekday ? 'aria-current="time"' : ''}>
                  <td class="nowrap"><strong>${esc(r.dayName)}</strong></td>
                  <td>${esc(r.effect)}</td>
                  <td class="nowrap">${tonePillHtml(r.tone)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `;

  document.getElementById('cycle27-output').innerHTML =
    renderJanmaMoonCycleSection(cycles, true) + weekdayTableHtml;
}

// --- View 4: Natal Moon to Natal Planets (မူလစန်းနဲ့ မူလဂြိုဟ်တွေ) ---

function runMoonPlanetsCalculation(birthInstant, transitInstant, personName, isLiveTransit) {
  const natalSnap = computeSnapshot(birthInstant);
  const transitSnap = computeSnapshot(transitInstant);
  const moon = natalSnap.moon;
  const isCancerMoon = moon.rashiIndex === 3; // ကရကဋ်ရာသီ

  const transitItems = TRANSIT_MOON_PLANET_ORDER.map(id => {
    const p = transitSnap.planets.find(pl => pl.id === id);
    const house = ((p.rashiIndex - moon.rashiIndex + 12) % 12) + 1;
    const reading = lookupTransitMoonBhava(id, house);
    return { ...p, house, reading };
  });

  const natalItems = MOON_PLANET_ORDER.map(id => {
    const p = natalSnap.planets.find(pl => pl.id === id);
    const house = ((p.rashiIndex - moon.rashiIndex + 12) % 12) + 1;
    const reading = lookupMoonBhava(id, house);
    const isRajaYogaConfirmed = id === 'mercury' && house === 10 && isCancerMoon;
    return { ...p, house, reading, isRajaYogaConfirmed };
  });

  const tCounts = {
    all: transitItems.length,
    good: transitItems.filter(x => x.reading?.tone === 'good').length,
    caution: transitItems.filter(x => x.reading?.tone === 'caution').length,
  };
  const nCounts = {
    all: natalItems.length,
    good: natalItems.filter(x => x.reading?.tone === 'good').length,
    caution: natalItems.filter(x => x.reading?.tone === 'caution').length,
    neutral: natalItems.filter(x => x.reading?.tone === 'neutral').length,
  };

  const tFiltered = state.mpTransitFilter === 'all'
    ? transitItems
    : transitItems.filter(x => x.reading?.tone === state.mpTransitFilter);

  const nFiltered = state.mpFilter === 'all'
    ? natalItems
    : natalItems.filter(x => x.reading?.tone === state.mpFilter);

  const titlePrefix = personName ? `${personName} — ` : '';
  const overviewHtml = `
    <section class="overview-card">
      <div class="overview-top">
        <div>
          <p class="eyebrow">${esc(titlePrefix)}မူလစန်းနှင့် မူလ/ကောဇာ ဂြိုဟ်များ (ဘာဝ ၁၂ ပါး)</p>
          <h2>မူလစန်း · ${esc(moon.rashiName)} (${esc(moon.nakName)} ${toMM(moon.pada)} ပါဒ်)</h2>
        </div>
        <span class="pill neutral">${esc(formatDMS(moon.degInRashi))}</span>
      </div>
      <div class="basis-chips">
        <span class="basis-chip"><strong>မွေးချိန် (MST):</strong> ${esc(formatMyanmarDateTime(birthInstant))}</span>
        <span class="basis-chip"><strong>ကောဇာအချိန်:</strong> ${esc(formatMyanmarDateTime(transitInstant))}${isLiveTransit ? ' (လက်ရှိ)' : ''}</span>
        <span class="basis-chip"><strong>၁ တန့်ဘာဝ (မူလစန်း):</strong> ${esc(moon.rashiName)}</span>
      </div>
    </section>
  `;

  const transitCardsHtml = tFiltered.map(item => `
    <article class="entry tone-${item.reading.tone}">
      <div class="entry-heading">
        <span class="badge goza">${esc(item.symbol)} ကောဇာ${esc(item.name)}</span>
        <h4>${esc(item.reading.bhavaName)} (${toMM(item.house)} တန့်)</h4>
        ${tonePillHtml(item.reading.tone, 'သာမန်')}
      </div>
      <p class="hint" style="margin-top:-4px;">${esc(item.rashiName)} · ${esc(item.nakName)} (${toMM(item.pada)} ပါဒ်) · ${esc(formatDMS(item.degInRashi))}</p>
      <div class="effect-box">${esc(item.reading.text)}</div>
      ${item.reading.extraNote ? `<p class="hint">${esc(item.reading.extraNote)}</p>` : ''}
    </article>
  `).join('');

  const natalCardsHtml = nFiltered.map(item => `
    <article class="entry tone-${item.reading.tone}">
      <div class="entry-heading">
        <span class="badge">${esc(item.symbol)} မူလ${esc(item.name)}</span>
        <h4>${esc(item.reading.bhavaName)} (${toMM(item.house)} တန့်)</h4>
        ${tonePillHtml(item.reading.tone, 'သာမန်')}
      </div>
      <p class="hint" style="margin-top:-4px;">${esc(item.rashiName)} · ${esc(item.nakName)} (${toMM(item.pada)} ပါဒ်) · ${esc(formatDMS(item.degInRashi))}</p>
      <div class="effect-box">${esc(item.reading.text)}</div>
      ${item.isRajaYogaConfirmed ? '<div class="yatra-opportunity">✦ မူလစန်းသည် ကရကဋ်ရာသီတွင် ရပ်တည်နေသဖြင့် ဤရာဇယုဂ် ပိုမိုသေချာပါသည်။</div>' : ''}
      ${item.reading.extraNote ? `<p class="hint">${esc(item.reading.extraNote)}</p>` : ''}
    </article>
  `).join('');

  const natalById = Object.fromEntries(natalItems.map(n => [n.id, n]));
  const compareRows = transitItems.map(tItem => {
    const nItem = natalById[tItem.id];
    const nCell = tItem.id === 'moon'
      ? `<strong>မူလစန်း (၁ တန့်)</strong> · ${esc(moon.rashiName)}`
      : `<strong>${esc(nItem.reading.bhavaName)}</strong> (${esc(nItem.rashiName)}) — ${esc(nItem.reading.text)}`;
    const tCell = `<strong>${esc(tItem.reading.bhavaName)}</strong> (${esc(tItem.rashiName)}) — ${esc(tItem.reading.text)}`;
    return `
      <tr>
        <th class="nowrap">${esc(tItem.symbol)} ${esc(tItem.name)}</th>
        <td class="nt-natal-col">${nCell}</td>
        <td class="nt-goza-col">${tCell}</td>
      </tr>
    `;
  }).join('');

  const out = document.getElementById('mp-output');
  out.innerHTML = `
    ${overviewHtml}
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">ကောဇာ</span> မူလစန်းကနေ ကောဇာဂြိုဟ် (၉) လုံး</h3>
        <div class="pill-filter-group" role="group" aria-label="ကောဇာ အကျိုးပေး စစ်ထုတ်ရန်">
          <button type="button" class="pill-filter-btn" data-mpt-filter="all" aria-pressed="${state.mpTransitFilter === 'all'}">အားလုံး (${toMM(tCounts.all)})</button>
          <button type="button" class="pill-filter-btn" data-mpt-filter="good" aria-pressed="${state.mpTransitFilter === 'good'}">ကောင်း (${toMM(tCounts.good)})</button>
          <button type="button" class="pill-filter-btn" data-mpt-filter="caution" aria-pressed="${state.mpTransitFilter === 'caution'}">သတိပြု (${toMM(tCounts.caution)})</button>
        </div>
      </header>
      <div class="system-block-body">
        <div class="anga-grid">
          ${transitCardsHtml || '<p class="hint">ရွေးချယ်ထားသော အမျိုးအစားတွင် ဂြိုဟ်မရှိပါ။</p>'}
        </div>
      </div>
    </section>

    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">မူလ</span> မူလစန်းကနေ မူလဂြိုဟ် (၈) လုံး</h3>
        <div class="pill-filter-group" role="group" aria-label="မူလ အကျိုးပေး စစ်ထုတ်ရန်">
          <button type="button" class="pill-filter-btn" data-mp-filter="all" aria-pressed="${state.mpFilter === 'all'}">အားလုံး (${toMM(nCounts.all)})</button>
          <button type="button" class="pill-filter-btn" data-mp-filter="good" aria-pressed="${state.mpFilter === 'good'}">ကောင်း (${toMM(nCounts.good)})</button>
          <button type="button" class="pill-filter-btn" data-mp-filter="caution" aria-pressed="${state.mpFilter === 'caution'}">သတိပြု (${toMM(nCounts.caution)})</button>
          <button type="button" class="pill-filter-btn" data-mp-filter="neutral" aria-pressed="${state.mpFilter === 'neutral'}">သာမန် (${toMM(nCounts.neutral)})</button>
        </div>
      </header>
      <div class="system-block-body">
        <div class="anga-grid">
          ${natalCardsHtml || '<p class="hint">ရွေးချယ်ထားသော အမျိုးအစားတွင် ဂြိုဟ်မရှိပါ။</p>'}
        </div>
        <details class="sub-details">
          <summary>မူလ နှင့် ကောဇာ (၉) ဂြိုဟ် ဘာဝနှိုင်းယှဉ်ဇယား</summary>
          <div class="table-scroll">
            <table class="data-table nt-compare-table">
              <thead>
                <tr>
                  <th>ဂြိုဟ်</th>
                  <th>မူလဂြိုဟ် (Natal)</th>
                  <th>ကောဇာဂြိုဟ် (Transit)</th>
                </tr>
              </thead>
              <tbody>${compareRows}</tbody>
            </table>
          </div>
        </details>
      </div>
    </section>
  `;

  out.querySelectorAll('[data-mpt-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.mpTransitFilter = btn.dataset.mptFilter;
      runMoonPlanetsCalculation(birthInstant, transitInstant, personName, isLiveTransit);
    });
  });
  out.querySelectorAll('[data-mp-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.mpFilter = btn.dataset.mpFilter;
      runMoonPlanetsCalculation(birthInstant, transitInstant, personName, isLiveTransit);
    });
  });
}

function renderMoonPlanetsRef() {
  const mode = document.getElementById('mp-ref-mode').value;
  const filterVal = document.getElementById('mp-ref-filter').value;
  const query = document.getElementById('mp-ref-search').value.trim().toLowerCase();

  let html = '';
  if (mode === 'natal') {
    html += `
      <section class="system-block catalog-block">
        <header class="system-block-header">
          <h3><span class="system-num">နိဒါန်း</span> ဆရာမင်းနိုင်၏ မှတ်စုနိဒါန်း</h3>
        </header>
        <div class="system-block-body">
          <p class="preline">${esc(MOON_PLANETS_INTRO)}</p>
        </div>
      </section>
    `;
  }

  const isTransit = mode === 'transit';
  const keys = isTransit
    ? ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu']
    : ['sun', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu'];
  const showKeys = filterVal === 'all' ? keys : keys.filter(k => k === filterVal);
  const sourceMap = isTransit ? TRANSIT_MOON_BHAVA_READINGS : MOON_BHAVA_READINGS;

  for (const k of showKeys) {
    const tbl = sourceMap[k];
    if (!tbl) continue;
    if (!isTransit && k === 'rahu') {
      const rows = tbl.grouped.filter(r =>
        !query || `${r.label} ${r.text}`.toLowerCase().includes(query)
      );
      if (!rows.length) continue;
      html += `
        <section class="system-block catalog-block">
          <header class="system-block-header">
            <h3><span class="system-num">ရာဟု/ကိတ်</span> ${esc(tbl.title)}</h3>
            <span class="pill neutral">${esc(tbl.note)}</span>
          </header>
          <div class="system-block-body">
            <div class="table-scroll">
              <table class="data-table">
                <thead>
                  <tr><th>ဘာဝ</th><th>အဟော</th><th>အခြေအနေ</th></tr>
                </thead>
                <tbody>
                  ${rows.map(r => `
                    <tr>
                      <td class="nowrap"><strong>${esc(r.label)}</strong></td>
                      <td>${esc(r.text)}</td>
                      <td class="nowrap">${tonePillHtml(r.tone, 'သာမန်')}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      `;
    } else {
      const rows = [];
      for (let h = 1; h <= 12; h++) {
        const entry = tbl.houses[h];
        const bName = BHAVA_NAMES[h - 1];
        if (!query || `${bName} ${entry.text}`.toLowerCase().includes(query)) {
          rows.push({ h, bName, ...entry });
        }
      }
      if (!rows.length) continue;
      html += `
        <section class="system-block catalog-block">
          <header class="system-block-header">
            <h3><span class="system-num">${isTransit ? 'ကောဇာ' : 'မူလ'}</span> ${esc(tbl.title)}</h3>
            ${tbl.note ? `<span class="pill neutral">${esc(tbl.note)}</span>` : ''}
          </header>
          <div class="system-block-body">
            <div class="table-scroll">
              <table class="data-table">
                <thead>
                  <tr><th>ဘာဝ</th><th>အဟော</th><th>အခြေအနေ</th></tr>
                </thead>
                <tbody>
                  ${rows.map(r => `
                    <tr>
                      <td class="nowrap"><strong>${esc(r.bName)}</strong></td>
                      <td>${esc(r.text)}</td>
                      <td class="nowrap">${tonePillHtml(r.tone, 'သာမန်')}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      `;
    }
  }

  document.getElementById('mp-ref-content').innerHTML = html || '<p class="hint">ရှာဖွေမှုနှင့် ကိုက်ညီသော အချက်အလက် မတွေ့ပါ။</p>';
}

function wireSectionFilters(container, rerenderFn) {
  container.querySelectorAll('[data-tr-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.transitFilter = btn.dataset.trFilter;
      rerenderFn();
    });
  });
  container.querySelectorAll('[data-ver-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.versionMode = btn.dataset.verMode;
      rerenderFn();
    });
  });
}

// --- View 5: Reference Tables (Anga Phala) ---

function renderTables() {
  const filterGroup = document.getElementById('catalog-group-filter').value;
  const query = document.getElementById('catalog-search').value.trim().toLowerCase();

  const matchesQuery = row => {
    if (!query) return true;
    const text = `${row.rangeLabel || ''} ${row.part || ''} ${row.effect || ''} ${row.dayName || ''}`.toLowerCase();
    return text.includes(query);
  };

  let tablesHtml = '';
  const groupsToShow = filterGroup === 'all'
    ? ANGA_GROUP_ORDER
    : ANGA_GROUP_ORDER.filter(g => g === filterGroup);

  for (const gKey of groupsToShow) {
    const g = ANGA_GROUPS[gKey];
    const mainRows = g.main.filter(matchesQuery);
    const varRows = g.variant ? g.variant.filter(matchesQuery) : [];
    if (!mainRows.length && !varRows.length) continue;

    tablesHtml += `
      <section class="system-block catalog-block">
        <header class="system-block-header">
          <h3><span class="system-num">ဇယား</span> ${esc(g.title)}</h3>
          ${g.variant ? '<span class="pill neutral">မူရင်း + မူကွဲ</span>' : '<span class="pill neutral">မူရင်းမူ</span>'}
        </header>
        <div class="system-block-body">
          ${mainRows.length ? `
            <div>
              <h4 style="margin-bottom:8px;color:var(--sky-accent);">${esc(g.title)}</h4>
              <div class="table-scroll">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>ဇနမနက္ခတ်မှ အကွာအဝေး</th>
                      <th>ကိုယ်အင်္ဂါ</th>
                      <th>အကျိုးပေး</th>
                      <th>အခြေအနေ</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${mainRows.map(r => `
                      <tr>
                        <td>${esc(r.rangeLabel)}</td>
                        <td class="nowrap"><strong>${esc(r.part)}</strong></td>
                        <td>${esc(r.effect)}</td>
                        <td class="nowrap">${tonePillHtml(r.tone)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          ` : ''}

          ${varRows.length ? `
            <div>
              <h4 style="margin-bottom:8px;color:var(--goza-accent);">${esc(g.variantTitle)}</h4>
              <div class="table-scroll">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>ဇနမနက္ခတ်မှ အကွာအဝေး</th>
                      <th>ကိုယ်အင်္ဂါ</th>
                      <th>အကျိုးပေး</th>
                      <th>အခြေအနေ</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${varRows.map(r => `
                      <tr>
                        <td>${esc(r.rangeLabel)}</td>
                        <td class="nowrap"><strong>${esc(r.part)}</strong></td>
                        <td>${esc(r.effect)}</td>
                        <td class="nowrap">${tonePillHtml(r.tone)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  if (filterGroup === 'all' || filterGroup === 'weekday27') {
    const wRows = JANMA_WEEKDAY_FORECAST.filter(matchesQuery);
    if (wRows.length) {
      tablesHtml += `
        <section class="system-block catalog-block">
          <header class="system-block-header">
            <h3><span class="system-num">၂၇</span> ဇနမနက္ခတ် စန်းယှဉ်တဲ့နေ့ — (၂၇) ရက်စာ အတို ဟောနည်း</h3>
            <span class="pill neutral">အလွယ်နည်း</span>
          </header>
          <div class="system-block-body">
            <div class="table-scroll">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>ဇနမနက္ခတ် စန်းယှဉ်တဲ့နေ့</th>
                    <th>(၂၇) ရက်စာ အကျိုးပေး</th>
                    <th>အခြေအနေ</th>
                  </tr>
                </thead>
                <tbody>
                  ${wRows.map(r => `
                    <tr>
                      <td class="nowrap"><strong>${esc(r.dayName)}</strong></td>
                      <td>${esc(r.effect)}</td>
                      <td class="nowrap">${tonePillHtml(r.tone)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      `;
    }
  }

  document.getElementById('catalog-tables').innerHTML =
    tablesHtml || '<p class="hint">ရှာဖွေမှုနှင့် ကိုက်ညီသော အချက်အလက် မတွေ့ပါ။</p>';
}

// --- View 6: Practical Guide ---

function renderGuide() {
  document.getElementById('guide-notes').innerHTML = `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">လမ်းညွှန်</span> ဆရာမင်းနိုင်၏ လက်တွေ့အသုံးပြုပုံ မှတ်ချက်များ</h3>
      </header>
      <div class="system-block-body">
        <div class="notes-list">
          ${AUTHOR_NOTES.map(n => `
            <article class="note-card">
              <h4>${esc(n.title)}</h4>
              <p>${esc(n.body)}</p>
            </article>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

// --- Saved Charts ---

function loadSavedCharts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveSavedCharts(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function saveChartFromInputs(nameId, dayId, monthId, yearId, hourId, minId, secId, periodId, errId) {
  const errEl = document.getElementById(errId);
  errEl.textContent = '';
  try {
    const bDate = parseDateParts(
      document.getElementById(dayId),
      document.getElementById(monthId),
      document.getElementById(yearId)
    );
    const bTime = parse12Hour(
      normalizeDigits(document.getElementById(hourId).value),
      normalizeDigits(document.getElementById(minId).value),
      normalizeDigits(document.getElementById(secId).value),
      document.getElementById(periodId).value
    );
    const birthInstant = mstToDate(bDate.year, bDate.month, bDate.day, bTime.hour24, bTime.minute, bTime.second);
    const snap = computeSnapshot(birthInstant);
    const entry = {
      name: document.getElementById(nameId).value.trim() || 'ဇာတာ',
      day: String(bDate.day).padStart(2, '0'),
      month: String(bDate.month).padStart(2, '0'),
      year: String(bDate.year),
      hour: normalizeDigits(document.getElementById(hourId).value).padStart(2, '0'),
      minute: normalizeDigits(document.getElementById(minId).value).padStart(2, '0'),
      second: (normalizeDigits(document.getElementById(secId).value) || '00').padStart(2, '0'),
      period: document.getElementById(periodId).value,
      janmaNakName: snap.moon.nakName,
      savedAt: Date.now(),
    };
    const list = loadSavedCharts();
    list.unshift(entry);
    saveSavedCharts(list.slice(0, 50));
    errEl.style.color = '#1e6341';
    errEl.textContent = `“${entry.name}” (${entry.janmaNakName}) ကို သိမ်းဆည်းပြီးပါပြီ။`;
    setTimeout(() => { errEl.style.color = ''; }, 3000);
  } catch (err) {
    errEl.style.color = '';
    errEl.textContent = err.message;
  }
}

function renderSavedList() {
  const list = loadSavedCharts();
  const statusEl = document.getElementById('saved-status');
  const listEl = document.getElementById('saved-list');
  if (!list.length) {
    statusEl.textContent = 'သိမ်းထားသော ဇာတာ မရှိသေးပါ။ မူလ + ကောဇာ သို့မဟုတ် မူလစန်း+ဂြိုဟ် တွင် ဖြည့်သွင်းပြီး "ဇာတာသိမ်းမည်" ကို နှိပ်၍ သိမ်းနိုင်ပါသည်။';
    listEl.innerHTML = '';
    return;
  }
  statusEl.textContent = `စုစုပေါင်း ${toMM(list.length)} ခု သိမ်းထားပါသည်။`;
  listEl.innerHTML = list.map((item, idx) => `
    <div class="saved-item">
      <button type="button" class="saved-item-btn" data-load-idx="${idx}">
        ${esc(item.name || 'အမည်မထည့်ထားပါ')}
        <small>${toMM(item.day)}/${toMM(item.month)}/${toMM(item.year)} · ${toMM(item.hour)}:${toMM(item.minute)}:${toMM(item.second)} ${esc(item.period)} · ${esc(item.janmaNakName || '')}</small>
      </button>
      <button type="button" class="saved-del" data-del-idx="${idx}">ဖျက်</button>
    </div>
  `).join('');

  listEl.querySelectorAll('[data-load-idx]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = list[Number(btn.dataset.loadIdx)];
      if (!item) return;
      // Populate both Natal Anga Phala & Moon-Planets forms
      document.getElementById('natal-name').value = item.name || '';
      document.getElementById('nt-b-day').value = item.day;
      document.getElementById('nt-b-month').value = item.month;
      document.getElementById('nt-b-year').value = item.year;
      document.getElementById('nt-b-hour').value = item.hour;
      document.getElementById('nt-b-minute').value = item.minute;
      document.getElementById('nt-b-second').value = item.second;
      document.getElementById('nt-b-period').value = item.period;

      document.getElementById('mp-name').value = item.name || '';
      document.getElementById('mp-day').value = item.day;
      document.getElementById('mp-month').value = item.month;
      document.getElementById('mp-year').value = item.year;
      document.getElementById('mp-hour').value = item.hour;
      document.getElementById('mp-minute').value = item.minute;
      document.getElementById('mp-second').value = item.second;
      document.getElementById('mp-period').value = item.period;

      document.getElementById('mn-name').value = item.name || '';
      document.getElementById('mn-b-day').value = item.day;
      document.getElementById('mn-b-month').value = item.month;
      document.getElementById('mn-b-year').value = item.year;
      document.getElementById('mn-b-hour').value = item.hour;
      document.getElementById('mn-b-minute').value = item.minute;
      document.getElementById('mn-b-second').value = item.second;
      document.getElementById('mn-b-period').value = item.period;

      document.getElementById('sn-name').value = item.name || '';
      document.getElementById('sn-b-day').value = item.day;
      document.getElementById('sn-b-month').value = item.month;
      document.getElementById('sn-b-year').value = item.year;
      document.getElementById('sn-b-hour').value = item.hour;
      document.getElementById('sn-b-minute').value = item.minute;
      document.getElementById('sn-b-second').value = item.second;
      document.getElementById('sn-b-period').value = item.period;

      document.getElementById('pr-name').value = item.name || '';
      document.getElementById('pr-b-day').value = item.day;
      document.getElementById('pr-b-month').value = item.month;
      document.getElementById('pr-b-year').value = item.year;
      document.getElementById('pr-b-hour').value = item.hour;
      document.getElementById('pr-b-minute').value = item.minute;
      document.getElementById('pr-b-second').value = item.second;
      document.getElementById('pr-b-period').value = item.period;

      document.getElementById('pd-name').value = item.name || '';
      document.getElementById('pd-b-day').value = item.day;
      document.getElementById('pd-b-month').value = item.month;
      document.getElementById('pd-b-year').value = item.year;
      document.getElementById('pd-b-hour').value = item.hour;
      document.getElementById('pd-b-minute').value = item.minute;
      document.getElementById('pd-b-second').value = item.second;
      document.getElementById('pd-b-period').value = item.period;

      document.getElementById('sp-name').value = item.name || '';
      document.getElementById('sp-b-day').value = item.day;
      document.getElementById('sp-b-month').value = item.month;
      document.getElementById('sp-b-year').value = item.year;
      document.getElementById('sp-b-hour').value = item.hour;
      document.getElementById('sp-b-minute').value = item.minute;
      document.getElementById('sp-b-second').value = item.second;
      document.getElementById('sp-b-period').value = item.period;

      document.getElementById('dk-name').value = item.name || '';
      document.getElementById('dk-b-day').value = item.day;
      document.getElementById('dk-b-month').value = item.month;
      document.getElementById('dk-b-year').value = item.year;
      document.getElementById('dk-b-hour').value = item.hour;
      document.getElementById('dk-b-minute').value = item.minute;
      document.getElementById('dk-b-second').value = item.second;
      document.getElementById('dk-b-period').value = item.period;

      document.getElementById('kk-name').value = item.name || '';
      document.getElementById('kk-b-day').value = item.day;
      document.getElementById('kk-b-month').value = item.month;
      document.getElementById('kk-b-year').value = item.year;
      document.getElementById('kk-b-hour').value = item.hour;
      document.getElementById('kk-b-minute').value = item.minute;
      document.getElementById('kk-b-second').value = item.second;
      document.getElementById('kk-b-period').value = item.period;

      document.getElementById('j6-name').value = item.name || '';
      document.getElementById('j6-b-day').value = item.day;
      document.getElementById('j6-b-month').value = item.month;
      document.getElementById('j6-b-year').value = item.year;
      document.getElementById('j6-b-hour').value = item.hour;
      document.getElementById('j6-b-minute').value = item.minute;
      document.getElementById('j6-b-second').value = item.second;
      document.getElementById('j6-b-period').value = item.period;

      document.getElementById('saved-dialog').close();
      if (state.view === 'moonplanets') {
        document.getElementById('mp-form').requestSubmit();
      } else if (state.view === 'marsnak') {
        document.querySelector('[data-mn-tab="natal"]').click();
        document.getElementById('mn-natal-form').requestSubmit();
      } else if (state.view === 'saturnnak') {
        document.querySelector('[data-sn-tab="natal"]').click();
        document.getElementById('sn-natal-form').requestSubmit();
      } else if (state.view === 'pathirahu') {
        document.querySelector('[data-pr-tab="natal"]').click();
        document.getElementById('pr-natal-form').requestSubmit();
      } else if (state.view === 'paduma') {
        document.querySelector('[data-pd-tab="natal"]').click();
        document.getElementById('pd-natal-form').requestSubmit();
      } else if (state.view === 'sunpata') {
        document.querySelector('[data-sp-tab="natal"]').click();
        document.getElementById('sp-natal-form').requestSubmit();
      } else if (state.view === 'dika') {
        document.querySelector('[data-dk-tab="natal"]').click();
        document.getElementById('dk-natal-form').requestSubmit();
      } else if (state.view === 'kulakula') {
        document.querySelector('[data-kk-tab="natal"]').click();
        document.getElementById('kk-natal-form').requestSubmit();
      } else if (state.view === 'janma6upa') {
        document.querySelector('[data-j6-tab="natal"]').click();
        document.getElementById('j6-natal-form').requestSubmit();
      } else {
        switchView('angaphala');
        switchApTab('natal');
        document.getElementById('natal-form').requestSubmit();
      }
    });
  });

  listEl.querySelectorAll('[data-del-idx]').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = loadSavedCharts().filter((_, i) => i !== Number(btn.dataset.delIdx));
      saveSavedCharts(next);
      renderSavedList();
    });
  });
}

// --- Chapter 3: Mars Nakshatra (အင်္ဂါစီး နက္ခတ်) ---

function renderMarsNakResultCard(title, res, extraMetaHtml = '') {
  const g = res.activeGroup;
  return `
    <article class="entry tone-${g.tone}">
      <div class="entry-heading">
        <span class="badge">${esc(title)}</span>
        <h4>${esc(res.marsNakName)} → ${esc(res.moonNakName)} (${toMM(res.count)} လုံးမြောက်)</h4>
        ${tonePillHtml(g.tone, 'သာမန်')}
      </div>
      <p class="hint" style="margin-top:-4px;">${esc(g.label)}</p>
      <div class="effect-box">${esc(g.effect)}</div>
      ${extraMetaHtml}
    </article>
  `;
}

function renderMarsNakGroupsBlock(title, res) {
  return `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">၂၇</span> ${esc(title)} (အင်္ဂါ · ${esc(res.marsNakName)})</h3>
      </header>
      <div class="system-block-body">
        <div class="anga-grid">
          ${res.groups.map(g => `
            <article class="entry tone-${g.tone}" ${g.isActive ? 'style="box-shadow:0 0 0 2px var(--sky-accent);"' : ''}>
              <div class="entry-heading">
                <span class="badge ${g.isActive ? 'goza' : ''}">${esc(g.label)}</span>
                ${tonePillHtml(g.tone, 'သာမန်')}
              </div>
              <div class="ritual-stars-row">
                ${g.stars.map(s => `<span class="ritual-star-chip ${s.isMoon ? 'is-moon' : ''}">${esc(s.name)}</span>`).join('')}
              </div>
              <p class="anga-effect-text">${esc(g.effect)}</p>
            </article>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

function runMarsNakTransit() {
  const errEl = document.getElementById('mn-tr-error');
  errEl.textContent = '';
  let instant = new Date();
  let isLive = true;

  if (state.mnTrMode === 'custom') {
    try {
      const d = parseDateParts(
        document.getElementById('mn-tr-day'),
        document.getElementById('mn-tr-month'),
        document.getElementById('mn-tr-year')
      );
      const t = parse12Hour(
        normalizeDigits(document.getElementById('mn-tr-hour').value),
        normalizeDigits(document.getElementById('mn-tr-minute').value),
        normalizeDigits(document.getElementById('mn-tr-second').value),
        document.getElementById('mn-tr-period').value
      );
      instant = mstToDate(d.year, d.month, d.day, t.hour24, t.minute, t.second);
      state.mnTrCustomInstant = instant;
      isLive = false;
    } catch (e) {
      errEl.textContent = e.message;
      return;
    }
  }

  const snap = computeSnapshot(instant);
  const mars = snap.planets.find(p => p.id === 'mars');
  const moon = snap.moon;
  const res = computeMarsNakshatra(mars.nakIndex, moon.nakIndex);
  const marsWin = findPlanetNakshatraWindow('mars', instant);
  const moonWin = findPlanetNakshatraWindow('moon', instant);

  const metaHtml = `
    <div class="slot-meta">
      <div class="slot-meta-row"><span class="slot-meta-label">ကောဇာအချိန် (MST)</span><span class="slot-meta-val">${esc(formatMyanmarDateTime(instant))}${isLive ? ' (လက်ရှိ)' : ''}</span></div>
      <div class="slot-meta-row"><span class="slot-meta-label">ကောဇာအင်္ဂါ ဝင်–ထွက်</span><span class="slot-meta-val">${esc(formatRange(marsWin.entry, marsWin.exit))}</span></div>
      <div class="slot-meta-row"><span class="slot-meta-label">ကောဇာတနင်္လာ ဝင်–ထွက်</span><span class="slot-meta-val">${esc(formatRange(moonWin.entry, moonWin.exit))}</span></div>
    </div>
  `;

  document.getElementById('mn-transit-output').innerHTML =
    `<div style="margin-bottom:16px;">${renderMarsNakResultCard('ကောဇာအင်္ဂါ + ကောဇာတနင်္လာ', res, metaHtml)}</div>` +
    renderMarsNakGroupsBlock('ကောဇာအင်္ဂါစီး နက္ခတ် (၈) အုပ်စု', res);
}

function runMarsNakNatal(birthInstant, transitInstant, personName, isLiveTransit) {
  const nSnap = computeSnapshot(birthInstant);
  const tSnap = computeSnapshot(transitInstant);
  const nMars = nSnap.planets.find(p => p.id === 'mars');
  const nMoon = nSnap.moon;
  const tMars = tSnap.planets.find(p => p.id === 'mars');
  const tMoon = tSnap.moon;

  const resNN = computeMarsNakshatra(nMars.nakIndex, nMoon.nakIndex);
  const resNT = computeMarsNakshatra(nMars.nakIndex, tMoon.nakIndex);
  const resTT = computeMarsNakshatra(tMars.nakIndex, tMoon.nakIndex);
  const tMoonWin = findPlanetNakshatraWindow('moon', transitInstant);

  const titlePrefix = personName ? `${personName} — ` : '';
  const overviewHtml = `
    <section class="overview-card">
      <div class="overview-top">
        <div>
          <p class="eyebrow">${esc(titlePrefix)}အင်္ဂါစီး နက္ခတ်</p>
          <h2>မူလအင်္ဂါ · ${esc(nMars.nakName)} · မူလစန်း · ${esc(nMoon.nakName)}</h2>
        </div>
      </div>
      <div class="basis-chips">
        <span class="basis-chip"><strong>မွေးချိန် (MST):</strong> ${esc(formatMyanmarDateTime(birthInstant))}</span>
        <span class="basis-chip"><strong>ကောဇာအချိန်:</strong> ${esc(formatMyanmarDateTime(transitInstant))}${isLiveTransit ? ' (လက်ရှိ)' : ''}</span>
        <span class="basis-chip"><strong>ကောဇာအင်္ဂါ:</strong> ${esc(tMars.nakName)}</span>
        <span class="basis-chip"><strong>ကောဇာစန်း:</strong> ${esc(tMoon.nakName)} (${esc(formatRange(tMoonWin.entry, tMoonWin.exit))})</span>
      </div>
    </section>
  `;

  document.getElementById('mn-natal-output').innerHTML =
    overviewHtml +
    `<div class="anga-grid" style="margin-bottom:18px;">
      ${renderMarsNakResultCard('မူလအင်္ဂါ + မူလတနင်္လာ', resNN)}
      ${renderMarsNakResultCard('မူလအင်္ဂါ + ကောဇာတနင်္လာ', resNT)}
      ${renderMarsNakResultCard('ကောဇာအင်္ဂါ + ကောဇာတနင်္လာ', resTT)}
    </div>` +
    renderMarsNakGroupsBlock('မူလအင်္ဂါစီး နက္ခတ် (၈) အုပ်စု (ကောဇာစန်းပြ)', resNT) +
    renderMarsNakGroupsBlock('ကောဇာအင်္ဂါစီး နက္ခတ် (၈) အုပ်စု', resTT);
}

// --- Navigation ---

function switchApTab(tabName) {
  if (!AP_TABS.includes(tabName)) tabName = 'natal';
  state.apTab = tabName;
  AP_TABS.forEach(t => {
    const el = document.getElementById(`ap-panel-${t}`);
    if (el) el.hidden = t !== tabName;
  });
  document.querySelectorAll('[data-ap-tab]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.apTab === tabName));
  });
  if (tabName === 'quick') runQuickCalculation();
  if (tabName === 'cycle27') runCycle27Calculation();
  if (tabName === 'ref') {
    renderTables();
    renderGuide();
  }
}

// --- Chapter 4: Saturn Nakshatra (စနေကနေ ယူတဲ့ နက္ခတ်) ---

function renderSaturnNakCard(title, res, saturnWin = null) {
  const g = res.activeGroup;
  let metaHtml = '';
  if (saturnWin?.entry) {
    const effectEnd = new Date(saturnWin.entry.getTime() + g.durationDays * 86400000);
    metaHtml = `
      <div class="slot-meta">
        <div class="slot-meta-row"><span class="slot-meta-label">စနေစီးနက္ခတ် ဝင်–ထွက် (MST)</span><span class="slot-meta-val">${esc(formatRange(saturnWin.entry, saturnWin.exit))}</span></div>
        <div class="slot-meta-row"><span class="slot-meta-label">အကျိုးပေးကာလ (${esc(g.durationLabel)})</span><span class="slot-meta-val">${esc(formatMyanmarDate(saturnWin.entry))} – ${esc(formatMyanmarDate(effectEnd))}</span></div>
      </div>
    `;
  }
  return `
    <article class="entry tone-${g.tone}">
      <div class="entry-heading">
        <span class="badge">${esc(title)}</span>
        <h4>${esc(res.saturnNakName)} → ${esc(res.janmaNakName)} (${toMM(res.count)} လုံးမြောက်)</h4>
        ${tonePillHtml(g.tone, 'သာမန်')}
      </div>
      <p class="hint" style="margin-top:-4px;">${esc(g.label)} · ${esc(g.durationLabel)}</p>
      <div class="effect-box">${esc(g.effect)}</div>
      ${metaHtml}
    </article>
  `;
}

function renderSaturnNakGroupsBlock(title, res) {
  return `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">၂၇</span> ${esc(title)} (စနေ · ${esc(res.saturnNakName)})</h3>
      </header>
      <div class="system-block-body">
        <div class="anga-grid">
          ${res.groups.map(g => `
            <article class="entry tone-${g.tone}" ${g.isActive ? 'style="box-shadow:0 0 0 2px var(--sky-accent);"' : ''}>
              <div class="entry-heading">
                <span class="badge ${g.isActive ? 'goza' : ''}">${esc(g.label)}</span>
                <span class="pill neutral">${esc(g.durationLabel)}</span>
                ${tonePillHtml(g.tone, 'သာမန်')}
              </div>
              <div class="ritual-stars-row">
                ${g.stars.map(s => `<span class="ritual-star-chip ${s.isJanma ? 'is-moon' : ''}">${esc(s.name)}</span>`).join('')}
              </div>
              <p class="anga-effect-text">${esc(g.effect)}</p>
            </article>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

function runSaturnNakQuick() {
  const errEl = document.getElementById('sn-tr-error');
  errEl.textContent = '';
  const janmaIdx = Number(document.getElementById('sn-nak-select').value);
  let instant = new Date();
  if (state.snTrMode === 'custom') {
    try {
      const d = parseDateParts(
        document.getElementById('sn-tr-day'),
        document.getElementById('sn-tr-month'),
        document.getElementById('sn-tr-year')
      );
      const t = parse12Hour(
        normalizeDigits(document.getElementById('sn-tr-hour').value),
        normalizeDigits(document.getElementById('sn-tr-minute').value),
        normalizeDigits(document.getElementById('sn-tr-second').value),
        document.getElementById('sn-tr-period').value
      );
      instant = mstToDate(d.year, d.month, d.day, t.hour24, t.minute, t.second);
      state.snTrCustomInstant = instant;
    } catch (e) {
      errEl.textContent = e.message;
      return;
    }
  }
  const snap = computeSnapshot(instant);
  const sat = snap.planets.find(p => p.id === 'saturn');
  const satWin = findPlanetNakshatraWindow('saturn', instant);
  const res = computeSaturnNakshatra(sat.nakIndex, janmaIdx);

  document.getElementById('sn-quick-output').innerHTML =
    `<div style="margin-bottom:16px;">${renderSaturnNakCard('ကောဇာစနေ → ဇနမနက္ခတ်', res, satWin)}</div>` +
    renderSaturnNakGroupsBlock('ကောဇာစနေစီး နက္ခတ် (၈) အုပ်စု', res);
}

function runSaturnNakNatal(birthInstant, transitInstant, personName, isLiveTransit) {
  const nSnap = computeSnapshot(birthInstant);
  const tSnap = computeSnapshot(transitInstant);
  const nSat = nSnap.planets.find(p => p.id === 'saturn');
  const tSat = tSnap.planets.find(p => p.id === 'saturn');
  const janmaIdx = nSnap.moon.nakIndex;
  const tSatWin = findPlanetNakshatraWindow('saturn', transitInstant);

  const resTransit = computeSaturnNakshatra(tSat.nakIndex, janmaIdx);
  const resNatal = computeSaturnNakshatra(nSat.nakIndex, janmaIdx);

  const titlePrefix = personName ? `${personName} — ` : '';
  const overviewHtml = `
    <section class="overview-card">
      <div class="overview-top">
        <div>
          <p class="eyebrow">${esc(titlePrefix)}စနေကနေ ယူတဲ့ နက္ခတ်</p>
          <h2>ဇနမနက္ခတ် · ${esc(nSnap.moon.nakName)} (${toMM(nSnap.moon.pada)} ပါဒ်)</h2>
        </div>
      </div>
      <div class="basis-chips">
        <span class="basis-chip"><strong>မွေးချိန် (MST):</strong> ${esc(formatMyanmarDateTime(birthInstant))}</span>
        <span class="basis-chip"><strong>ကောဇာအချိန်:</strong> ${esc(formatMyanmarDateTime(transitInstant))}${isLiveTransit ? ' (လက်ရှိ)' : ''}</span>
        <span class="basis-chip"><strong>ကောဇာစနေ:</strong> ${esc(tSat.nakName)}</span>
        <span class="basis-chip"><strong>မူလစနေ:</strong> ${esc(nSat.nakName)}</span>
      </div>
    </section>
  `;

  document.getElementById('sn-natal-output').innerHTML =
    overviewHtml +
    `<div class="anga-grid" style="margin-bottom:18px;">
      ${renderSaturnNakCard('ကောဇာစနေ → မူလဇနမနက္ခတ်', resTransit, tSatWin)}
      ${renderSaturnNakCard('မူလစနေ → မူလဇနမနက္ခတ်', resNatal)}
    </div>` +
    renderSaturnNakGroupsBlock('ကောဇာစနေစီး နက္ခတ် (၈) အုပ်စု', resTransit);
}

// --- Chapter 5: Pathi Rahu Chakra (ပထိ ရာဟုစက်) ---

function renderPathiSnapshotBlock(label, pr, instant, isLive = false) {
  const sunG = pr.sun.group;
  const moonG = pr.moon.group;
  const rahuG = pr.rahu.group;
  const ketuG = pr.ketu.group;
  const jupG = pr.jupiter.group;

  const m2Card = `
    <article class="entry tone-${pr.method2.tone}">
      <div class="entry-heading">
        <span class="badge goza">ဒုတိယနည်း · တနင်္ဂနွေ(နဂို) + တနင်္လာ(ယာယီ)</span>
        <h4>${esc(sunG.shortName)} (နေ · ${esc(pr.sun.nak28.name)}) + ${esc(moonG.shortName)} (စန်း · ${esc(pr.moon.nak28.name)})</h4>
        ${tonePillHtml(pr.method2.tone, 'သာမန်')}
      </div>
      <div class="effect-box">${esc(pr.method2.text)}</div>
    </article>
  `;

  const rahuCard = `
    <article class="entry tone-caution">
      <div class="entry-heading">
        <span class="badge">ပထမနည်း · ရာဟု</span>
        <h4>${esc(rahuG.name)} · ${esc(pr.rahu.nak28.name)} (${toMM(pr.rahu.nak28.num)})</h4>
        <span class="pill neutral">ကာရက: ${esc(rahuG.karaka)}</span>
      </div>
      <div class="effect-box">${esc(rahuG.rahuEffect)}</div>
      ${pr.jupiterChecksRahu
        ? `<div class="yatra-opportunity">✦ ကြာသပတေး (${esc(pr.jupiter.nak28.name)}) သည် ရာဟုစီးရာ ${esc(rahuG.name)} အုပ်စုထဲတွင် ရှိနေသဖြင့် ရာဟုသည် စိတ်ထင်တိုင်း မသောင်းကျန်းရဲပါ။</div>`
        : `<p class="hint">ကြာသပတေး: ${esc(pr.jupiter.nak28.name)} (${esc(jupG.shortName)})</p>`}
    </article>
  `;

  const ketuCard = `
    <article class="entry tone-${pr.ketu.nak28.group === 'moksha' ? 'good' : 'neutral'}">
      <div class="entry-heading">
        <span class="badge">ပထမနည်း · ကိတ်</span>
        <h4>${esc(ketuG.name)} · ${esc(pr.ketu.nak28.name)} (${toMM(pr.ketu.nak28.num)})</h4>
        <span class="pill neutral">ကာရက: ${esc(ketuG.karaka)}</span>
      </div>
      <div class="effect-box">${esc(ketuG.ketuEffect)}</div>
    </article>
  `;

  const groupsHtml = PATHI_GROUP_ORDER.map(gId => {
    const g = PATHI_GROUPS[gId];
    const stars = NAKSHATRAS_28.filter(n => n.group === gId);
    const occupants = pr.planets28.filter(p => p.nak28.group === gId);
    return `
      <article class="entry">
        <div class="entry-heading">
          <span class="badge">${esc(g.name)}</span>
          <span class="pill neutral">ကာရက · ${esc(g.karaka)}</span>
        </div>
        <div class="ritual-stars-row">
          ${stars.map(s => {
            const here = pr.planets28.filter(p => p.nak28.num === s.num);
            const cls = here.length ? 'is-moon' : '';
            const suffix = here.length ? ` (${here.map(h => h.symbol).join('')})` : '';
            return `<span class="ritual-star-chip ${cls}">${toMM(s.num)}။ ${esc(s.name)}${esc(suffix)}</span>`;
          }).join('')}
        </div>
        ${occupants.length ? `<p class="hint">စီးနေသောဂြိုဟ်: ${occupants.map(o => `${o.symbol}${o.name} (${o.nak28.name})`).join(' · ')}</p>` : ''}
      </article>
    `;
  }).join('');

  return `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">၂၈</span> ${esc(label)} · ${esc(formatMyanmarDateTime(instant))}${isLive ? ' (လက်ရှိ)' : ''}</h3>
      </header>
      <div class="system-block-body">
        ${m2Card}
        <div class="anga-grid">
          ${rahuCard}
          ${ketuCard}
        </div>
        <div class="anga-grid">
          ${groupsHtml}
        </div>
      </div>
    </section>
  `;
}

function runPathiRahuTransit() {
  const errEl = document.getElementById('pr-tr-error');
  errEl.textContent = '';
  let instant = new Date();
  let isLive = true;
  if (state.prTrMode === 'custom') {
    try {
      const d = parseDateParts(
        document.getElementById('pr-tr-day'),
        document.getElementById('pr-tr-month'),
        document.getElementById('pr-tr-year')
      );
      const t = parse12Hour(
        normalizeDigits(document.getElementById('pr-tr-hour').value),
        normalizeDigits(document.getElementById('pr-tr-minute').value),
        normalizeDigits(document.getElementById('pr-tr-second').value),
        document.getElementById('pr-tr-period').value
      );
      instant = mstToDate(d.year, d.month, d.day, t.hour24, t.minute, t.second);
      state.prTrCustomInstant = instant;
      isLive = false;
    } catch (e) {
      errEl.textContent = e.message;
      return;
    }
  }
  const snap = computeSnapshot(instant);
  const pr = computePathiRahu(snap);
  document.getElementById('pr-transit-output').innerHTML =
    renderPathiSnapshotBlock('ကောဇာ ပထိ ရာဟုစက်', pr, instant, isLive);
}

function runPathiRahuNatal(birthInstant, transitInstant, personName, isLiveTransit) {
  const nPr = computePathiRahu(computeSnapshot(birthInstant));
  const tPr = computePathiRahu(computeSnapshot(transitInstant));
  const titlePrefix = personName ? `${personName} — ` : '';
  document.getElementById('pr-natal-output').innerHTML =
    renderPathiSnapshotBlock(`${titlePrefix}ကောဇာ ပထိ ရာဟုစက်`, tPr, transitInstant, isLiveTransit) +
    renderPathiSnapshotBlock(`${titlePrefix}မူလ ပထိ ရာဟုစက်`, nPr, birthInstant, false);
}

function renderPathiRahuRef() {
  const groupCards = PATHI_GROUP_ORDER.map(gId => {
    const g = PATHI_GROUPS[gId];
    const stars = NAKSHATRAS_28.filter(n => n.group === gId);
    return `
      <article class="entry">
        <div class="entry-heading">
          <span class="badge">${esc(g.name)}</span>
          <span class="pill neutral">ကာရက · ${esc(g.karaka)}</span>
        </div>
        <div class="ritual-stars-row">
          ${stars.map(s => `<span class="ritual-star-chip">${toMM(s.num)}။ ${esc(s.name)}</span>`).join('')}
        </div>
      </article>
    `;
  }).join('');

  const m2Rows = [];
  for (const sKey of PATHI_GROUP_ORDER) {
    for (const mKey of PATHI_GROUP_ORDER) {
      const entry = PATHI_METHOD2[`${sKey}:${mKey}`];
      m2Rows.push(`
        <tr>
          <td class="nowrap"><strong>${esc(PATHI_GROUPS[sKey].shortName)}</strong></td>
          <td class="nowrap"><strong>${esc(PATHI_GROUPS[mKey].shortName)}</strong></td>
          <td>${esc(entry.text)}</td>
          <td class="nowrap">${tonePillHtml(entry.tone, 'သာမန်')}</td>
        </tr>
      `);
    }
  }

  document.getElementById('pr-ref-output').innerHTML = `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">၂၈</span> ဓမ္မ · အတ္ထ · ကာမ · မောက္ခ နက္ခတ် (၂၈) လုံး</h3>
      </header>
      <div class="system-block-body">
        <div class="anga-grid">${groupCards}</div>
      </div>
    </section>
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">၁၆</span> ဒုတိယနည်း — တနင်္ဂနွေ(နဂို) နှင့် တနင်္လာ(ယာယီ) ဇယား</h3>
      </header>
      <div class="system-block-body">
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>တနင်္ဂနွေ (နဂို)</th><th>တနင်္လာ (ယာယီ)</th><th>အဟော</th><th>အခြေအနေ</th></tr></thead>
            <tbody>${m2Rows.join('')}</tbody>
          </table>
        </div>
      </div>
    </section>
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">လမ်းညွှန်</span> ကျမ်းပါ ရှင်းလင်းချက်များ</h3>
      </header>
      <div class="system-block-body">
        <div class="notes-list">
          ${PATHI_NOTES.map(n => `<article class="note-card"><h4>${esc(n.title)}</h4><p>${esc(n.body)}</p></article>`).join('')}
        </div>
      </div>
    </section>
  `;
}

// --- Chapter 6: Chatu Pabba & Pancha Pabba Chakra (စတုပဗ္ဗစက်နဲ့ ပဉ္စပဗ္ဗစက်) ---

function runPabbaCalculation() {
  const initNum = Number(document.getElementById('pb-init-nak').value);
  const gender = document.getElementById('pb-gender').value;
  const targetRaw = document.getElementById('pb-target-nak').value;
  const targetNum = targetRaw ? Number(targetRaw) : null;
  const res = computePabba(initNum, gender, targetNum);

  const overviewHtml = `
    <section class="overview-card">
      <div class="overview-top">
        <div>
          <p class="eyebrow">${esc(res.starGender.label)} · သုံးရမည့်စက်</p>
          <h2>${esc(res.chakraName)}</h2>
        </div>
        <span class="pill neutral">${esc(res.initiatorNakName)} · ${esc(res.initGroup.name)}</span>
      </div>
    </section>
  `;

  const verdictHtml = res.comparison
    ? `
      <article class="entry tone-${res.comparison.tone}" style="margin-bottom:16px;">
        <div class="entry-heading">
          <span class="badge ${res.comparison.sameGroup ? 'goza' : ''}">${esc(res.initiatorNakName)} (${esc(res.initGroup.name)}) → ${esc(res.targetNakName)} (${esc(res.targetGroup.name)})</span>
          ${tonePillHtml(res.comparison.tone, 'သာမန်')}
        </div>
        <div class="effect-box">${esc(res.comparison.verdict)}</div>
        <p class="hint">${esc(res.comparison.detail)}</p>
      </article>
    `
    : '';

  const groupsHtml = `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">၂၈</span> ${esc(res.chakraName)} အုပ်စုများ</h3>
      </header>
      <div class="system-block-body">
        <div class="anga-grid">
          ${res.groups.map(g => `
            <article class="entry ${g.isInitGroup ? 'tone-caution' : 'tone-good'}" ${g.isInitGroup ? 'style="box-shadow:0 0 0 2px #8c341d;"' : g.isTargetGroup ? 'style="box-shadow:0 0 0 2px var(--sky-accent);"' : ''}>
              <div class="entry-heading">
                <span class="badge ${g.isInitGroup ? 'goza' : ''}">${esc(g.name)}</span>
                ${g.isInitGroup ? '<span class="pill caution">မိမိအုပ်စု (ရေရှည်ရှောင်ရန်)</span>' : '<span class="pill good">အုပ်စုမတူ (ကောင်း)</span>'}
              </div>
              <div class="ritual-stars-row">
                ${g.starObjs.map(s => {
                  const cls = s.isInit ? 'is-overlap' : s.isTarget ? 'is-moon' : '';
                  return `<span class="ritual-star-chip ${cls}">${esc(s.name)}</span>`;
                }).join('')}
              </div>
            </article>
          `).join('')}
        </div>
      </div>
    </section>
  `;

  document.getElementById('pb-output').innerHTML = overviewHtml + verdictHtml + groupsHtml;
}

function renderPabbaRef() {
  const genderHtml = `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">၂၇</span> ဖိုဓာတ် · မဓာတ် · နပုန်းဓာတ် နက္ခတ်မူ</h3>
      </header>
      <div class="system-block-body">
        <div class="anga-grid">
          <article class="entry">
            <div class="entry-heading"><span class="badge">အဖိုဓာတ် (၁၄ လုံး)</span><span class="pill neutral">ပဉ္စပဗ္ဗစက်</span></div>
            <div class="ritual-stars-row">${MALE_STARS.map(n => `<span class="ritual-star-chip">${esc(nak28Name(n))}</span>`).join('')}</div>
          </article>
          <article class="entry">
            <div class="entry-heading"><span class="badge">အမဓာတ် (၁၀ လုံး)</span><span class="pill neutral">စတုပဗ္ဗစက်</span></div>
            <div class="ritual-stars-row">${FEMALE_STARS.map(n => `<span class="ritual-star-chip">${esc(nak28Name(n))}</span>`).join('')}</div>
          </article>
          <article class="entry">
            <div class="entry-heading"><span class="badge">နပုန်းဓာတ် (၃ လုံး)</span><span class="pill neutral">ကျား=ပဉ္စ / မ=စတု</span></div>
            <div class="ritual-stars-row">${NEUTER_STARS.map(n => `<span class="ritual-star-chip">${esc(nak28Name(n))}</span>`).join('')}</div>
          </article>
        </div>
      </div>
    </section>
  `;

  const renderChakraTable = (title, groups) => `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">၂၈</span> ${esc(title)}</h3>
      </header>
      <div class="system-block-body">
        <div class="anga-grid">
          ${groups.map(g => `
            <article class="entry">
              <div class="entry-heading"><span class="badge">${esc(g.name)}</span></div>
              <div class="ritual-stars-row">${g.stars.map(n => `<span class="ritual-star-chip">${esc(nak28Name(n))}</span>`).join('')}</div>
            </article>
          `).join('')}
        </div>
      </div>
    </section>
  `;

  const benefitsHtml = `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">ပဗ္ဗ</span> ပဗ္ဗ၏ အကျိုးကျေးဇူးများ နှင့် လမ်းညွှန်</h3>
      </header>
      <div class="system-block-body">
        <div class="note-card">
          <h4>ပဗ္ဗ အကျိုးကျေးဇူး (၁၇) ချက်</h4>
          <ul style="margin:8px 0 0;padding-inline-start:20px;">
            ${PABBA_BENEFITS.map(b => `<li>${esc(b)}</li>`).join('')}
          </ul>
        </div>
        <div class="notes-list">
          ${PABBA_NOTES.map(n => `<article class="note-card"><h4>${esc(n.title)}</h4><p>${esc(n.body)}</p></article>`).join('')}
        </div>
      </div>
    </section>
  `;

  document.getElementById('pb-ref-output').innerHTML =
    genderHtml +
    renderChakraTable('စတုပဗ္ဗစက် (ကြတ္တိကာမှ စ — ၄ အုပ်စု)', CHATU_PABBA) +
    renderChakraTable('ပဉ္စပဗ္ဗစက် (မိဂသီမှ စ — ၅ အုပ်စု)', PANCHA_PABBA) +
    benefitsHtml;
}

// --- Chapter 7: House / City Conquest Nakshatras (မြို့သိမ်း၊ အိမ်သိမ်းတဲ့ နက္ခတ်တွေ) ---

function runHouseNakshatra() {
  const errEl = document.getElementById('hn-error');
  errEl.textContent = '';
  let instant = new Date();
  let isLive = true;
  if (document.getElementById('hn-mode').value === 'custom') {
    try {
      const d = parseDateParts(
        document.getElementById('hn-day'),
        document.getElementById('hn-month'),
        document.getElementById('hn-year')
      );
      const t = parse12Hour(
        normalizeDigits(document.getElementById('hn-hour').value),
        normalizeDigits(document.getElementById('hn-minute').value),
        normalizeDigits(document.getElementById('hn-second').value),
        document.getElementById('hn-period').value
      );
      instant = mstToDate(d.year, d.month, d.day, t.hour24, t.minute, t.second);
      isLive = false;
    } catch (e) {
      errEl.textContent = e.message;
      return;
    }
  }

  const snap = computeSnapshot(instant);
  const res = computeHouseNakshatra(snap.sun.nakIndex, snap.moon.nakIndex);
  const sunWin = findPlanetNakshatraWindow('sun', instant);
  const moonWin = findPlanetNakshatraWindow('moon', instant);
  const g = res.activeGroup;

  const activeCard = `
    <article class="entry tone-${g.tone}" style="margin-bottom:16px;">
      <div class="entry-heading">
        <span class="badge goza">နေ · ${esc(res.sunNakName)} → စန်း · ${esc(res.moonNakName)} (${toMM(res.count)} လုံးမြောက်)</span>
        <span class="pill neutral">${esc(g.origin)}</span>
        ${tonePillHtml(g.tone, 'သာမန်')}
      </div>
      <div class="effect-box">${esc(g.effect)}</div>
      <div class="slot-meta">
        <div class="slot-meta-row"><span class="slot-meta-label">ကောဇာအချိန် (MST)</span><span class="slot-meta-val">${esc(formatMyanmarDateTime(instant))}${isLive ? ' (လက်ရှိ)' : ''}</span></div>
        <div class="slot-meta-row"><span class="slot-meta-label">ကောဇာတနင်္လာ ဝင်–ထွက်</span><span class="slot-meta-val">${esc(formatRange(moonWin.entry, moonWin.exit))}</span></div>
        <div class="slot-meta-row"><span class="slot-meta-label">ကောဇာတနင်္ဂနွေ ဝင်–ထွက်</span><span class="slot-meta-val">${esc(formatRange(sunWin.entry, sunWin.exit))}</span></div>
      </div>
    </article>
  `;

  const groupsBlock = `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">၂၇</span> ကောဇာတနင်္ဂနွေ (${esc(res.sunNakName)}) မှ နက္ခတ် (၇) အုပ်စု</h3>
      </header>
      <div class="system-block-body">
        <div class="anga-grid">
          ${res.groups.map(grp => `
            <article class="entry tone-${grp.tone}" ${grp.isActive ? 'style="box-shadow:0 0 0 2px var(--sky-accent);"' : ''}>
              <div class="entry-heading">
                <span class="badge ${grp.isActive ? 'goza' : ''}">${esc(grp.label)}</span>
                <span class="pill neutral">${esc(grp.origin)}</span>
                ${tonePillHtml(grp.tone, 'သာမန်')}
              </div>
              <div class="ritual-stars-row">
                ${grp.stars.map(s => `<span class="ritual-star-chip ${s.isMoon ? 'is-moon' : ''}">${esc(s.name)}</span>`).join('')}
              </div>
              <p class="anga-effect-text">${esc(grp.effect)}</p>
            </article>
          `).join('')}
        </div>
        <details class="sub-details">
          <summary>ကျမ်းပါ မှတ်ချက်များ</summary>
          <div class="notes-list">
            ${HOUSE_NAK_NOTES.map(n => `<article class="note-card"><p>${esc(n)}</p></article>`).join('')}
          </div>
        </details>
      </div>
    </section>
  `;

  document.getElementById('hn-output').innerHTML = activeCard + groupsBlock;
}

// --- Chapter 8: Paduma Chakra (ပဒုမ္မာစက်) ---

function renderPadumaGrid(transitZoneId = null, natalZoneId = null) {
  const oppTransit = transitZoneId ? PADUMA_ZONES[transitZoneId]?.oppositeId : null;
  const oppNatal = natalZoneId ? PADUMA_ZONES[natalZoneId]?.oppositeId : null;

  return `
    <div class="paduma-grid">
      ${PADUMA_GRID_ORDER.map(zId => {
        const z = PADUMA_ZONES[zId];
        const isTr = zId === transitZoneId;
        const isNt = zId === natalZoneId;
        const isOpp = !isTr && !isNt && (zId === oppTransit || zId === oppNatal);
        const cls = [
          'paduma-cell',
          zId === 'center' ? 'is-center' : '',
          isTr ? 'is-transit' : '',
          isNt ? 'is-natal' : '',
          isOpp ? 'is-opposite' : '',
        ].filter(Boolean).join(' ');
        const tags = [];
        if (isTr) tags.push('<span class="pill caution">ကောဇာစနေ</span>');
        if (isNt) tags.push('<span class="pill neutral">မူလစနေ</span>');
        if (!isTr && !isNt && zId === oppTransit && zId !== 'center') tags.push('<span class="pill good">ကောဇာ သမသတ်</span>');
        if (!isTr && !isNt && zId === oppNatal && zId !== 'center' && oppNatal !== oppTransit) tags.push('<span class="pill good">မူလ သမသတ်</span>');
        return `
          <div class="${cls}">
            <div class="paduma-dir">${esc(z.shortName)}</div>
            <div class="paduma-stars">${z.stars.map(i => esc(NAKSHATRAS[i])).join(' · ')}</div>
            ${tags.length ? `<div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:4px;">${tags.join('')}</div>` : ''}
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderPadumaCard(label, pd, win = null) {
  const z = pd.zone;
  const opp = pd.opposite;
  return `
    <article class="entry tone-caution">
      <div class="entry-heading">
        <span class="badge goza">${esc(label)}</span>
        <h4>${esc(pd.nakName)} → ${esc(z.name)}</h4>
      </div>
      ${z.centerNote ? `<div class="effect-box">${esc(z.centerNote)}</div>` : ''}
      <div class="slot-meta">
        <div class="slot-meta-row"><span class="slot-meta-label">ရှောင်ရန် / ကျောပေးရန် အရပ်</span><span class="slot-meta-val"><strong>${esc(z.name)}</strong> (ဤအရပ်ကို ကျောပေးထားပါ)</span></div>
        <div class="slot-meta-row"><span class="slot-meta-label">သမသတ် (တိုင်ပင်/ယတြာ/အလှူ)</span><span class="slot-meta-val"><strong>${esc(opp.name)}</strong> — ${esc(opp.counselGroup)}</span></div>
        <div class="slot-meta-row"><span class="slot-meta-label">စနေရှိရာအရပ် (တိုင်ပင်ရန် သတိပြု)</span><span class="slot-meta-val">${esc(z.counselGroup)}</span></div>
        <div class="slot-meta-row"><span class="slot-meta-label">ယတြာပြုလုပ်ရန် နေရာ</span><span class="slot-meta-val">${esc(z.yatraPlace)}</span></div>
        ${win?.entry ? `<div class="slot-meta-row"><span class="slot-meta-label">စနေစီးနက္ခတ် ဝင်–ထွက် (MST)</span><span class="slot-meta-val">${esc(formatRange(win.entry, win.exit))}</span></div>` : ''}
      </div>
    </article>
  `;
}

function runPadumaTransit() {
  const errEl = document.getElementById('pd-tr-error');
  errEl.textContent = '';
  let instant = new Date();
  let isLive = true;
  if (document.getElementById('pd-tr-mode').value === 'custom') {
    try {
      const d = parseDateParts(
        document.getElementById('pd-tr-day'),
        document.getElementById('pd-tr-month'),
        document.getElementById('pd-tr-year')
      );
      const t = parse12Hour(
        normalizeDigits(document.getElementById('pd-tr-hour').value),
        normalizeDigits(document.getElementById('pd-tr-minute').value),
        normalizeDigits(document.getElementById('pd-tr-second').value),
        document.getElementById('pd-tr-period').value
      );
      instant = mstToDate(d.year, d.month, d.day, t.hour24, t.minute, t.second);
      isLive = false;
    } catch (e) {
      errEl.textContent = e.message;
      return;
    }
  }
  const snap = computeSnapshot(instant);
  const sat = snap.planets.find(p => p.id === 'saturn');
  const satWin = findPlanetNakshatraWindow('saturn', instant);
  const pd = findPadumaZone(sat.nakIndex);

  document.getElementById('pd-transit-output').innerHTML = `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">စနေ</span> ကောဇာ ပဒုမ္မာစက် · ${esc(formatMyanmarDateTime(instant))}${isLive ? ' (လက်ရှိ)' : ''}</h3>
      </header>
      <div class="system-block-body">
        ${renderPadumaCard('ကောဇာစနေ', pd, satWin)}
        ${renderPadumaGrid(pd.zone.id, null)}
      </div>
    </section>
  `;
}

function runPadumaNatal(birthInstant, transitInstant, personName, isLiveTransit) {
  const nSat = computeSnapshot(birthInstant).planets.find(p => p.id === 'saturn');
  const tSat = computeSnapshot(transitInstant).planets.find(p => p.id === 'saturn');
  const tSatWin = findPlanetNakshatraWindow('saturn', transitInstant);
  const nPd = findPadumaZone(nSat.nakIndex);
  const tPd = findPadumaZone(tSat.nakIndex);

  const titlePrefix = personName ? `${personName} — ` : '';
  const isConflict = tPd.zone.id === nPd.opposite.id && nPd.zone.id !== 'center';
  const conflictBanner = isConflict
    ? `<div class="yatra-opportunity" style="border-color:#d8a391;background:#fff1eb;color:#8c341d;">⚠ ယခု ကောဇာစနေ (${esc(tPd.zone.shortName)}) သည် မူလစနေ၏ သမသတ်အရပ် (${esc(nPd.opposite.shortName)} — ${esc(nPd.opposite.counselGroup)}) တွင် ရောက်နေသဖြင့် ထိုသူများနှင့် တိုင်ပင်ဆုံးဖြတ်ရာတွင် အထူးသတိပြုပါ။</div>`
    : '';

  document.getElementById('pd-natal-output').innerHTML = `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">စနေ</span> ${esc(titlePrefix)}မူလ + ကောဇာ ပဒုမ္မာစက်</h3>
      </header>
      <div class="system-block-body">
        ${conflictBanner}
        <div class="anga-grid">
          ${renderPadumaCard('မူလစနေ', nPd)}
          ${renderPadumaCard(`ကောဇာစနေ${isLiveTransit ? ' (လက်ရှိ)' : ''}`, tPd, tSatWin)}
        </div>
        ${renderPadumaGrid(tPd.zone.id, nPd.zone.id)}
      </div>
    </section>
  `;
}

function renderPadumaRef() {
  const rows = Object.values(PADUMA_ZONES).map(z => `
    <tr>
      <td class="nowrap"><strong>${esc(z.name)}</strong></td>
      <td>${z.stars.map(i => esc(NAKSHATRAS[i])).join('၊ ')}</td>
      <td class="nowrap">${esc(PADUMA_ZONES[z.oppositeId].shortName)}</td>
      <td>${esc(z.counselGroup)}</td>
    </tr>
  `).join('');

  document.getElementById('pd-ref-output').innerHTML = `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">၉</span> ပဒုမ္မာစက် (အမြဲတမ်း ပုံသေ ၉ ကွက်)</h3>
      </header>
      <div class="system-block-body">
        ${renderPadumaGrid(null, null)}
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>အရပ်မျက်နှာ</th><th>နက္ခတ် (၃) လုံး</th><th>သမသတ်</th><th>တိုင်ပင်/ယတြာ/အလှူ ပုဂ္ဂိုလ်</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    </section>
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">လမ်းညွှန်</span> ကျမ်းပါ အသုံးပြုပုံ နှင့် ယတြာလမ်းညွှန်</h3>
      </header>
      <div class="system-block-body">
        <div class="notes-list">
          ${PADUMA_NOTES.map(n => `<article class="note-card"><h4>${esc(n.title)}</h4><p>${esc(n.body)}</p></article>`).join('')}
        </div>
      </div>
    </section>
  `;
}

// --- Chapter 9: Sun Pata & Ravi Yoga Nakshatras (ရှာမပြီးသေးသော နက္ခတ်များ) ---

function renderSunPataBlock(title, sp, instant, isLive = false, extraJanmaIdx = null) {
  const janmaMatch = extraJanmaIdx != null ? sp.items.find(it => it.nakIndex === extraJanmaIdx) : null;
  const alerts = [];
  if (sp.moonMatch) {
    alerts.push(`<div class="yatra-opportunity" ${sp.moonMatch.isRaviYoga ? '' : 'style="border-color:#d8a391;background:#fff1eb;color:#8c341d;"'}>✦ စန်း (${esc(sp.moonMatch.nakName)}) သည် <strong>${esc(sp.moonMatch.name)}</strong> (${toMM(sp.moonMatch.count)} လုံးမြောက် · ${esc(sp.moonMatch.category)}) တွင် ယှဉ်နေပါသည်။</div>`);
  }
  if (janmaMatch) {
    alerts.push(`<div class="yatra-opportunity" ${janmaMatch.isRaviYoga ? '' : 'style="border-color:#d8a391;background:#fff1eb;color:#8c341d;"'}>✦ မူလဇနမနက္ခတ် (${esc(janmaMatch.nakName)}) သည် ကောဇာနေမှ <strong>${esc(janmaMatch.name)}</strong> (${toMM(janmaMatch.count)} လုံးမြောက်) တွင် ကျရောက်နေပါသည်။</div>`);
  }
  if (sp.vikaraRahuAlert) {
    alerts.push('<div class="yatra-opportunity" style="border-color:#d8a391;background:#fff1eb;color:#8c341d;">⚠ ဝိကာရနက္ခတ်တွင် ရာဟု စီးနေသဖြင့် စိတ်ဖောက်ပြန်/ခံစားမှုပြင်းထန်ခြင်းကို အထူးသတိပြုပါ။</div>');
  }

  return `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">နေ</span> ${esc(title)} (နေ · ${esc(sp.sunNakName)}) · ${esc(formatMyanmarDateTime(instant))}${isLive ? ' (လက်ရှိ)' : ''}</h3>
      </header>
      <div class="system-block-body">
        ${alerts.join('')}
        <div class="anga-grid">
          ${sp.items.map(it => {
            const highlight = it.hasMoon || (extraJanmaIdx != null && it.nakIndex === extraJanmaIdx);
            return `
              <article class="entry tone-${it.tone}" ${highlight ? 'style="box-shadow:0 0 0 2px var(--sky-accent);"' : ''}>
                <div class="entry-heading">
                  <span class="badge ${it.isRaviYoga ? '' : 'goza'}">${toMM(it.count)} လုံး · ${esc(it.name)}</span>
                  <h4>${esc(it.nakName)}</h4>
                  <span class="pill ${it.isRaviYoga ? 'good' : 'caution'}">${esc(it.category)}</span>
                </div>
                <p class="anga-effect-text">${esc(it.shortEffect)}</p>
                ${it.occupants.length ? `<div class="ritual-stars-row">${it.occupants.map(o => `<span class="ritual-star-chip ${o.id === 'moon' || o.id === 'rahu' ? 'is-moon' : ''}">${esc(o.symbol)} ${esc(o.name)}</span>`).join('')}</div>` : ''}
              </article>
            `;
          }).join('')}
        </div>
      </div>
    </section>
  `;
}

function runSunPataTransit() {
  const errEl = document.getElementById('sp-tr-error');
  errEl.textContent = '';
  let instant = new Date();
  let isLive = true;
  if (document.getElementById('sp-tr-mode').value === 'custom') {
    try {
      const d = parseDateParts(
        document.getElementById('sp-tr-day'),
        document.getElementById('sp-tr-month'),
        document.getElementById('sp-tr-year')
      );
      const t = parse12Hour(
        normalizeDigits(document.getElementById('sp-tr-hour').value),
        normalizeDigits(document.getElementById('sp-tr-minute').value),
        normalizeDigits(document.getElementById('sp-tr-second').value),
        document.getElementById('sp-tr-period').value
      );
      instant = mstToDate(d.year, d.month, d.day, t.hour24, t.minute, t.second);
      isLive = false;
    } catch (e) {
      errEl.textContent = e.message;
      return;
    }
  }
  const snap = computeSnapshot(instant);
  const sp = computeSunPata(snap.sun.nakIndex, snap.planets);
  document.getElementById('sp-transit-output').innerHTML =
    renderSunPataBlock('ကောဇာ တနင်္ဂနွေမှ ပါတ / ရဝိယုဂ် နက္ခတ် (၆) လုံး', sp, instant, isLive);
}

function runSunPataNatal(birthInstant, transitInstant, personName, isLiveTransit) {
  const nSnap = computeSnapshot(birthInstant);
  const tSnap = computeSnapshot(transitInstant);
  const nSp = computeSunPata(nSnap.sun.nakIndex, nSnap.planets);
  const tSp = computeSunPata(tSnap.sun.nakIndex, tSnap.planets);
  const titlePrefix = personName ? `${personName} — ` : '';
  document.getElementById('sp-natal-output').innerHTML =
    renderSunPataBlock(`${titlePrefix}မူလဇာတာ (နေ → မူလဂြိုဟ်များ)`, nSp, birthInstant, false) +
    renderSunPataBlock(`${titlePrefix}ကောဇာ (နေ → ကောဇာဂြိုဟ်များ)`, tSp, transitInstant, isLiveTransit, nSnap.moon.nakIndex);
}

function renderSunPataRef() {
  document.getElementById('sp-ref-output').innerHTML = `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">၆</span> တနင်္ဂနွေစီးနက္ခတ်မှ ပါတ / ရဝိယုဂ် နက္ခတ် (၆) လုံး အသေးစိတ်</h3>
      </header>
      <div class="system-block-body">
        <div class="notes-list">
          ${SUN_PATA_STARS.map(s => `
            <article class="note-card">
              <h4>${toMM(s.count)} လုံးမြောက် — ${esc(s.name)} (${esc(s.category)})</h4>
              <p>${esc(s.detail)}</p>
              ${s.remedies.length ? `<ul style="margin:8px 0 0;padding-inline-start:20px;">${s.remedies.map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
            </article>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

// --- Chapter 10: Nakshatra Dika Chakra (နက္ခတ္တ ဒိက စက်) ---

function renderDikaGrid(dk = null) {
  return `
    <div class="paduma-grid">
      ${DIKA_GRID_ORDER.map(zId => {
        if (zId === 'center') {
          return `
            <div class="paduma-cell is-center">
              <div class="paduma-dir">နက္ခတ္တ ဒိက စက်</div>
              <div class="paduma-stars">အရပ် ၈ မျက်နှာ<br>၂၈ နက္ခတ်</div>
            </div>
          `;
        }
        const d = DIKA_DIRECTIONS[zId];
        const occ = dk ? (dk.byDirection[zId] || []) : [];
        const cls = [
          'paduma-cell',
          d.isWealthZone ? 'is-opposite' : '',
          occ.length && d.isWealthZone ? 'is-natal' : '',
        ].filter(Boolean).join(' ');
        return `
          <div class="${cls}">
            <div class="paduma-dir">${esc(d.shortName)}${d.isFastZone ? ' ★' : d.isWealthZone ? ' ☆' : ''}</div>
            <div class="paduma-stars">${esc(d.starsLabel)}</div>
            ${occ.length ? `<div style="display:flex;flex-wrap:wrap;gap:3px;justify-content:center;margin-top:4px;">${occ.map(p => `<span class="pill ${p.dika.isWealthStar ? 'good' : 'neutral'}">${esc(p.symbol)}${esc(p.name)}${p.isBirthDayPlanet ? '(နံ)' : ''}</span>`).join('')}</div>` : ''}
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderDikaBlock(title, dk, instant, isLive = false) {
  const count = dk.wealthPlanets.length;
  const statusTone = dk.hasWealthYoga ? 'good' : 'neutral';
  const summaryHtml = `
    <article class="entry tone-${statusTone}">
      <div class="entry-heading">
        <span class="badge">ချမ်းသာ/ကျော်ကြား နက္ခတ်ဝင် ဂြိုဟ်</span>
        <h4>${toMM(count)} လုံး (အရှေ့/အနောက်တောင် အမြန် · ${toMM(dk.fastPlanets.length)} လုံး)</h4>
        ${dk.hasWealthYoga ? '<span class="pill good">၃ လုံးနှင့်အထက် (ထင်ရှား)</span>' : '<span class="pill neutral">၃ လုံးအောက်</span>'}
      </div>
      <div class="slot-meta">
        <div class="slot-meta-row"><span class="slot-meta-label">ချမ်းသာ/ကျော်ကြား ဂြိုဟ်များ</span><span class="slot-meta-val">${dk.wealthPlanets.length ? dk.wealthPlanets.map(p => `${p.symbol}${p.name} (${p.dika.nak28.name} · ${p.dika.dir.shortName})`).join('၊ ') : 'မရှိပါ'}</span></div>
        <div class="slot-meta-row"><span class="slot-meta-label">အလွယ် (၈) လုံးစနစ် (အနုရာဓ–ဓနသိဒ္ဓိ)</span><span class="slot-meta-val">${toMM(dk.shortcutPlanets.length)} လုံး${dk.shortcutPlanets.length ? ` — ${dk.shortcutPlanets.map(p => `${p.symbol}${p.name}`).join('၊ ')}` : ''}</span></div>
        ${dk.birthDayPlanet ? `<div class="slot-meta-row"><span class="slot-meta-label">မွေးနံဂြိုဟ်</span><span class="slot-meta-val"><strong>${esc(dk.birthDayPlanet.symbol)} ${esc(dk.birthDayPlanet.name)}</strong> → ${esc(dk.birthDayPlanet.dika.dir.name)} (${esc(dk.birthDayPlanet.dika.nak28.name)})${dk.birthDayPlanet.dika.isWealthStar ? ' ★ ချမ်းသာနက္ခတ်' : ''}</span></div>` : ''}
      </div>
    </article>
  `;

  return `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">ဒိက</span> ${esc(title)} · ${esc(formatMyanmarDateTime(instant))}${isLive ? ' (လက်ရှိ)' : ''}</h3>
      </header>
      <div class="system-block-body">
        ${summaryHtml}
        ${renderDikaGrid(dk)}
      </div>
    </section>
  `;
}

function runDikaTransit() {
  const errEl = document.getElementById('dk-tr-error');
  errEl.textContent = '';
  let instant = new Date();
  let isLive = true;
  if (document.getElementById('dk-tr-mode').value === 'custom') {
    try {
      const d = parseDateParts(
        document.getElementById('dk-tr-day'),
        document.getElementById('dk-tr-month'),
        document.getElementById('dk-tr-year')
      );
      const t = parse12Hour(
        normalizeDigits(document.getElementById('dk-tr-hour').value),
        normalizeDigits(document.getElementById('dk-tr-minute').value),
        normalizeDigits(document.getElementById('dk-tr-second').value),
        document.getElementById('dk-tr-period').value
      );
      instant = mstToDate(d.year, d.month, d.day, t.hour24, t.minute, t.second);
      isLive = false;
    } catch (e) {
      errEl.textContent = e.message;
      return;
    }
  }
  const snap = computeSnapshot(instant);
  const dk = computeDikaChakra(snap, null);
  document.getElementById('dk-transit-output').innerHTML =
    renderDikaBlock('ကောဇာ နက္ခတ္တ ဒိက စက်', dk, instant, isLive);
}

function runDikaNatal(birthInstant, transitInstant, personName, isLiveTransit) {
  const birthWeekday = mstParts(birthInstant).weekday;
  const nDk = computeDikaChakra(computeSnapshot(birthInstant), birthWeekday);
  const tDk = computeDikaChakra(computeSnapshot(transitInstant), birthWeekday);
  const titlePrefix = personName ? `${personName} — ` : '';
  document.getElementById('dk-natal-output').innerHTML =
    renderDikaBlock(`${titlePrefix}မူလ နက္ခတ္တ ဒိက စက်`, nDk, birthInstant, false) +
    renderDikaBlock(`${titlePrefix}ကောဇာ နက္ခတ္တ ဒိက စက်`, tDk, transitInstant, isLiveTransit);
}

function renderDikaRef() {
  const rows = Object.values(DIKA_DIRECTIONS).map(d => `
    <tr>
      <td class="nowrap"><strong>${esc(d.name)}</strong></td>
      <td>${esc(d.starsLabel)}</td>
      <td class="nowrap">${d.isFastZone ? '<span class="pill good">အမြန် ချမ်းသာ/ကျော်ကြား</span>' : d.isWealthZone ? '<span class="pill good">ချမ်းသာ/ကျော်ကြား</span>' : d.id === 'northwest' ? '<span class="pill neutral">ဓနသိဒ္ဓိသာ</span>' : '<span class="pill neutral">သာမန်</span>'}</td>
    </tr>
  `).join('');

  document.getElementById('dk-ref-output').innerHTML = `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">၈</span> နက္ခတ္တ ဒိက စက် (အမြဲတမ်း ပုံသေ ၈ အရပ်)</h3>
      </header>
      <div class="system-block-body">
        ${renderDikaGrid(null)}
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>အရပ်မျက်နှာ</th><th>နက္ခတ် နှင့် ပါဒ်များ</th><th>အဆင့်</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    </section>
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">လမ်းညွှန်</span> ကျမ်းပါ အသုံးပြုပုံ</h3>
      </header>
      <div class="system-block-body">
        <div class="notes-list">
          ${DIKA_NOTES.map(n => `<article class="note-card"><h4>${esc(n.title)}</h4><p>${esc(n.body)}</p></article>`).join('')}
        </div>
      </div>
    </section>
  `;
}

// --- Chapter 11: Swarodaya Kulakula Chakra (သရောဒယရဲ့ ကုလာကုလစက်) ---

function kkBadge(cls) {
  const m = CLASS_META[cls] || CLASS_META.kulakula;
  return `<span class="pill ${m.tone}">${esc(m.short)}</span>`;
}

function renderKulakulaBlock(title, kk, instant, isLive = false) {
  const tripleHtml = kk.tripleMatch
    ? `<div class="yatra-opportunity" ${kk.tripleMatch.cls === 'akula' ? 'style="border-color:#d8a391;background:#fff1eb;color:#8c341d;"' : ''}>✦ ${esc(kk.tripleMatch.text)}</div>`
    : '';

  const trioTone = kk.trioCounts.kula > kk.trioCounts.akula ? 'good' : kk.trioCounts.akula > kk.trioCounts.kula ? 'caution' : 'neutral';

  const trioCard = `
    <article class="entry tone-${trioTone}">
      <div class="entry-heading">
        <span class="badge">နက္ခတ် + တိထိ + နေ့ (၃) မျိုး ချိန်ဆချက်</span>
        <span class="pill good">ကုလ ${toMM(kk.trioCounts.kula)}</span>
        <span class="pill caution">အကုလ ${toMM(kk.trioCounts.akula)}</span>
        <span class="pill neutral">ကုလာကုလ ${toMM(kk.trioCounts.kulakula)}</span>
      </div>
      <div class="effect-box">${esc(kk.trioVerdict)}</div>
      <div class="slot-meta">
        <div class="slot-meta-row"><span class="slot-meta-label">စန်းယှဉ်နက္ခတ် (၂၈)</span><span class="slot-meta-val">${esc(kk.moonNak28.name)} (${toMM(kk.moonNak28.num)}) ${kkBadge(kk.moonCls)}</span></div>
        <div class="slot-meta-row"><span class="slot-meta-label">တိထိ</span><span class="slot-meta-val">${esc(kk.tithi.paksha)} ${toMM(kk.tithi.tithi15)} ရက် ${kkBadge(kk.tithi.cls)}</span></div>
        <div class="slot-meta-row"><span class="slot-meta-label">နေ့</span><span class="slot-meta-val">${esc(kk.weekday.name)} ${kkBadge(kk.weekday.cls)}</span></div>
      </div>
    </article>
  `;

  const planetRows = kk.planets.map(p => `
    <tr>
      <td class="nowrap"><strong>${esc(p.symbol)} ${esc(p.name)}</strong></td>
      <td class="nowrap">${esc(p.nak28.name)} (${toMM(p.nak28.num)})</td>
      <td class="nowrap">${kkBadge(p.planetCls)}</td>
      <td class="nowrap">${kkBadge(p.starCls)}</td>
      <td>${esc(p.interaction)}</td>
    </tr>
  `).join('');

  return `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">ကုလ</span> ${esc(title)} · ${esc(formatMyanmarDateTime(instant))}${isLive ? ' (လက်ရှိ)' : ''}</h3>
        <span class="pill neutral">ကုလနက္ခတ်ဝင် ${toMM(kk.starCounts.kula)} · အကုလ ${toMM(kk.starCounts.akula)} · ကုလာကုလ ${toMM(kk.starCounts.kulakula)}</span>
      </header>
      <div class="system-block-body">
        ${tripleHtml}
        ${trioCard}
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>ဂြိုဟ်</th><th>စီးနက္ခတ် (၂၈)</th><th>ဂြိုဟ်အမျိုး</th><th>နက္ခတ်အမျိုး</th><th>အကျိုးပေး / သတိပြုချက်</th></tr></thead>
            <tbody>${planetRows}</tbody>
          </table>
        </div>
      </div>
    </section>
  `;
}

function runKulakulaTransit() {
  const errEl = document.getElementById('kk-tr-error');
  errEl.textContent = '';
  let instant = new Date();
  let isLive = true;
  if (document.getElementById('kk-tr-mode').value === 'custom') {
    try {
      const d = parseDateParts(
        document.getElementById('kk-tr-day'),
        document.getElementById('kk-tr-month'),
        document.getElementById('kk-tr-year')
      );
      const t = parse12Hour(
        normalizeDigits(document.getElementById('kk-tr-hour').value),
        normalizeDigits(document.getElementById('kk-tr-minute').value),
        normalizeDigits(document.getElementById('kk-tr-second').value),
        document.getElementById('kk-tr-period').value
      );
      instant = mstToDate(d.year, d.month, d.day, t.hour24, t.minute, t.second);
      isLive = false;
    } catch (e) {
      errEl.textContent = e.message;
      return;
    }
  }
  const snap = computeSnapshot(instant);
  const kk = computeKulakula(snap, instant);
  document.getElementById('kk-transit-output').innerHTML =
    renderKulakulaBlock('ကောဇာ / အခါ ကုလာကုလစက်', kk, instant, isLive);
}

function runKulakulaNatal(birthInstant, transitInstant, personName, isLiveTransit) {
  const nKk = computeKulakula(computeSnapshot(birthInstant), birthInstant);
  const tKk = computeKulakula(computeSnapshot(transitInstant), transitInstant);
  const titlePrefix = personName ? `${personName} — ` : '';
  document.getElementById('kk-natal-output').innerHTML =
    renderKulakulaBlock(`${titlePrefix}မူလဇာတာ ကုလာကုလစက်`, nKk, birthInstant, false) +
    renderKulakulaBlock(`${titlePrefix}ကောဇာ ကုလာကုလစက်`, tKk, transitInstant, isLiveTransit);
}

function renderKulakulaRef() {
  document.getElementById('kk-ref-output').innerHTML = `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">၂၈</span> ကုလ · အကုလ · ကုလာကုလ နက္ခတ် (၂၈) လုံး</h3>
      </header>
      <div class="system-block-body">
        <div class="anga-grid">
          <article class="entry tone-good">
            <div class="entry-heading"><span class="badge">ကုလနက္ခတ် (၁၁ လုံး)</span><span class="pill good">သုဘ / နဂို</span></div>
            <div class="ritual-stars-row">${KULA_STARS.map(n => `<span class="ritual-star-chip">${esc(starName28(n))}</span>`).join('')}</div>
          </article>
          <article class="entry tone-caution">
            <div class="entry-heading"><span class="badge goza">အကုလနက္ခတ် (၁၃ လုံး)</span><span class="pill caution">အသုဘ / ယာယီ</span></div>
            <div class="ritual-stars-row">${AKULA_STARS.map(n => `<span class="ritual-star-chip">${esc(starName28(n))}</span>`).join('')}</div>
          </article>
          <article class="entry tone-neutral">
            <div class="entry-heading"><span class="badge">ကုလာကုလနက္ခတ် (၄ လုံး)</span><span class="pill neutral">စေ့စပ်</span></div>
            <div class="ritual-stars-row">${KULAKULA_STARS.map(n => `<span class="ritual-star-chip">${esc(starName28(n))}</span>`).join('')}</div>
          </article>
        </div>
      </div>
    </section>
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">ဇယား</span> တိထိ နှင့် ဂြိုဟ်/နေ့ အမျိုးအစားများ</h3>
      </header>
      <div class="system-block-body">
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>အမျိုးအစား</th><th>တိထိ (လဆန်း/လပြည့်ကျော်)</th><th>ဂြိုဟ် နှင့် နေ့</th></tr></thead>
            <tbody>
              <tr><td class="nowrap"><strong>ကုလ</strong></td><td>၄၊ ၈၊ ၁၂၊ ၁၄</td><td>အင်္ဂါ၊ သောကြာ</td></tr>
              <tr><td class="nowrap"><strong>အကုလ</strong></td><td>၁၊ ၃၊ ၅၊ ၇၊ ၉၊ ၁၁၊ ၁၃၊ ၁၅</td><td>တနင်္ဂနွေ၊ တနင်္လာ၊ ကြာသပတေး၊ စနေ</td></tr>
              <tr><td class="nowrap"><strong>ကုလာကုလ</strong></td><td>၂၊ ၆၊ ၁၀</td><td>ဗုဒ္ဓဟူး</td></tr>
              <tr><td class="nowrap"><strong>သဘောဖျက်</strong></td><td>—</td><td>ရာဟု၊ ကိတ်</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">လမ်းညွှန်</span> သရောဒယကျမ်းပါ အသုံးပြုပုံ</h3>
      </header>
      <div class="system-block-body">
        <div class="notes-list">
          ${KULAKULA_NOTES.map(n => `<article class="note-card"><h4>${esc(n.title)}</h4><p>${esc(n.body)}</p></article>`).join('')}
        </div>
      </div>
    </section>
  `;
}

// --- Chapter 12: 6 Janma Nakshatras & Upagrahas (27 & 28) ---

function renderJanma6MethodCards(methodLabel, sunName, items) {
  const hits = items.filter(it => it.readings.length > 0);
  const summaryRows = items.map(it => {
    const upaCell = it.rule
      ? `<strong>${esc(it.rule.label)}</strong>`
      : `— (${toMM(it.countFromSun)} လုံးမြောက်)`;
    const occCell = it.occupants.length
      ? it.occupants.map(o => `${o.symbol}${o.name}`).join(' · ')
      : '—';
    return `
      <tr ${it.rule ? 'aria-current="time"' : ''}>
        <td class="nowrap"><strong>${esc(it.name)}</strong> (${toMM(it.ordinal)})</td>
        <td class="nowrap">${esc(it.name27)}</td>
        <td>${upaCell}</td>
        <td class="nowrap">${esc(occCell)}</td>
      </tr>
    `;
  }).join('');

  const hitCardsHtml = hits.length
    ? hits.map(it => it.readings.map(r => `
        <article class="entry tone-${r.tone}">
          <div class="entry-heading">
            <span class="badge ${r.tone === 'caution' ? 'goza' : ''}">${esc(it.name)} (${esc(it.name27)})</span>
            <h4>${esc(r.upaName)} သင့်သည် (${toMM(it.countFromSun)} လုံးမြောက်)</h4>
            ${tonePillHtml(r.tone, 'သာမန်')}
          </div>
          ${it.specialMoonHit ? '<div class="yatra-opportunity">✦ ယခု ဇနမနက္ခတ်ပေါ် ကောဇာစန်း စီးနေချိန်ဖြစ်၍ ထီပေါက်ခြင်း၊ ငွေရခြင်း အခွင့်ကောင်း ရှိနေပါသည်။</div>' : ''}
          <div class="effect-box">${esc(r.text)}</div>
          ${it.occupants.length ? `<p class="hint">ဤနက္ခတ်ပေါ် စီးနေသောဂြိုဟ်: ${it.occupants.map(o => `${o.symbol}${o.name}`).join(' · ')}</p>` : ''}
        </article>
      `).join('')).join('')
    : '<p class="hint">ဤမူအရ ဇနမခြောက်ပါးတွင် ဥပဂြဟသင့်ခြင်း မရှိပါ။</p>';

  return `
    <div style="margin-bottom:14px;">
      <div class="anga-ver-head" style="margin-bottom:8px;">
        <strong>${esc(methodLabel)} (နေ · ${esc(sunName)})</strong>
        <span class="pill ${hits.length ? 'caution' : 'good'}">${hits.length ? `${toMM(hits.length)} ပါး သင့်နေသည်` : 'ဥပဂြဟ ကင်းသည်'}</span>
      </div>
      <div class="anga-grid" style="margin-bottom:12px;">
        ${hitCardsHtml}
      </div>
      <details class="sub-details">
        <summary>${esc(methodLabel)} — ဇနမခြောက်ပါး ဇယားအပြည့်အစုံ</summary>
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>ဇနမ ခြောက်ပါး</th><th>နက္ခတ်</th><th>ဥပဂြဟ (${esc(methodLabel)})</th><th>စီးနေသောဂြိုဟ်</th></tr></thead>
            <tbody>${summaryRows}</tbody>
          </table>
        </div>
      </details>
    </div>
  `;
}

function renderJanma6DualSection(title, evalRes, instant, isLive = false, sunWin = null) {
  const winHtml = sunWin?.entry
    ? `<div class="slot-meta" style="margin-bottom:12px;"><div class="slot-meta-row"><span class="slot-meta-label">ကောဇာနေစီးနက္ခတ် ဝင်–ထွက် (MST)</span><span class="slot-meta-val">${esc(formatRange(sunWin.entry, sunWin.exit))}</span></div></div>`
    : '';
  return `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">၆</span> ${esc(title)} · ${esc(formatMyanmarDateTime(instant))}${isLive ? ' (လက်ရှိ)' : ''}</h3>
      </header>
      <div class="system-block-body">
        ${winHtml}
        ${renderJanma6MethodCards('ဥပဂြဟ (၂၇) လုံးမူ', evalRes.sun27Name, evalRes.hits27)}
        ${renderJanma6MethodCards('ဥပဂြဟ (၂၈) လုံးမူ', evalRes.sun28Name, evalRes.hits28)}
      </div>
    </section>
  `;
}

function runJanma6Quick() {
  const errEl = document.getElementById('j6-tr-error');
  errEl.textContent = '';
  const janmaIdx = Number(document.getElementById('j6-nak-select').value);
  let instant = new Date();
  let isLive = true;
  if (document.getElementById('j6-tr-mode').value === 'custom') {
    try {
      const d = parseDateParts(
        document.getElementById('j6-tr-day'),
        document.getElementById('j6-tr-month'),
        document.getElementById('j6-tr-year')
      );
      const t = parse12Hour(
        normalizeDigits(document.getElementById('j6-tr-hour').value),
        normalizeDigits(document.getElementById('j6-tr-minute').value),
        normalizeDigits(document.getElementById('j6-tr-second').value),
        document.getElementById('j6-tr-period').value
      );
      instant = mstToDate(d.year, d.month, d.day, t.hour24, t.minute, t.second);
      isLive = false;
    } catch (e) {
      errEl.textContent = e.message;
      return;
    }
  }
  const snap = computeSnapshot(instant);
  const sunWin = findPlanetNakshatraWindow('sun', instant);
  const evalRes = evaluateJanma6Upagraha(janmaIdx, snap, snap.planets);

  const overviewHtml = `
    <section class="overview-card">
      <div class="overview-top">
        <div>
          <p class="eyebrow">ဇနမ ခြောက်ပါး · ဥပဂြဟ ၂၇ လုံးမူ နှင့် ၂၈ လုံးမူ</p>
          <h2>ဇနမနက္ခတ် · ${esc(NAKSHATRAS[janmaIdx])}</h2>
        </div>
      </div>
      <div class="basis-chips">
        ${evalRes.janma6.map(j => `<span class="basis-chip"><strong>${esc(j.short)} (${toMM(j.ordinal)}):</strong> ${esc(j.name27)}</span>`).join('')}
      </div>
    </section>
  `;

  document.getElementById('j6-quick-output').innerHTML =
    overviewHtml +
    renderJanma6DualSection('ကောဇာနေ → ဇနမခြောက်ပါး ဥပဂြဟ', evalRes, instant, isLive, sunWin);
}

function runJanma6Natal(birthInstant, transitInstant, personName, isLiveTransit) {
  const nSnap = computeSnapshot(birthInstant);
  const tSnap = computeSnapshot(transitInstant);
  const janmaIdx = nSnap.moon.nakIndex;
  const sunWin = findPlanetNakshatraWindow('sun', transitInstant);

  const tEval = evaluateJanma6Upagraha(janmaIdx, tSnap, tSnap.planets);
  const nEval = evaluateJanma6Upagraha(janmaIdx, nSnap, nSnap.planets);

  const titlePrefix = personName ? `${personName} — ` : '';
  const overviewHtml = `
    <section class="overview-card">
      <div class="overview-top">
        <div>
          <p class="eyebrow">${esc(titlePrefix)}ဇနမ ခြောက်ပါးနှင့် ဥပဂြဟများ</p>
          <h2>ဇနမနက္ခတ် · ${esc(nSnap.moon.nakName)} (${toMM(nSnap.moon.pada)} ပါဒ်)</h2>
        </div>
      </div>
      <div class="basis-chips">
        ${tEval.janma6.map(j => `<span class="basis-chip"><strong>${esc(j.short)} (${toMM(j.ordinal)}):</strong> ${esc(j.name27)}</span>`).join('')}
      </div>
    </section>
  `;

  document.getElementById('j6-natal-output').innerHTML =
    overviewHtml +
    renderJanma6DualSection('ကောဇာနေ → ဇနမခြောက်ပါး ဥပဂြဟ', tEval, transitInstant, isLiveTransit, sunWin) +
    renderJanma6DualSection('မူလနေ → ဇနမခြောက်ပါး ဥပဂြဟ', nEval, birthInstant, false, null);
}

function renderJanma6Ref() {
  const roleFilter = document.getElementById('j6-ref-role').value;
  const q = document.getElementById('j6-ref-search').value.trim().toLowerCase();
  const roles = roleFilter === 'all' ? JANMA6_ROLES : JANMA6_ROLES.filter(r => r.id === roleFilter);

  const blocks = roles.map(role => {
    const rows = UPAGRAHA_LIST.map(u => {
      const entry = JANMA6_UPA_READINGS[role.id][u.id];
      if (q && !`${role.name} ${u.name} ${entry.text}`.toLowerCase().includes(q)) return '';
      return `
        <tr>
          <td class="nowrap"><strong>${esc(u.name)}</strong></td>
          <td>${esc(entry.text)}</td>
          <td class="nowrap">${tonePillHtml(entry.tone, 'သာမန်')}</td>
        </tr>
      `;
    }).filter(Boolean).join('');
    if (!rows) return '';
    return `
      <section class="system-block">
        <header class="system-block-header">
          <h3><span class="system-num">${toMM(role.ordinal)}</span> ${esc(role.name)} (${toMM(role.ordinal)} လုံးမြောက်)</h3>
        </header>
        <div class="system-block-body">
          <div class="table-scroll">
            <table class="data-table">
              <thead><tr><th>ဥပဂြဟ</th><th>အဟော</th><th>အခြေအနေ</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>
      </section>
    `;
  }).filter(Boolean).join('');

  const rulesHtml = `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">မူ ၂</span> ဥပဂြဟ ၂၇ လုံးမူ နှင့် ၂၈ လုံးမူ ရေတွက်ပုံ</h3>
      </header>
      <div class="system-block-body">
        <p class="hint" style="margin-bottom:10px;">${esc(JANMA6_INTRO)}</p>
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>ဥပဂြဟမူ</th><th>နေစီးနက္ခတ်မှ ရေတွက်သော အမှတ်များ</th></tr></thead>
            <tbody>
              <tr><td class="nowrap"><strong>၂၇ လုံးမူ</strong></td><td>${UPA_27_RULES.map(r => esc(r.label)).join(' · ')}</td></tr>
              <tr><td class="nowrap"><strong>၂၈ လုံးမူ (အဘိဇိပါ)</strong></td><td>${UPA_28_RULES.map(r => esc(r.label)).join(' · ')}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `;

  document.getElementById('j6-ref-output').innerHTML =
    (blocks || '<p class="hint">ရှာဖွေမှုနှင့် ကိုက်ညီသော အဟော မတွေ့ပါ။</p>') + rulesHtml;
}

function switchView(viewName) {
  if (!ALL_VIEWS.includes(viewName)) viewName = 'home';
  state.view = viewName;
  ALL_VIEWS.forEach(v => {
    const el = document.getElementById(`view-${v}`);
    if (el) el.hidden = v !== viewName;
  });
  if (window.location.hash !== `#${viewName}`) {
    history.replaceState(null, '', `#${viewName}`);
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (viewName === 'angaphala') switchApTab(state.apTab);
  if (viewName === 'moonplanets') renderMoonPlanetsRef();
  if (viewName === 'marsnak') runMarsNakTransit();
  if (viewName === 'saturnnak') runSaturnNakQuick();
  if (viewName === 'pathirahu') runPathiRahuTransit();
  if (viewName === 'pabba') runPabbaCalculation();
  if (viewName === 'housenak') runHouseNakshatra();
  if (viewName === 'paduma') runPadumaTransit();
  if (viewName === 'sunpata') runSunPataTransit();
  if (viewName === 'dika') runDikaTransit();
  if (viewName === 'kulakula') runKulakulaTransit();
  if (viewName === 'janma6upa') runJanma6Quick();
}

// --- Init ---

function init() {

  const nakOptions = NAKSHATRAS.map((name, idx) =>
    `<option value="${idx}">${toMM(idx + 1)}။ ${esc(name)}</option>`
  ).join('');

  const quickSelect = document.getElementById('quick-nak-select');
  const c27Select = document.getElementById('c27-nak-select');
  quickSelect.innerHTML = nakOptions;
  c27Select.innerHTML = nakOptions;

  const savedQuickNak = localStorage.getItem(QUICK_NAK_KEY);
  if (savedQuickNak != null && Number(savedQuickNak) >= 0 && Number(savedQuickNak) < 27) {
    quickSelect.value = savedQuickNak;
    c27Select.value = savedQuickNak;
  }

  quickSelect.addEventListener('change', () => {
    localStorage.setItem(QUICK_NAK_KEY, quickSelect.value);
    c27Select.value = quickSelect.value;
    runQuickCalculation();
  });

  c27Select.addEventListener('change', () => {
    localStorage.setItem(QUICK_NAK_KEY, c27Select.value);
    quickSelect.value = c27Select.value;
    runCycle27Calculation();
  });

  // All view navigation buttons & links
  document.querySelectorAll('[data-view]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      switchView(el.dataset.view);
    });
  });

  // Anga Phala internal sub-tabs
  document.querySelectorAll('[data-ap-tab]').forEach(btn => {
    btn.addEventListener('click', () => switchApTab(btn.dataset.apTab));
  });

  // Natal Anga Phala form
  document.getElementById('natal-form').addEventListener('submit', e => {
    e.preventDefault();
    const errEl = document.getElementById('natal-error');
    errEl.textContent = '';
    try {
      const bDate = parseDateParts(
        document.getElementById('nt-b-day'),
        document.getElementById('nt-b-month'),
        document.getElementById('nt-b-year')
      );
      const bTime = parse12Hour(
        normalizeDigits(document.getElementById('nt-b-hour').value),
        normalizeDigits(document.getElementById('nt-b-minute').value),
        normalizeDigits(document.getElementById('nt-b-second').value),
        document.getElementById('nt-b-period').value
      );
      const birthInstant = mstToDate(bDate.year, bDate.month, bDate.day, bTime.hour24, bTime.minute, bTime.second);
      const { instant: transitInstant, isLive } = parseOptionalInstant(
        document.getElementById('nt-t-day'),
        document.getElementById('nt-t-month'),
        document.getElementById('nt-t-year'),
        document.getElementById('nt-t-hour'),
        document.getElementById('nt-t-minute'),
        document.getElementById('nt-t-second'),
        document.getElementById('nt-t-period')
      );
      const name = document.getElementById('natal-name').value.trim();
      runNatalCalculation(birthInstant, transitInstant, name, isLive);
    } catch (err) {
      errEl.textContent = err.message;
    }
  });


  document.getElementById('natal-save-btn').addEventListener('click', () => {
    saveChartFromInputs('natal-name', 'nt-b-day', 'nt-b-month', 'nt-b-year', 'nt-b-hour', 'nt-b-minute', 'nt-b-second', 'nt-b-period', 'natal-error');
  });

  // Moon-Planets form & sub-tabs
  document.querySelectorAll('[data-mp-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.mpTab;
      document.querySelectorAll('[data-mp-tab]').forEach(b => {
        b.setAttribute('aria-pressed', String(b.dataset.mpTab === tab));
      });
      document.getElementById('mp-panel-calc').hidden = tab !== 'calc';
      document.getElementById('mp-panel-ref').hidden = tab !== 'ref';
      if (tab === 'ref') renderMoonPlanetsRef();
    });
  });

  document.getElementById('mp-form').addEventListener('submit', e => {
    e.preventDefault();
    const errEl = document.getElementById('mp-error');
    errEl.textContent = '';
    try {
      const bDate = parseDateParts(
        document.getElementById('mp-day'),
        document.getElementById('mp-month'),
        document.getElementById('mp-year')
      );
      const bTime = parse12Hour(
        normalizeDigits(document.getElementById('mp-hour').value),
        normalizeDigits(document.getElementById('mp-minute').value),
        normalizeDigits(document.getElementById('mp-second').value),
        document.getElementById('mp-period').value
      );
      const birthInstant = mstToDate(bDate.year, bDate.month, bDate.day, bTime.hour24, bTime.minute, bTime.second);
      const { instant: transitInstant, isLive } = parseOptionalInstant(
        document.getElementById('mp-t-day'),
        document.getElementById('mp-t-month'),
        document.getElementById('mp-t-year'),
        document.getElementById('mp-t-hour'),
        document.getElementById('mp-t-minute'),
        document.getElementById('mp-t-second'),
        document.getElementById('mp-t-period')
      );
      const name = document.getElementById('mp-name').value.trim();
      state.lastMpInput = { birthInstant, transitInstant, name, isLive };
      runMoonPlanetsCalculation(birthInstant, transitInstant, name, isLive);
    } catch (err) {
      errEl.textContent = err.message;
    }
  });


  document.getElementById('mp-save-btn').addEventListener('click', () => {
    saveChartFromInputs('mp-name', 'mp-day', 'mp-month', 'mp-year', 'mp-hour', 'mp-minute', 'mp-second', 'mp-period', 'mp-error');
  });

  document.getElementById('mp-ref-mode').addEventListener('change', renderMoonPlanetsRef);
  document.getElementById('mp-ref-filter').addEventListener('change', renderMoonPlanetsRef);
  document.getElementById('mp-ref-search').addEventListener('input', renderMoonPlanetsRef);

  // Saved charts dialog
  document.getElementById('open-saved-btn').addEventListener('click', () => {
    renderSavedList();
    document.getElementById('saved-dialog').showModal();
  });

  // Quick mode controls
  const quickModeSelect = document.getElementById('quick-mode-select');
  const quickCustomFields = document.getElementById('quick-custom-fields');
  quickModeSelect.addEventListener('change', () => {
    state.quickMode = quickModeSelect.value;
    quickCustomFields.hidden = state.quickMode !== 'custom';
    if (state.quickMode === 'custom') {
      fillInputsWithInstant(state.quickCustomInstant || new Date(), {
        day: 'qk-day', month: 'qk-month', year: 'qk-year',
        hour: 'qk-hour', minute: 'qk-minute', second: 'qk-second', period: 'qk-period',
      });
    }
    runQuickCalculation();
  });
  document.getElementById('quick-form').addEventListener('submit', e => {
    e.preventDefault();
    runQuickCalculation();
  });
  // Cycle 27 controls
  const c27ModeSelect = document.getElementById('c27-mode-select');
  const c27CustomFields = document.getElementById('c27-custom-fields');
  c27ModeSelect.addEventListener('change', () => {
    state.c27Mode = c27ModeSelect.value;
    c27CustomFields.hidden = state.c27Mode !== 'custom';
    if (state.c27Mode === 'custom') {
      fillInputsWithInstant(state.c27CustomInstant || new Date(), {
        day: 'c27-day', month: 'c27-month', year: 'c27-year',
      });
    }
    runCycle27Calculation();
  });
  document.getElementById('cycle27-form').addEventListener('submit', e => {
    e.preventDefault();
    runCycle27Calculation();
  });

  // Tables filters
  document.getElementById('catalog-group-filter').addEventListener('change', renderTables);
  document.getElementById('catalog-search').addEventListener('input', renderTables);

  // Mars Nakshatra controls
  document.querySelectorAll('[data-mn-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.mnTab;
      document.querySelectorAll('[data-mn-tab]').forEach(b => {
        b.setAttribute('aria-pressed', String(b.dataset.mnTab === tab));
      });
      document.getElementById('mn-panel-transit').hidden = tab !== 'transit';
      document.getElementById('mn-panel-natal').hidden = tab !== 'natal';
      if (tab === 'transit') runMarsNakTransit();
    });
  });

  const mnTrMode = document.getElementById('mn-tr-mode');
  const mnTrCustom = document.getElementById('mn-tr-custom');
  mnTrMode.addEventListener('change', () => {
    state.mnTrMode = mnTrMode.value;
    mnTrCustom.hidden = state.mnTrMode !== 'custom';
    if (state.mnTrMode === 'custom') {
      fillInputsWithInstant(state.mnTrCustomInstant || new Date(), {
        day: 'mn-tr-day', month: 'mn-tr-month', year: 'mn-tr-year',
        hour: 'mn-tr-hour', minute: 'mn-tr-minute', second: 'mn-tr-second', period: 'mn-tr-period',
      });
    }
    runMarsNakTransit();
  });
  document.getElementById('mn-transit-form').addEventListener('submit', e => {
    e.preventDefault();
    runMarsNakTransit();
  });
  document.getElementById('mn-natal-form').addEventListener('submit', e => {
    e.preventDefault();
    const errEl = document.getElementById('mn-natal-error');
    errEl.textContent = '';
    try {
      const bDate = parseDateParts(
        document.getElementById('mn-b-day'),
        document.getElementById('mn-b-month'),
        document.getElementById('mn-b-year')
      );
      const bTime = parse12Hour(
        normalizeDigits(document.getElementById('mn-b-hour').value),
        normalizeDigits(document.getElementById('mn-b-minute').value),
        normalizeDigits(document.getElementById('mn-b-second').value),
        document.getElementById('mn-b-period').value
      );
      const birthInstant = mstToDate(bDate.year, bDate.month, bDate.day, bTime.hour24, bTime.minute, bTime.second);
      const { instant: transitInstant, isLive } = parseOptionalInstant(
        document.getElementById('mn-t-day'),
        document.getElementById('mn-t-month'),
        document.getElementById('mn-t-year'),
        document.getElementById('mn-t-hour'),
        document.getElementById('mn-t-minute'),
        document.getElementById('mn-t-second'),
        document.getElementById('mn-t-period')
      );
      const name = document.getElementById('mn-name').value.trim();
      runMarsNakNatal(birthInstant, transitInstant, name, isLive);
    } catch (err) {
      errEl.textContent = err.message;
    }
  });
  document.getElementById('mn-save-btn').addEventListener('click', () => {
    saveChartFromInputs('mn-name', 'mn-b-day', 'mn-b-month', 'mn-b-year', 'mn-b-hour', 'mn-b-minute', 'mn-b-second', 'mn-b-period', 'mn-natal-error');
  });

  // Saturn Nakshatra controls
  const snSelect = document.getElementById('sn-nak-select');
  snSelect.innerHTML = nakOptions;
  if (savedQuickNak != null && Number(savedQuickNak) >= 0 && Number(savedQuickNak) < 27) {
    snSelect.value = savedQuickNak;
  }
  snSelect.addEventListener('change', () => {
    localStorage.setItem(QUICK_NAK_KEY, snSelect.value);
    runSaturnNakQuick();
  });

  document.querySelectorAll('[data-sn-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.snTab;
      document.querySelectorAll('[data-sn-tab]').forEach(b => {
        b.setAttribute('aria-pressed', String(b.dataset.snTab === tab));
      });
      document.getElementById('sn-panel-quick').hidden = tab !== 'quick';
      document.getElementById('sn-panel-natal').hidden = tab !== 'natal';
      if (tab === 'quick') runSaturnNakQuick();
    });
  });

  const snTrMode = document.getElementById('sn-tr-mode');
  const snTrCustom = document.getElementById('sn-tr-custom');
  snTrMode.addEventListener('change', () => {
    state.snTrMode = snTrMode.value;
    snTrCustom.hidden = state.snTrMode !== 'custom';
    if (state.snTrMode === 'custom') {
      fillInputsWithInstant(state.snTrCustomInstant || new Date(), {
        day: 'sn-tr-day', month: 'sn-tr-month', year: 'sn-tr-year',
        hour: 'sn-tr-hour', minute: 'sn-tr-minute', second: 'sn-tr-second', period: 'sn-tr-period',
      });
    }
    runSaturnNakQuick();
  });
  document.getElementById('sn-quick-form').addEventListener('submit', e => {
    e.preventDefault();
    runSaturnNakQuick();
  });
  document.getElementById('sn-natal-form').addEventListener('submit', e => {
    e.preventDefault();
    const errEl = document.getElementById('sn-natal-error');
    errEl.textContent = '';
    try {
      const bDate = parseDateParts(
        document.getElementById('sn-b-day'),
        document.getElementById('sn-b-month'),
        document.getElementById('sn-b-year')
      );
      const bTime = parse12Hour(
        normalizeDigits(document.getElementById('sn-b-hour').value),
        normalizeDigits(document.getElementById('sn-b-minute').value),
        normalizeDigits(document.getElementById('sn-b-second').value),
        document.getElementById('sn-b-period').value
      );
      const birthInstant = mstToDate(bDate.year, bDate.month, bDate.day, bTime.hour24, bTime.minute, bTime.second);
      const { instant: transitInstant, isLive } = parseOptionalInstant(
        document.getElementById('sn-t-day'),
        document.getElementById('sn-t-month'),
        document.getElementById('sn-t-year'),
        document.getElementById('sn-t-hour'),
        document.getElementById('sn-t-minute'),
        document.getElementById('sn-t-second'),
        document.getElementById('sn-t-period')
      );
      const name = document.getElementById('sn-name').value.trim();
      runSaturnNakNatal(birthInstant, transitInstant, name, isLive);
    } catch (err) {
      errEl.textContent = err.message;
    }
  });
  document.getElementById('sn-save-btn').addEventListener('click', () => {
    saveChartFromInputs('sn-name', 'sn-b-day', 'sn-b-month', 'sn-b-year', 'sn-b-hour', 'sn-b-minute', 'sn-b-second', 'sn-b-period', 'sn-natal-error');
  });

  // Pathi Rahu Chakra controls
  document.querySelectorAll('[data-pr-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.prTab;
      document.querySelectorAll('[data-pr-tab]').forEach(b => {
        b.setAttribute('aria-pressed', String(b.dataset.prTab === tab));
      });
      document.getElementById('pr-panel-transit').hidden = tab !== 'transit';
      document.getElementById('pr-panel-natal').hidden = tab !== 'natal';
      document.getElementById('pr-panel-ref').hidden = tab !== 'ref';
      if (tab === 'transit') runPathiRahuTransit();
      if (tab === 'ref') renderPathiRahuRef();
    });
  });

  const prTrMode = document.getElementById('pr-tr-mode');
  const prTrCustom = document.getElementById('pr-tr-custom');
  prTrMode.addEventListener('change', () => {
    state.prTrMode = prTrMode.value;
    prTrCustom.hidden = state.prTrMode !== 'custom';
    if (state.prTrMode === 'custom') {
      fillInputsWithInstant(state.prTrCustomInstant || new Date(), {
        day: 'pr-tr-day', month: 'pr-tr-month', year: 'pr-tr-year',
        hour: 'pr-tr-hour', minute: 'pr-tr-minute', second: 'pr-tr-second', period: 'pr-tr-period',
      });
    }
    runPathiRahuTransit();
  });
  document.getElementById('pr-transit-form').addEventListener('submit', e => {
    e.preventDefault();
    runPathiRahuTransit();
  });
  document.getElementById('pr-natal-form').addEventListener('submit', e => {
    e.preventDefault();
    const errEl = document.getElementById('pr-natal-error');
    errEl.textContent = '';
    try {
      const bDate = parseDateParts(
        document.getElementById('pr-b-day'),
        document.getElementById('pr-b-month'),
        document.getElementById('pr-b-year')
      );
      const bTime = parse12Hour(
        normalizeDigits(document.getElementById('pr-b-hour').value),
        normalizeDigits(document.getElementById('pr-b-minute').value),
        normalizeDigits(document.getElementById('pr-b-second').value),
        document.getElementById('pr-b-period').value
      );
      const birthInstant = mstToDate(bDate.year, bDate.month, bDate.day, bTime.hour24, bTime.minute, bTime.second);
      const { instant: transitInstant, isLive } = parseOptionalInstant(
        document.getElementById('pr-t-day'),
        document.getElementById('pr-t-month'),
        document.getElementById('pr-t-year'),
        document.getElementById('pr-t-hour'),
        document.getElementById('pr-t-minute'),
        document.getElementById('pr-t-second'),
        document.getElementById('pr-t-period')
      );
      const name = document.getElementById('pr-name').value.trim();
      runPathiRahuNatal(birthInstant, transitInstant, name, isLive);
    } catch (err) {
      errEl.textContent = err.message;
    }
  });
  document.getElementById('pr-save-btn').addEventListener('click', () => {
    saveChartFromInputs('pr-name', 'pr-b-day', 'pr-b-month', 'pr-b-year', 'pr-b-hour', 'pr-b-minute', 'pr-b-second', 'pr-b-period', 'pr-natal-error');
  });

  // Pabba Chakra controls
  const nak28Options = NAKSHATRAS_28.map(n =>
    `<option value="${n.num}">${toMM(n.num)}။ ${esc(n.name)}</option>`
  ).join('');
  const pbInitSel = document.getElementById('pb-init-nak');
  const pbTargetSel = document.getElementById('pb-target-nak');
  pbInitSel.innerHTML = nak28Options;
  pbTargetSel.innerHTML = `<option value="">— မရွေးသေးပါ —</option>${nak28Options}`;

  pbInitSel.addEventListener('change', runPabbaCalculation);
  document.getElementById('pb-gender').addEventListener('change', runPabbaCalculation);
  pbTargetSel.addEventListener('change', runPabbaCalculation);

  document.querySelectorAll('[data-pb-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.pbTab;
      document.querySelectorAll('[data-pb-tab]').forEach(b => {
        b.setAttribute('aria-pressed', String(b.dataset.pbTab === tab));
      });
      document.getElementById('pb-panel-calc').hidden = tab !== 'calc';
      document.getElementById('pb-panel-ref').hidden = tab !== 'ref';
      if (tab === 'calc') runPabbaCalculation();
      if (tab === 'ref') renderPabbaRef();
    });
  });

  // House / City Conquest Nakshatra controls
  const hnMode = document.getElementById('hn-mode');
  const hnCustom = document.getElementById('hn-custom');
  hnMode.addEventListener('change', () => {
    hnCustom.hidden = hnMode.value !== 'custom';
    if (hnMode.value === 'custom') {
      fillInputsWithInstant(new Date(), {
        day: 'hn-day', month: 'hn-month', year: 'hn-year',
        hour: 'hn-hour', minute: 'hn-minute', second: 'hn-second', period: 'hn-period',
      });
    }
    runHouseNakshatra();
  });
  document.getElementById('hn-form').addEventListener('submit', e => {
    e.preventDefault();
    runHouseNakshatra();
  });

  // Paduma Chakra controls
  document.querySelectorAll('[data-pd-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.pdTab;
      document.querySelectorAll('[data-pd-tab]').forEach(b => {
        b.setAttribute('aria-pressed', String(b.dataset.pdTab === tab));
      });
      document.getElementById('pd-panel-transit').hidden = tab !== 'transit';
      document.getElementById('pd-panel-natal').hidden = tab !== 'natal';
      document.getElementById('pd-panel-ref').hidden = tab !== 'ref';
      if (tab === 'transit') runPadumaTransit();
      if (tab === 'ref') renderPadumaRef();
    });
  });

  const pdTrMode = document.getElementById('pd-tr-mode');
  const pdTrCustom = document.getElementById('pd-tr-custom');
  pdTrMode.addEventListener('change', () => {
    pdTrCustom.hidden = pdTrMode.value !== 'custom';
    if (pdTrMode.value === 'custom') {
      fillInputsWithInstant(new Date(), {
        day: 'pd-tr-day', month: 'pd-tr-month', year: 'pd-tr-year',
        hour: 'pd-tr-hour', minute: 'pd-tr-minute', second: 'pd-tr-second', period: 'pd-tr-period',
      });
    }
    runPadumaTransit();
  });
  document.getElementById('pd-transit-form').addEventListener('submit', e => {
    e.preventDefault();
    runPadumaTransit();
  });
  document.getElementById('pd-natal-form').addEventListener('submit', e => {
    e.preventDefault();
    const errEl = document.getElementById('pd-natal-error');
    errEl.textContent = '';
    try {
      const bDate = parseDateParts(
        document.getElementById('pd-b-day'),
        document.getElementById('pd-b-month'),
        document.getElementById('pd-b-year')
      );
      const bTime = parse12Hour(
        normalizeDigits(document.getElementById('pd-b-hour').value),
        normalizeDigits(document.getElementById('pd-b-minute').value),
        normalizeDigits(document.getElementById('pd-b-second').value),
        document.getElementById('pd-b-period').value
      );
      const birthInstant = mstToDate(bDate.year, bDate.month, bDate.day, bTime.hour24, bTime.minute, bTime.second);
      const { instant: transitInstant, isLive } = parseOptionalInstant(
        document.getElementById('pd-t-day'),
        document.getElementById('pd-t-month'),
        document.getElementById('pd-t-year'),
        document.getElementById('pd-t-hour'),
        document.getElementById('pd-t-minute'),
        document.getElementById('pd-t-second'),
        document.getElementById('pd-t-period')
      );
      const name = document.getElementById('pd-name').value.trim();
      runPadumaNatal(birthInstant, transitInstant, name, isLive);
    } catch (err) {
      errEl.textContent = err.message;
    }
  });
  document.getElementById('pd-save-btn').addEventListener('click', () => {
    saveChartFromInputs('pd-name', 'pd-b-day', 'pd-b-month', 'pd-b-year', 'pd-b-hour', 'pd-b-minute', 'pd-b-second', 'pd-b-period', 'pd-natal-error');
  });

  // Sun Pata & Ravi Yoga controls
  document.querySelectorAll('[data-sp-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.spTab;
      document.querySelectorAll('[data-sp-tab]').forEach(b => {
        b.setAttribute('aria-pressed', String(b.dataset.spTab === tab));
      });
      document.getElementById('sp-panel-transit').hidden = tab !== 'transit';
      document.getElementById('sp-panel-natal').hidden = tab !== 'natal';
      document.getElementById('sp-panel-ref').hidden = tab !== 'ref';
      if (tab === 'transit') runSunPataTransit();
      if (tab === 'ref') renderSunPataRef();
    });
  });

  const spTrMode = document.getElementById('sp-tr-mode');
  const spTrCustom = document.getElementById('sp-tr-custom');
  spTrMode.addEventListener('change', () => {
    spTrCustom.hidden = spTrMode.value !== 'custom';
    if (spTrMode.value === 'custom') {
      fillInputsWithInstant(new Date(), {
        day: 'sp-tr-day', month: 'sp-tr-month', year: 'sp-tr-year',
        hour: 'sp-tr-hour', minute: 'sp-tr-minute', second: 'sp-tr-second', period: 'sp-tr-period',
      });
    }
    runSunPataTransit();
  });
  document.getElementById('sp-transit-form').addEventListener('submit', e => {
    e.preventDefault();
    runSunPataTransit();
  });
  document.getElementById('sp-natal-form').addEventListener('submit', e => {
    e.preventDefault();
    const errEl = document.getElementById('sp-natal-error');
    errEl.textContent = '';
    try {
      const bDate = parseDateParts(
        document.getElementById('sp-b-day'),
        document.getElementById('sp-b-month'),
        document.getElementById('sp-b-year')
      );
      const bTime = parse12Hour(
        normalizeDigits(document.getElementById('sp-b-hour').value),
        normalizeDigits(document.getElementById('sp-b-minute').value),
        normalizeDigits(document.getElementById('sp-b-second').value),
        document.getElementById('sp-b-period').value
      );
      const birthInstant = mstToDate(bDate.year, bDate.month, bDate.day, bTime.hour24, bTime.minute, bTime.second);
      const { instant: transitInstant, isLive } = parseOptionalInstant(
        document.getElementById('sp-t-day'),
        document.getElementById('sp-t-month'),
        document.getElementById('sp-t-year'),
        document.getElementById('sp-t-hour'),
        document.getElementById('sp-t-minute'),
        document.getElementById('sp-t-second'),
        document.getElementById('sp-t-period')
      );
      const name = document.getElementById('sp-name').value.trim();
      runSunPataNatal(birthInstant, transitInstant, name, isLive);
    } catch (err) {
      errEl.textContent = err.message;
    }
  });
  document.getElementById('sp-save-btn').addEventListener('click', () => {
    saveChartFromInputs('sp-name', 'sp-b-day', 'sp-b-month', 'sp-b-year', 'sp-b-hour', 'sp-b-minute', 'sp-b-second', 'sp-b-period', 'sp-natal-error');
  });

  // Dika Chakra controls
  document.querySelectorAll('[data-dk-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.dkTab;
      document.querySelectorAll('[data-dk-tab]').forEach(b => {
        b.setAttribute('aria-pressed', String(b.dataset.dkTab === tab));
      });
      document.getElementById('dk-panel-transit').hidden = tab !== 'transit';
      document.getElementById('dk-panel-natal').hidden = tab !== 'natal';
      document.getElementById('dk-panel-ref').hidden = tab !== 'ref';
      if (tab === 'transit') runDikaTransit();
      if (tab === 'ref') renderDikaRef();
    });
  });

  const dkTrMode = document.getElementById('dk-tr-mode');
  const dkTrCustom = document.getElementById('dk-tr-custom');
  dkTrMode.addEventListener('change', () => {
    dkTrCustom.hidden = dkTrMode.value !== 'custom';
    if (dkTrMode.value === 'custom') {
      fillInputsWithInstant(new Date(), {
        day: 'dk-tr-day', month: 'dk-tr-month', year: 'dk-tr-year',
        hour: 'dk-tr-hour', minute: 'dk-tr-minute', second: 'dk-tr-second', period: 'dk-tr-period',
      });
    }
    runDikaTransit();
  });
  document.getElementById('dk-transit-form').addEventListener('submit', e => {
    e.preventDefault();
    runDikaTransit();
  });
  document.getElementById('dk-natal-form').addEventListener('submit', e => {
    e.preventDefault();
    const errEl = document.getElementById('dk-natal-error');
    errEl.textContent = '';
    try {
      const bDate = parseDateParts(
        document.getElementById('dk-b-day'),
        document.getElementById('dk-b-month'),
        document.getElementById('dk-b-year')
      );
      const bTime = parse12Hour(
        normalizeDigits(document.getElementById('dk-b-hour').value),
        normalizeDigits(document.getElementById('dk-b-minute').value),
        normalizeDigits(document.getElementById('dk-b-second').value),
        document.getElementById('dk-b-period').value
      );
      const birthInstant = mstToDate(bDate.year, bDate.month, bDate.day, bTime.hour24, bTime.minute, bTime.second);
      const { instant: transitInstant, isLive } = parseOptionalInstant(
        document.getElementById('dk-t-day'),
        document.getElementById('dk-t-month'),
        document.getElementById('dk-t-year'),
        document.getElementById('dk-t-hour'),
        document.getElementById('dk-t-minute'),
        document.getElementById('dk-t-second'),
        document.getElementById('dk-t-period')
      );
      const name = document.getElementById('dk-name').value.trim();
      runDikaNatal(birthInstant, transitInstant, name, isLive);
    } catch (err) {
      errEl.textContent = err.message;
    }
  });
  document.getElementById('dk-save-btn').addEventListener('click', () => {
    saveChartFromInputs('dk-name', 'dk-b-day', 'dk-b-month', 'dk-b-year', 'dk-b-hour', 'dk-b-minute', 'dk-b-second', 'dk-b-period', 'dk-natal-error');
  });

  // Kulakula Chakra controls
  document.querySelectorAll('[data-kk-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.kkTab;
      document.querySelectorAll('[data-kk-tab]').forEach(b => {
        b.setAttribute('aria-pressed', String(b.dataset.kkTab === tab));
      });
      document.getElementById('kk-panel-transit').hidden = tab !== 'transit';
      document.getElementById('kk-panel-natal').hidden = tab !== 'natal';
      document.getElementById('kk-panel-ref').hidden = tab !== 'ref';
      if (tab === 'transit') runKulakulaTransit();
      if (tab === 'ref') renderKulakulaRef();
    });
  });

  const kkTrMode = document.getElementById('kk-tr-mode');
  const kkTrCustom = document.getElementById('kk-tr-custom');
  kkTrMode.addEventListener('change', () => {
    kkTrCustom.hidden = kkTrMode.value !== 'custom';
    if (kkTrMode.value === 'custom') {
      fillInputsWithInstant(new Date(), {
        day: 'kk-tr-day', month: 'kk-tr-month', year: 'kk-tr-year',
        hour: 'kk-tr-hour', minute: 'kk-tr-minute', second: 'kk-tr-second', period: 'kk-tr-period',
      });
    }
    runKulakulaTransit();
  });
  document.getElementById('kk-transit-form').addEventListener('submit', e => {
    e.preventDefault();
    runKulakulaTransit();
  });
  document.getElementById('kk-natal-form').addEventListener('submit', e => {
    e.preventDefault();
    const errEl = document.getElementById('kk-natal-error');
    errEl.textContent = '';
    try {
      const bDate = parseDateParts(
        document.getElementById('kk-b-day'),
        document.getElementById('kk-b-month'),
        document.getElementById('kk-b-year')
      );
      const bTime = parse12Hour(
        normalizeDigits(document.getElementById('kk-b-hour').value),
        normalizeDigits(document.getElementById('kk-b-minute').value),
        normalizeDigits(document.getElementById('kk-b-second').value),
        document.getElementById('kk-b-period').value
      );
      const birthInstant = mstToDate(bDate.year, bDate.month, bDate.day, bTime.hour24, bTime.minute, bTime.second);
      const { instant: transitInstant, isLive } = parseOptionalInstant(
        document.getElementById('kk-t-day'),
        document.getElementById('kk-t-month'),
        document.getElementById('kk-t-year'),
        document.getElementById('kk-t-hour'),
        document.getElementById('kk-t-minute'),
        document.getElementById('kk-t-second'),
        document.getElementById('kk-t-period')
      );
      const name = document.getElementById('kk-name').value.trim();
      runKulakulaNatal(birthInstant, transitInstant, name, isLive);
    } catch (err) {
      errEl.textContent = err.message;
    }
  });
  document.getElementById('kk-save-btn').addEventListener('click', () => {
    saveChartFromInputs('kk-name', 'kk-b-day', 'kk-b-month', 'kk-b-year', 'kk-b-hour', 'kk-b-minute', 'kk-b-second', 'kk-b-period', 'kk-natal-error');
  });

  // Janma 6 & Upagraha (27 & 28) controls
  const j6Select = document.getElementById('j6-nak-select');
  j6Select.innerHTML = nakOptions;
  if (savedQuickNak != null && Number(savedQuickNak) >= 0 && Number(savedQuickNak) < 27) {
    j6Select.value = savedQuickNak;
  }
  j6Select.addEventListener('change', () => {
    localStorage.setItem(QUICK_NAK_KEY, j6Select.value);
    runJanma6Quick();
  });

  document.querySelectorAll('[data-j6-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.j6Tab;
      document.querySelectorAll('[data-j6-tab]').forEach(b => {
        b.setAttribute('aria-pressed', String(b.dataset.j6Tab === tab));
      });
      document.getElementById('j6-panel-quick').hidden = tab !== 'quick';
      document.getElementById('j6-panel-natal').hidden = tab !== 'natal';
      document.getElementById('j6-panel-ref').hidden = tab !== 'ref';
      if (tab === 'quick') runJanma6Quick();
      if (tab === 'ref') renderJanma6Ref();
    });
  });

  const j6TrMode = document.getElementById('j6-tr-mode');
  const j6TrCustom = document.getElementById('j6-tr-custom');
  j6TrMode.addEventListener('change', () => {
    j6TrCustom.hidden = j6TrMode.value !== 'custom';
    if (j6TrMode.value === 'custom') {
      fillInputsWithInstant(new Date(), {
        day: 'j6-tr-day', month: 'j6-tr-month', year: 'j6-tr-year',
        hour: 'j6-tr-hour', minute: 'j6-tr-minute', second: 'j6-tr-second', period: 'j6-tr-period',
      });
    }
    runJanma6Quick();
  });
  document.getElementById('j6-quick-form').addEventListener('submit', e => {
    e.preventDefault();
    runJanma6Quick();
  });
  document.getElementById('j6-natal-form').addEventListener('submit', e => {
    e.preventDefault();
    const errEl = document.getElementById('j6-natal-error');
    errEl.textContent = '';
    try {
      const bDate = parseDateParts(
        document.getElementById('j6-b-day'),
        document.getElementById('j6-b-month'),
        document.getElementById('j6-b-year')
      );
      const bTime = parse12Hour(
        normalizeDigits(document.getElementById('j6-b-hour').value),
        normalizeDigits(document.getElementById('j6-b-minute').value),
        normalizeDigits(document.getElementById('j6-b-second').value),
        document.getElementById('j6-b-period').value
      );
      const birthInstant = mstToDate(bDate.year, bDate.month, bDate.day, bTime.hour24, bTime.minute, bTime.second);
      const { instant: transitInstant, isLive } = parseOptionalInstant(
        document.getElementById('j6-t-day'),
        document.getElementById('j6-t-month'),
        document.getElementById('j6-t-year'),
        document.getElementById('j6-t-hour'),
        document.getElementById('j6-t-minute'),
        document.getElementById('j6-t-second'),
        document.getElementById('j6-t-period')
      );
      const name = document.getElementById('j6-name').value.trim();
      runJanma6Natal(birthInstant, transitInstant, name, isLive);
    } catch (err) {
      errEl.textContent = err.message;
    }
  });
  document.getElementById('j6-save-btn').addEventListener('click', () => {
    saveChartFromInputs('j6-name', 'j6-b-day', 'j6-b-month', 'j6-b-year', 'j6-b-hour', 'j6-b-minute', 'j6-b-second', 'j6-b-period', 'j6-natal-error');
  });
  document.getElementById('j6-ref-role').addEventListener('change', renderJanma6Ref);
  document.getElementById('j6-ref-search').addEventListener('input', renderJanma6Ref);

  // Initial route
  const hash = window.location.hash.replace('#', '');
  switchView(ALL_VIEWS.includes(hash) ? hash : 'home');
}

document.addEventListener('DOMContentLoaded', init);

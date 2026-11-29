import { Body, Ecliptic, EclipticGeoMoon, GeoVector, SunPosition } from './astronomy-engine.js';
import { RASHIS, NAKSHATRAS, PLANETS, JANMA_WEEKDAY_FORECAST, lookupAngaPhala } from './data.js';

const NAKSHATRA_SPAN = 360 / 27;
const RASHI_SPAN = 30;
const MYANMAR_DIGITS = '၀၁၂၃၄၅၆၇၈၉';
const SIDEREAL_MONTH_MS = 27.321661 * 86400000;

export function toMM(value) {
  return String(value).replace(/[0-9]/g, d => MYANMAR_DIGITS[Number(d)]);
}

export function normalizeDeg(deg) {
  return ((deg % 360) + 360) % 360;
}

export function lahiriAyanamsa(instant) {
  const centuries = (instant.getTime() - Date.UTC(2000, 0, 1, 12)) / 3155760000000;
  return 23.85675 + (5028.796195 * centuries + 1.1054348 * centuries ** 2) / 3600;
}

function meanRahuTropical(instant) {
  const T = (instant.getTime() - Date.UTC(2000, 0, 1, 12)) / 3155760000000;
  const lon = 125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000;
  return normalizeDeg(lon);
}

export function planetTropical(id, instant) {
  switch (id) {
    case 'sun': return SunPosition(instant).elon;
    case 'moon': return EclipticGeoMoon(instant).lon;
    case 'mars': return Ecliptic(GeoVector(Body.Mars, instant, true)).elon;
    case 'mercury': return Ecliptic(GeoVector(Body.Mercury, instant, true)).elon;
    case 'jupiter': return Ecliptic(GeoVector(Body.Jupiter, instant, true)).elon;
    case 'venus': return Ecliptic(GeoVector(Body.Venus, instant, true)).elon;
    case 'saturn': return Ecliptic(GeoVector(Body.Saturn, instant, true)).elon;
    case 'rahu': return meanRahuTropical(instant);
    case 'ketu': return normalizeDeg(meanRahuTropical(instant) + 180);
    default: throw new RangeError('Unknown planet: ' + id);
  }
}

export function planetSidereal(id, instant) {
  return normalizeDeg(planetTropical(id, instant) - lahiriAyanamsa(instant));
}

export function moonSidereal(instant) {
  return planetSidereal('moon', instant);
}

export function formatDMS(deg) {
  const totalSec = Math.round(deg * 3600);
  const d = Math.floor(totalSec / 3600);
  const rem = totalSec % 3600;
  const m = Math.floor(rem / 60);
  const s = rem % 60;
  return toMM(`${d}° ${String(m).padStart(2, '0')}' ${String(s).padStart(2, '0')}"`);
}

const mstPartsFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Yangon',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

export function mstParts(instant = new Date()) {
  const map = Object.fromEntries(
    mstPartsFmt.formatToParts(instant).map(({ type, value }) => [type, value])
  );
  const year = Number(map.year);
  const month = Number(map.month);
  const day = Number(map.day);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return {
    year,
    month,
    day,
    weekday,
    hour24: Number(map.hour),
    minute: Number(map.minute),
    second: Number(map.second),
    iso: `${map.year}-${map.month}-${map.day}T${map.hour}:${map.minute}:${map.second}`,
  };
}

export function mstToDate(year, month, day, hour24, minute, second = 0) {
  const iso = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T${String(hour24).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`;
  const civil = new Date(iso + 'Z');
  if (!Number.isFinite(civil.getTime()) || civil.toISOString().slice(0, 19) !== iso) {
    throw new RangeError('ရက်စွဲနှင့် အချိန် မှန်ကန်မှုကို ပြန်စစ်ပါ။');
  }
  const offsets = new Set();
  for (const d of [-1, 0, 1]) {
    const probe = new Date(civil.getTime() + d * 86400000);
    offsets.add(Date.parse(mstParts(probe).iso + 'Z') - probe.getTime());
  }
  for (const offset of offsets) {
    const candidate = new Date(civil.getTime() - offset);
    if (mstParts(candidate).iso === iso) return candidate;
  }
  throw new RangeError('မြန်မာစံတော်ချိန်သို့ ပြောင်းလဲ၍ မရပါ။');
}

export function parse12Hour(hourStr, minStr, secStr, period) {
  const h = Number(hourStr);
  const m = Number(minStr);
  const s = secStr === '' || secStr == null ? 0 : Number(secStr);
  if (!Number.isInteger(h) || h < 1 || h > 12) throw new RangeError('နာရီကို ၁ မှ ၁၂ အတွင်း ထည့်ပါ။');
  if (!Number.isInteger(m) || m < 0 || m > 59) throw new RangeError('မိနစ်ကို ၀ မှ ၅၉ အတွင်း ထည့်ပါ။');
  if (!Number.isInteger(s) || s < 0 || s > 59) throw new RangeError('စက္ကန့်ကို ၀ မှ ၅၉ အတွင်း ထည့်ပါ။');
  if (period !== 'AM' && period !== 'PM') throw new RangeError('AM သို့မဟုတ် PM ရွေးပါ။');
  const hour24 = period === 'AM' ? (h === 12 ? 0 : h) : (h === 12 ? 12 : h + 12);
  return { hour24, minute: m, second: s };
}

export function formatMyanmarDate(instant) {
  const p = mstParts(instant);
  return toMM(`${String(p.day).padStart(2, '0')}/${String(p.month).padStart(2, '0')}/${p.year}`);
}

export function formatMyanmarTime12(instant, withSeconds = true) {
  const p = mstParts(instant);
  const period = p.hour24 >= 12 ? 'PM' : 'AM';
  const h12 = p.hour24 % 12 || 12;
  const base = withSeconds
    ? `${String(h12).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}:${String(p.second).padStart(2, '0')}`
    : `${String(h12).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}`;
  return `${toMM(base)} ${period}`;
}

export function formatMyanmarDateTime(instant, withSeconds = true) {
  return `${formatMyanmarDate(instant)} · ${formatMyanmarTime12(instant, withSeconds)}`;
}

export function formatRange(start, end) {
  if (!start || !end) return '—';
  const sp = mstParts(start);
  const ep = mstParts(end);
  const sameDay = sp.year === ep.year && sp.month === ep.month && sp.day === ep.day;
  if (sameDay) {
    return `${formatMyanmarDate(start)} · ${formatMyanmarTime12(start)} – ${formatMyanmarTime12(end)}`;
  }
  return `${formatMyanmarDateTime(start)} – ${formatMyanmarDateTime(end)}`;
}

function signedAngleDiff(a, b) {
  let d = ((a - b) % 360 + 360) % 360;
  if (d >= 180) d -= 360;
  return d;
}

export function findMoonCrossing(targetDeg, refInstant) {
  const target = normalizeDeg(targetDeg);
  const refLon = moonSidereal(refInstant);
  const diff = signedAngleDiff(target, refLon);
  const avgDegPerMs = 13.176358 / 86400000;
  let guess = refInstant.getTime() + diff / avgDegPerMs;

  for (let i = 0; i < 4; i++) {
    const lon = moonSidereal(new Date(guess));
    const err = signedAngleDiff(target, lon);
    if (Math.abs(err) < 0.00001) break;
    guess += err / avgDegPerMs;
  }

  let lo = guess - 30 * 60000;
  let hi = guess + 30 * 60000;
  while (signedAngleDiff(moonSidereal(new Date(lo)), target) > 0) lo -= 30 * 60000;
  while (signedAngleDiff(moonSidereal(new Date(hi)), target) < 0) hi += 30 * 60000;

  while (hi - lo > 1000) {
    const mid = Math.floor((lo + hi) / 2);
    if (signedAngleDiff(moonSidereal(new Date(mid)), target) < 0) lo = mid;
    else hi = mid;
  }
  return new Date(Math.round((lo + hi) / 2));
}

export function isPlanetRetrograde(id, instant) {
  if (id === 'sun' || id === 'moon') return false;
  if (id === 'rahu' || id === 'ketu') return true;
  const dt = 6 * 3600000;
  const lon1 = planetSidereal(id, new Date(instant.getTime() - dt));
  const lon2 = planetSidereal(id, new Date(instant.getTime() + dt));
  return signedAngleDiff(lon2, lon1) < 0;
}

const PLANET_STEP_DAYS = {
  moon: 0.2, sun: 2, mercury: 1, venus: 2, mars: 4, jupiter: 10, saturn: 20, rahu: 20, ketu: 20,
};

function planetNakAt(id, ms) {
  return Math.floor(planetSidereal(id, new Date(ms)) / NAKSHATRA_SPAN);
}

export function findPlanetNakshatraWindow(id, instant) {
  const center = instant.getTime();
  const currentNak = planetNakAt(id, center);
  const stepMs = (PLANET_STEP_DAYS[id] ?? 2) * 86400000;
  const maxSteps = 200;

  function searchEdge(direction) {
    let inside = center;
    let outside = center + direction * stepMs;
    let steps = 0;
    while (planetNakAt(id, outside) === currentNak && steps < maxSteps) {
      inside = outside;
      outside += direction * stepMs;
      steps++;
    }
    if (steps >= maxSteps) return { time: null, otherNak: null };
    const otherNak = planetNakAt(id, outside);
    let lo = inside;
    let hi = outside;
    while (Math.abs(hi - lo) > 1000) {
      const mid = Math.round((lo + hi) / 2);
      if (planetNakAt(id, mid) === currentNak) lo = mid;
      else hi = mid;
    }
    return {
      time: new Date(direction > 0 ? Math.max(lo, hi) : Math.min(lo, hi)),
      otherNak,
    };
  }

  const prev = searchEdge(-1);
  const next = searchEdge(1);
  return {
    currentNak,
    prevNak: prev.otherNak,
    entry: prev.time,
    exit: next.time,
    nextNak: next.otherNak,
    retrograde: isPlanetRetrograde(id, instant),
  };
}

export function computeSnapshot(instant) {
  const planets = PLANETS.map(p => {
    const lon = planetSidereal(p.id, instant);
    const rashiIndex = Math.floor(lon / RASHI_SPAN);
    const degInRashi = lon - rashiIndex * RASHI_SPAN;
    const nakIndex = Math.floor(lon / NAKSHATRA_SPAN);
    const degInNak = lon - nakIndex * NAKSHATRA_SPAN;
    const pada = Math.min(4, Math.floor(degInNak / (NAKSHATRA_SPAN / 4)) + 1);
    return {
      ...p,
      lon,
      rashiIndex,
      rashiName: RASHIS[rashiIndex],
      degInRashi,
      nakIndex,
      nakName: NAKSHATRAS[nakIndex],
      pada,
      degInNak,
    };
  });

  return {
    instant,
    sun: planets[0],
    moon: planets[1],
    planets,
  };
}

export function countFromJanma(planetNakIndex, janmaNakIndex) {
  return ((planetNakIndex - janmaNakIndex) % 27 + 27) % 27 + 1;
}

export function computeAngaPhalaForSnapshot(snapshot, janmaNakIndex, includeWindows = true) {
  return snapshot.planets.map(p => {
    const count = countFromJanma(p.nakIndex, janmaNakIndex);
    const anga = lookupAngaPhala(p.id, count);
    const win = includeWindows ? findPlanetNakshatraWindow(p.id, snapshot.instant) : null;
    return {
      ...p,
      count,
      anga,
      retrograde: win ? win.retrograde : isPlanetRetrograde(p.id, snapshot.instant),
      entry: win?.entry ?? null,
      exit: win?.exit ?? null,
      nextNakName: win?.nextNak != null ? NAKSHATRAS[win.nextNak] : '—',
    };
  });
}

// ဇနမနက္ခတ် စန်းယှဉ်တဲ့နေ့ (၂၇ ရက်စာ အတို ဟောနည်း)
// Finds the active (most recent / currently ongoing) Moon transit through janmaNakIndex
// plus the next `upcomingCount` cycles (~27.32 days apart).
function buildMoonJanmaCycle(janmaNakIndex, approxCenterInstant) {
  const startDeg = janmaNakIndex * NAKSHATRA_SPAN;
  const endDeg = normalizeDeg((janmaNakIndex + 1) * NAKSHATRA_SPAN);
  const entry = findMoonCrossing(startDeg, approxCenterInstant);
  const exit = findMoonCrossing(endDeg, new Date(entry.getTime() + 18 * 3600000));
  const entryParts = mstParts(entry);
  const exitParts = mstParts(exit);
  const entryForecast = JANMA_WEEKDAY_FORECAST[entryParts.weekday];
  const exitForecast = JANMA_WEEKDAY_FORECAST[exitParts.weekday];
  const spansTwoDays = entryParts.weekday !== exitParts.weekday;
  const nextCycleApproxEnd = new Date(entry.getTime() + 27 * 86400000);
  return {
    entry,
    exit,
    entryWeekday: entryParts.weekday,
    exitWeekday: exitParts.weekday,
    spansTwoDays,
    entryForecast,
    exitForecast,
    cycleEndApprox: nextCycleApproxEnd,
  };
}

export function computeJanmaMoonCycles(janmaNakIndex, refInstant, upcomingCount = 3) {
  const targetStartDeg = janmaNakIndex * NAKSHATRA_SPAN;
  const targetMidDeg = normalizeDeg(targetStartDeg + NAKSHATRA_SPAN / 2);
  const refLon = moonSidereal(refInstant);
  const avgDegPerMs = 13.176358 / 86400000;

  // Backward distance from refLon to targetStartDeg (0..360)
  const backDeg = normalizeDeg(refLon - targetStartDeg);
  const approxLastEntryMs = refInstant.getTime() - backDeg / avgDegPerMs;
  let active = buildMoonJanmaCycle(janmaNakIndex, new Date(approxLastEntryMs + 12 * 3600000));

  // Ensure active.entry <= refInstant (in case of Moon speed variation)
  if (active.entry.getTime() > refInstant.getTime()) {
    active = buildMoonJanmaCycle(janmaNakIndex, new Date(active.entry.getTime() - SIDEREAL_MONTH_MS + 12 * 3600000));
  } else {
    // Check if the next cycle has actually already started
    const maybeNext = buildMoonJanmaCycle(janmaNakIndex, new Date(active.entry.getTime() + SIDEREAL_MONTH_MS + 12 * 3600000));
    if (maybeNext.entry.getTime() <= refInstant.getTime()) {
      active = maybeNext;
    }
  }

  const isOngoingNow = refInstant.getTime() >= active.entry.getTime() && refInstant.getTime() <= active.exit.getTime();
  const daysElapsed = Math.max(0, Math.floor((refInstant.getTime() - active.entry.getTime()) / 86400000));

  const upcoming = [];
  let prevEntry = active.entry;
  for (let i = 0; i < upcomingCount; i++) {
    const nextCycle = buildMoonJanmaCycle(janmaNakIndex, new Date(prevEntry.getTime() + SIDEREAL_MONTH_MS + 12 * 3600000));
    upcoming.push(nextCycle);
    prevEntry = nextCycle.entry;
  }

  return {
    janmaNakIndex,
    janmaNakName: NAKSHATRAS[janmaNakIndex],
    isOngoingNow,
    daysElapsed,
    active,
    upcoming,
  };
}

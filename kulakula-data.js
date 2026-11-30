// သရောဒယရဲ့ ကုလာကုလစက် (၂၈ နက္ခတ် + တိထိ + နေ့/ဂြိုဟ် — ကုလ / အကုလ / ကုလာကုလ)

import { NAKSHATRAS_28, nakshatra28FromLon } from './pathi-rahu-data.js';
import { mstParts } from './ephemeris.js';

export const KULA_STARS = [2, 4, 8, 10, 12, 14, 16, 18, 20, 23, 27]; // ၁၁ လုံး
export const AKULA_STARS = [1, 3, 5, 7, 9, 11, 13, 15, 17, 21, 24, 26, 28]; // ၁၃ လုံး
export const KULAKULA_STARS = [6, 19, 22, 25]; // ၄ လုံး

export const KULA_TITHIS = [4, 8, 12, 14];
export const AKULA_TITHIS = [1, 3, 5, 7, 9, 11, 13, 15];
export const KULAKULA_TITHIS = [2, 6, 10]; // ကျမ်းစာပုံနှိပ်တွင် ၁၊ ၆၊ ၁၀ ဟုပါသော်လည်း ၁ သည် အကုလဖြစ်၍ ကျန် ၂၊ ၆၊ ၁၀

export const KULA_PLANETS = ['mars', 'venus'];
export const AKULA_PLANETS = ['sun', 'moon', 'jupiter', 'saturn'];
export const KULAKULA_PLANETS = ['mercury'];

// Weekday (0=Sun..6=Sat) -> class
export const WEEKDAY_CLASS = [
  { name: 'တနင်္ဂနွေနေ့', cls: 'akula' },
  { name: 'တနင်္လာနေ့', cls: 'akula' },
  { name: 'အင်္ဂါနေ့', cls: 'kula' },
  { name: 'ဗုဒ္ဓဟူးနေ့', cls: 'kulakula' },
  { name: 'ကြာသပတေးနေ့', cls: 'akula' },
  { name: 'သောကြာနေ့', cls: 'kula' },
  { name: 'စနေနေ့', cls: 'akula' },
];

export const CLASS_META = {
  kula: { id: 'kula', label: 'ကုလ (နဂို · သုဘ)', short: 'ကုလ', tone: 'good' },
  akula: { id: 'akula', label: 'အကုလ (ယာယီ · အသုဘ)', short: 'အကုလ', tone: 'caution' },
  kulakula: { id: 'kulakula', label: 'ကုလာကုလ (စေ့စပ်)', short: 'ကုလာကုလ', tone: 'neutral' },
  rahu_ketu: { id: 'rahu_ketu', label: 'ရာဟု/ကိတ် (သဘောဖျက်)', short: 'သဘောဖျက်', tone: 'caution' },
};

export const KULAKULA_NOTES = [
  {
    title: '၁။ သရောဒယကျမ်းရင်း ရဏအမှု (၃) ချက်',
    body: '(၁) အကုလတိထိ + အကုလနေ့ + အကုလနက္ခတ် (စန်းယှဉ်) သုံးခုထပ်မိချိန် ရဏအမှုစရင် ယာယီနိုင်မယ်။ (၂) ကုလတိထိ + ကုလနေ့ + ကုလနက္ခတ် (စန်းယှဉ်) သုံးခုထပ်မိချိန် ရဏအမှုစရင် နဂိုနိုင်မယ်။ (၃) ကုလာကုလတိထိ + ကုလာကုလနေ့ + ကုလာကုလနက္ခတ် (စန်းယှဉ်) သုံးခုထပ်မိချိန် ရဏအမှုစရင် နဂိုနဲ့ ယာယီ စေ့စပ်မှု ဖြစ်ပေါ်လိမ့်မယ်။',
  },
  {
    title: '၂။ ဇနမနက္ခတ်၊ ဇနမတိထိ နှင့် မွေးနေ့ (၃) မျိုး ချိန်ဆပုံ',
    body: 'ဇနမနက္ခတ်၊ ဇနမတိထိ နှင့် မွေးနေ့ သုံးမျိုးကို စစ်ဆေး၍ ကုလ (နဂိုအား) များသလား၊ အကုလ (ယာယီအား) များသလား ဝေဖန်ပြီး အားများရာအလိုက် ဘဝကို နေထိုင်ဖြတ်သန်းသင့်သည်။',
  },
  {
    title: '၃။ ဂြိုဟ်စီးနက္ခတ် နှင့် ရာဟု/ကိတ် သတိပြုချက်',
    body: 'နာမ်ကို ဦးစားပေးသော ကုလနက္ခတ်ကို သုဘ/မင်္ဂလာနက္ခတ်၊ ရုပ်ကို ဦးစားပေးလွန်းသော အကုလနက္ခတ်ကို အသုဘ/အမင်္ဂလာနက္ခတ်ဟု ခေါ်သည်။ ကုလဂြိုဟ် ကုလနက္ခတ်ပေါ်စီးလျှင် ကုလ/မင်္ဂလာ အလွန်အင်အားကြီးမည်။ အကုလဂြိုဟ် ကုလနက္ခတ်ပေါ်စီးလျှင် ကုလလိုပဲ အကျိုးပေးရမည်။ ကုလဂြိုဟ် အကုလနက္ခတ်ပေါ်စီးလျှင် ကုလသဘော ပိုထင်ရှားမည်။ ရာဟုနှင့် ကိတ်သည် ၎င်းတို့စီးသော နက္ခတ်၏ ကုလ/အကုလသဘောကို ဖျက်ဆီးပစ်တတ်သဖြင့် ဆန့်ကျင်ဘက်သဘောကို သတိကပ်ဆင်ခြင်ရမည်။',
  },
  {
    title: '၄။ မူလဇာတာ နှင့် အခါရွေး (မြေဝယ်၊ ကားဝယ်၊ လုပ်ငန်းစ)',
    body: 'မူလဇာတာ၊ မြေဝယ်တဲ့ ဇာတာ၊ ကားဝယ်တဲ့ ဇာတာ၊ လုပ်ငန်းစပြီး ထူထောင်သော ဇာတာတွေမှာ ကုလနက္ခတ် များရင် များသလောက် ဘဝဟာ ချောမွေ့ဖြောင့်ဖြူးမယ်၊ ချမ်းသာကြွယ်ဝမယ်၊ ကျက်သရေမင်္ဂလာ ကြီးမားမယ်။ (မှတ်ချက် — တိထိပုံနှိပ်စာတွင် ကုလာကုလတိထိကို ၁၊ ၆၊ ၁၀ ဟု ဖော်ပြထားသော်လည်း ၁ သည် အကုလတိထိဖြစ်သဖြင့် တွက်ချက်ရာတွင် ကျန်ရှိသော တိထိ ၂၊ ၆၊ ၁၀ ကို ကုလာကုလအဖြစ် ယူထားပါသည်။)',
  },
];

export function starClass(num28) {
  if (KULA_STARS.includes(num28)) return 'kula';
  if (KULAKULA_STARS.includes(num28)) return 'kulakula';
  return 'akula';
}

export function tithiClass(tithi15) {
  if (KULA_TITHIS.includes(tithi15)) return 'kula';
  if (KULAKULA_TITHIS.includes(tithi15)) return 'kulakula';
  return 'akula';
}

export function planetClass(planetId) {
  if (KULA_PLANETS.includes(planetId)) return 'kula';
  if (AKULA_PLANETS.includes(planetId)) return 'akula';
  if (KULAKULA_PLANETS.includes(planetId)) return 'kulakula';
  return 'rahu_ketu';
}

function interactionNote(pCls, sCls) {
  if (pCls === 'rahu_ketu') {
    if (sCls === 'kula') return 'ကုလနက္ခတ်သဘောကို ဖျက်ဆီး၍ အကုလသဘော ပြတတ်သည် (သတိပြု)။';
    if (sCls === 'akula') return 'အကုလနက္ခတ်သဘောကို ဖျက်ဆီး၍ ဆန့်ကျင်ဘက်သဘော ပြတတ်သည်။';
    return 'ကုလာကုလနက္ခတ်ပေါ် စီးသဖြင့် အယူအဆ ခက်ခဲရှုပ်ထွေးတတ်သည်။';
  }
  if (pCls === 'kula' && sCls === 'kula') return 'ကုလ/သုဘ/မင်္ဂလာ အလွန်အင်အားကြီးမည်။';
  if (pCls === 'akula' && sCls === 'kula') return 'ကုလနက္ခတ်ပေါ်စီး၍ ကုလလိုပဲ အကျိုးပေးရမည် (အကုလ မထင်ရှား)။';
  if (pCls === 'kula' && sCls === 'akula') return 'အကုလအား ပြသော်လည်း ကုလသဘော ပိုထင်ရှားမည်။';
  if (pCls === 'akula' && sCls === 'akula') return 'အကုလနက္ခတ်ပေါ် အကုလဂြိုဟ်စီး (အကုလအား ပြင်း)။';
  return 'ကုလာကုလ (နှစ်မျိုးရော/စေ့စပ်) သဘော။';
}

export function computeKulakula(snapshot, instant) {
  const parts = mstParts(instant);
  const wd = WEEKDAY_CLASS[parts.weekday];

  // Tithi from Moon - Sun sidereal elongation (identical to tropical elongation)
  const diff = ((snapshot.moon.lon - snapshot.sun.lon) % 360 + 360) % 360;
  const tithi30 = Math.floor(diff / 12) + 1;
  const paksha = tithi30 <= 15 ? 'လဆန်း' : 'လပြည့်ကျော်';
  const tithi15 = tithi30 <= 15 ? tithi30 : tithi30 - 15;
  const tCls = tithiClass(tithi15);

  const moonNak28 = nakshatra28FromLon(snapshot.moon.lon);
  const mCls = starClass(moonNak28.num);

  // Triple match (Swarodaya core rule)
  let tripleMatch = null;
  if (tCls === 'akula' && wd.cls === 'akula' && mCls === 'akula') {
    tripleMatch = { cls: 'akula', text: 'အကုလ (၃) ခု ထပ်မိချိန် — ရဏအမှု စရင် ယာယီနိုင်မယ်။' };
  } else if (tCls === 'kula' && wd.cls === 'kula' && mCls === 'kula') {
    tripleMatch = { cls: 'kula', text: 'ကုလ (၃) ခု ထပ်မိချိန် — ရဏအမှု စရင် နဂိုနိုင်မယ်။' };
  } else if (tCls === 'kulakula' && wd.cls === 'kulakula' && mCls === 'kulakula') {
    tripleMatch = { cls: 'kulakula', text: 'ကုလာကုလ (၃) ခု ထပ်မိချိန် — ရဏအမှု စရင် နဂိုနဲ့ ယာယီ စေ့စပ်မှု ဖြစ်ပေါ်လိမ့်မယ်။' };
  }

  // 3-factor tally (Moon Nakshatra + Tithi + Weekday)
  const trioCounts = { kula: 0, akula: 0, kulakula: 0 };
  trioCounts[mCls]++;
  trioCounts[tCls]++;
  trioCounts[wd.cls]++;

  let trioVerdict;
  if (trioCounts.kula > trioCounts.akula && trioCounts.kula >= trioCounts.kulakula) {
    trioVerdict = 'ကုလ (နဂိုအား) များသည် — နဂိုအတိုင်း တည်ငြိမ်ဖြောင့်ဖြူးစွာ နေထိုင်သင့်သည်။';
  } else if (trioCounts.akula > trioCounts.kula && trioCounts.akula >= trioCounts.kulakula) {
    trioVerdict = 'အကုလ (ယာယီအား) များသည် — ဘဝကို ယာယီလို နေထိုင်ဖြတ်သန်းသင့်သည်။';
  } else {
    trioVerdict = 'ကုလ နှင့် အကုလ/ကုလာကုလ မျှတနေသည်။';
  }

  // All 9 planets
  const planets = snapshot.planets.map(p => {
    const nak28 = nakshatra28FromLon(p.lon);
    const sCls = starClass(nak28.num);
    const pCls = planetClass(p.id);
    return {
      ...p,
      nak28,
      starCls: sCls,
      planetCls: pCls,
      interaction: interactionNote(pCls, sCls),
    };
  });

  const starCounts = { kula: 0, akula: 0, kulakula: 0 };
  planets.forEach(p => starCounts[p.starCls]++);

  return {
    weekday: wd,
    tithi: { paksha, tithi15, tithi30, cls: tCls },
    moonNak28,
    moonCls: mCls,
    tripleMatch,
    trioCounts,
    trioVerdict,
    planets,
    starCounts,
  };
}

export function starName28(num) {
  return NAKSHATRAS_28[num - 1]?.name || '';
}

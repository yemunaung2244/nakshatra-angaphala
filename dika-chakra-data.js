// နက္ခတ္တ ဒိက စက် (အရပ် ၈ မျက်နှာ ပုံသေစက် — ၂၈ နက္ခတ် + ပါဒ်ခွဲစနစ်)

import { nakshatra28FromLon } from './pathi-rahu-data.js';

export const DIKA_DIRECTIONS = {
  northeast: {
    id: 'northeast',
    name: 'အရှေ့မြောက်ထောင့်',
    shortName: 'အရှေ့မြောက်',
    starsLabel: 'ကြတ္တိကာ၊ ရောဟဏီ၊ မိဂသီ၊ အဒြ (၁-၂ ပါဒ်)',
    isWealthZone: false,
    isFastZone: false,
  },
  east: {
    id: 'east',
    name: 'အရှေ့အရပ်',
    shortName: 'အရှေ့',
    starsLabel: 'အဒြ (၃-၄ ပါဒ်)၊ ပုဏ္ဏဖုသျှ၊ ဖုသျှ၊ အသလိဿ',
    isWealthZone: true,
    isFastZone: true,
  },
  southeast: {
    id: 'southeast',
    name: 'အရှေ့တောင်အရပ်',
    shortName: 'အရှေ့တောင်',
    starsLabel: 'မာဃ၊ ပြုဗ္ဗဖလဂုဏီ၊ ဥတ္တရဖလဂုဏီ၊ ဟဿတ (၁-၂ ပါဒ်)',
    isWealthZone: false,
    isFastZone: false,
  },
  south: {
    id: 'south',
    name: 'တောင်အရပ်',
    shortName: 'တောင်',
    starsLabel: 'ဟဿတ (၃-၄ ပါဒ်)၊ စိတြ၊ သွာတိ၊ ဝိသာခါ',
    isWealthZone: false,
    isFastZone: false,
  },
  southwest: {
    id: 'southwest',
    name: 'အနောက်တောင်အရပ်',
    shortName: 'အနောက်တောင်',
    starsLabel: 'အနုရာဓ၊ ဇေဋ္ဌ၊ မူလ၊ ပြုဗ္ဗာသာဠ် (၁-၂ ပါဒ်)',
    isWealthZone: true,
    isFastZone: true,
  },
  west: {
    id: 'west',
    name: 'အနောက်အရပ်',
    shortName: 'အနောက်',
    starsLabel: 'ပြုဗ္ဗာသာဠ် (၃-၄ ပါဒ်)၊ ဥတ္တရာသာဠ်၊ အဘိဇိ၊ သရဝဏ်',
    isWealthZone: true,
    isFastZone: false,
  },
  northwest: {
    id: 'northwest',
    name: 'အနောက်မြောက်အရပ်',
    shortName: 'အနောက်မြောက်',
    starsLabel: 'ဓနသိဒ္ဓိ ★၊ သတ္တဘိသျှ၊ ပြုဗ္ဗာဘဒြပိုဒ်၊ ဥတ္တရဘဒြပိုဒ် (၁-၂ ပါဒ်)',
    isWealthZone: false, // ဓနသိဒ္ဓိ တစ်လုံးတည်းသာ ပါဝင်သည်
    isFastZone: false,
  },
  north: {
    id: 'north',
    name: 'မြောက်အရပ်',
    shortName: 'မြောက်',
    starsLabel: 'ဥတ္တရဘဒြပိုဒ် (၃-၄ ပါဒ်)၊ ရေဝတီ၊ အဿဝဏီ၊ ဘရဏီ',
    isWealthZone: false,
    isFastZone: false,
  },
};

export const DIKA_GRID_ORDER = [
  'northwest', 'north', 'northeast',
  'west', 'center', 'east',
  'southwest', 'south', 'southeast',
];

// Weekday (0=Sun..6=Sat) -> planet id for မွေးနံဂြိုဟ်
export const WEEKDAY_PLANET_ID = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];

export const DIKA_NOTES = [
  {
    title: '၁။ ချမ်းသာကြွယ်ဝခြင်း နှင့် ကျော်ကြားခြင်း စည်းမျဉ်း',
    body: 'အရှေ့အရပ် (အဒြ ၃-၄ ပါဒ်၊ ပုဏ္ဏဖုသျှ၊ ဖုသျှ၊ အသလိဿ)၊ အနောက်တောင်အရပ် (အနုရာဓ၊ ဇေဋ္ဌ၊ မူလ၊ ပြုဗ္ဗာသာဠ် ၁-၂ ပါဒ်)၊ အနောက်အရပ် (ပြုဗ္ဗာသာဠ် ၃-၄ ပါဒ်၊ ဥတ္တရာသာဠ်၊ အဘိဇိ၊ သရဝဏ်) နှင့် အနောက်မြောက်အရပ်မှ ဓနသိဒ္ဓိနက္ခတ် တစ်လုံးတည်း — ဤနက္ခတ်များတွင် လဂ်အစ ဂြိုဟ်ကြီး အနည်းဆုံး (၃) လုံး ရှိပါက နာမည်ဂုဏ်သတင်းကောင်း ထင်ရှားကျော်ကြားခြင်းနှင့် ချမ်းသာကြွယ်ဝခြင်း အကျိုးပေးမည်။ ဂြိုဟ်များလေ ပို၍ ထင်ရှားလေဖြစ်သည်။ အရှေ့နှင့် အနောက်တောင်အရပ်မှ နက္ခတ်များသည် ပိုကောင်းပြီး အကျိုးပေး အင်မတန်မြန်သည်။',
  },
  {
    title: '၂။ အလွယ်ဆုံးဖြတ်နည်း (၈ လုံးစနစ်)',
    body: 'အနုရာဓအစ အဘိဇိအပါအဝင် ဓနသိဒ္ဓိအဆုံး (၈) လုံးသော နက္ခတ်များ (အနုရာဓ၊ ဇေဋ္ဌ၊ မူလ၊ ပြုဗ္ဗာသာဠ်၊ ဥတ္တရာသာဠ်၊ အဘိဇိ၊ သရဝဏ်၊ ဓနသိဒ္ဓိ) ကိုပဲ ယူ၍ အလွယ်တကူ ဆုံးဖြတ်နိုင်သည်။',
  },
  {
    title: '၃။ မွေးနံဂြိုဟ် နှင့် အခါရွေး အသုံးပြုပုံ',
    body: 'မွေးနံဂြိုဟ်ကို ဤစက်ထဲတွင် ထည့်ကြည့်ပါက ထူးခြားချက်များ တွေ့ရမည်။ ရတနာဝယ်ခြင်း၊ မြေဝယ်ခြင်းစသော အခါရွေးရာတွင် ဤချမ်းသာနက္ခတ်များ၌ ကောဇာစန်းယှဉ်နေချိန်၊ သောကြာ၊ ကြာသပတေး၊ လာဘဘာဝသခင်ဂြိုဟ်၊ လဂ် စီးနေချိန်များကို ရွေးချယ်အသုံးပြုနိုင်သည်။',
  },
  {
    title: '၄။ ကျန်အရပ်မျက်နှာများရှိ ဂြိုဟ်များ',
    body: 'အရှေ့မြောက်၊ အရှေ့တောင် စသော ကျန်နေရာများမှ နက္ခတ်များတွင် စီးသော မူလ/ကောဇာ ဂြိုဟ်များသည် ဘာဒုက္ခမျှ မပေးသော်လည်း ဒုက္ခ သို့မဟုတ် လာဘ်လာဘ စီးပွားဥစ္စာ လာမည့်အခါ ၎င်းတို့၏ ပရိယာယ် သဘောသဘာဝအလိုက် ၎င်းတို့ရှိရာ အရပ်မျက်နှာမှ လာတတ်သည်။',
  },
];

// Map sidereal longitude (0..360) to Dika direction & wealth flags
export function dikaFromLongitude(lon) {
  const x = ((lon % 360) + 360) % 360;
  const nak28 = nakshatra28FromLon(x);
  let dirId;
  if (x >= 26 + 40 / 60 && x < 73 + 20 / 60) {
    dirId = 'northeast';
  } else if (x >= 73 + 20 / 60 && x < 120) {
    dirId = 'east';
  } else if (x >= 120 && x < 166 + 40 / 60) {
    dirId = 'southeast';
  } else if (x >= 166 + 40 / 60 && x < 213 + 20 / 60) {
    dirId = 'south';
  } else if (x >= 213 + 20 / 60 && x < 260) {
    dirId = 'southwest';
  } else if (x >= 260 && x < 293 + 20 / 60) {
    dirId = 'west';
  } else if (x >= 293 + 20 / 60 && x < 340) {
    dirId = 'northwest';
  } else {
    dirId = 'north';
  }

  const isDhanishtha = x >= 293 + 20 / 60 && x < 306 + 40 / 60;
  const isWealthStar = dirId === 'east' || dirId === 'southwest' || dirId === 'west' || isDhanishtha;
  const isFastWealth = dirId === 'east' || dirId === 'southwest';
  // Shortcut 8 stars: Anuradha (213°20') through Dhanishtha (306°40')
  const isShortcut8 = x >= 213 + 20 / 60 && x < 306 + 40 / 60;

  return {
    dirId,
    dir: DIKA_DIRECTIONS[dirId],
    nak28,
    isDhanishtha,
    isWealthStar,
    isFastWealth,
    isShortcut8,
  };
}

export function computeDikaChakra(snapshot, weekday = null) {
  const birthDayPlanetId = weekday != null ? WEEKDAY_PLANET_ID[weekday] : null;
  const planets = snapshot.planets.map(p => ({
    ...p,
    dika: dikaFromLongitude(p.lon),
    isBirthDayPlanet: p.id === birthDayPlanetId,
  }));

  const wealthPlanets = planets.filter(p => p.dika.isWealthStar);
  const fastPlanets = planets.filter(p => p.dika.isFastWealth);
  const shortcutPlanets = planets.filter(p => p.dika.isShortcut8);
  const birthDayPlanet = planets.find(p => p.isBirthDayPlanet) || null;

  const byDirection = {};
  for (const id of Object.keys(DIKA_DIRECTIONS)) {
    byDirection[id] = planets.filter(p => p.dika.dirId === id);
  }

  return {
    planets,
    wealthPlanets,
    fastPlanets,
    shortcutPlanets,
    birthDayPlanet,
    byDirection,
    hasWealthYoga: wealthPlanets.length >= 3,
  };
}

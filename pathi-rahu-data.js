// ပထိ ရာဟုစက် (နက္ခတ် ၂၈ လုံးစနစ် · အဘိဇိပါ — ပထမနည်း နှင့် ဒုတိယနည်း)

export const NAKSHATRAS_28 = [
  { num: 1, name: 'အဿဝဏီ', group: 'dharma' },
  { num: 2, name: 'ဘရဏီ', group: 'artha' },
  { num: 3, name: 'ကြတ္တိကာ', group: 'kama' },
  { num: 4, name: 'ရောဟဏီ', group: 'moksha' },
  { num: 5, name: 'မိဂသီ', group: 'moksha' },
  { num: 6, name: 'အဒြ', group: 'kama' },
  { num: 7, name: 'ပုဏ္ဏဖုသျှ', group: 'artha' },
  { num: 8, name: 'ဖုသျှ', group: 'dharma' },
  { num: 9, name: 'အသလိဿ', group: 'dharma' },
  { num: 10, name: 'မာဃ', group: 'artha' },
  { num: 11, name: 'ပြုဗ္ဗဖလဂုဏီ', group: 'kama' },
  { num: 12, name: 'ဥတ္တရဖလဂုဏီ', group: 'moksha' },
  { num: 13, name: 'ဟဿတ', group: 'moksha' },
  { num: 14, name: 'စိတြ', group: 'kama' },
  { num: 15, name: 'သွာတိ', group: 'artha' },
  { num: 16, name: 'ဝိသာခါ', group: 'dharma' },
  { num: 17, name: 'အနုရာဓ', group: 'dharma' },
  { num: 18, name: 'ဇေဋ္ဌ', group: 'artha' },
  { num: 19, name: 'မူလ', group: 'kama' },
  { num: 20, name: 'ပြုဗ္ဗာသာဠ်', group: 'moksha' },
  { num: 21, name: 'ဥတ္တရာသာဠ်', group: 'moksha' },
  { num: 22, name: 'အဘိဇိ', group: 'kama' },
  { num: 23, name: 'သရဝဏ်', group: 'artha' },
  { num: 24, name: 'ဓနသိဒ္ဓ', group: 'dharma' },
  { num: 25, name: 'သတ္တဘိသျှ', group: 'dharma' },
  { num: 26, name: 'ပြုဗ္ဗဘဒြပိုဒ်', group: 'artha' },
  { num: 27, name: 'ဥတ္တရဘဒြပိုဒ်', group: 'kama' },
  { num: 28, name: 'ရေဝတီ', group: 'moksha' },
];

export const PATHI_GROUPS = {
  dharma: {
    id: 'dharma',
    name: 'ဓမ္မနက္ခတ်များ',
    shortName: 'ဓမ္မ',
    karaka: 'စနေ',
    karakaId: 'saturn',
    rahuEffect: 'ဓမ္မနက္ခတ်ပေါ် စီးချိန်မှာ ဓမ္မကို ဖျက်ဆီးပစ်မယ်။ လူ့စိတ်ကို လှည့်ဖြားသိမ်းသွင်းပြီး ဓမ္မဆိုတဲ့ ကျင့်ဝတ်တွေကို မလေးစားတာ၊ ပယ်တာ၊ ဖျက်ဆီးပစ်တာတွေ ဖြစ်လာမယ်။',
    ketuEffect: 'လက်ဆင့်ကမ်းခွင့် မပေးသော၊ စုဆောင်းခွင့် မပေးသော ဂြိုဟ် — အစဉ်အလာက လက်ခံထားတဲ့ ကျင့်ဝတ်သဘောကို လက်ဆင့်ကမ်း မယူတတ်ပါ။',
  },
  artha: {
    id: 'artha',
    name: 'အတ္ထနက္ခတ်များ',
    shortName: 'အတ္ထ',
    karaka: 'ကြာသပတေး',
    karakaId: 'jupiter',
    rahuEffect: 'သူတစ်ပါး ပစ္စည်း အချောင်လိုချင်စိတ် ဖြစ်လာမယ်။ ခိုးယူတတ်မယ်။ မတရားသိမ်းတတ်မယ်။ ကိုယ်ရှာလို့ ရတာတွေကို လှူပစ်တတ်မယ်။ သူတစ်ပါးကိုလဲ မစုဆောင်းပဲ လှူခိုင်းမယ်။ (နက္ခတ်ပရိယာယ်နှင့် ဇနမနက္ခတ်မှ အကွာအဝေးဖြင့် ချိန်ဆရမည်။)',
    ketuEffect: 'လက်ဆင့်ကမ်းခွင့် မပေးသော၊ စုဆောင်းခွင့် မပေးသော ဂြိုဟ် — ငွေ မစုနိုင်တာ၊ ပညာ မစုဆောင်းနိုင်တာ၊ ရှာထားစုထားတဲ့ ငွေတို့ ပညာတို့ကို လက်ဆင့် မကမ်းနိုင်တာ ဖြစ်တတ်တယ်။',
  },
  kama: {
    id: 'kama',
    name: 'ကာမနက္ခတ်များ',
    shortName: 'ကာမ',
    karaka: 'သောကြာ',
    karakaId: 'venus',
    rahuEffect: 'ကာမနက္ခတ်အုပ်စုတွင် ရာဟုစီးနေချိန် ကာမဆိုင်ရာ ကိစ္စရပ်များကို ဆွဲဆောင်သိမ်းသွင်း ဖျက်ဆီးတတ်သဖြင့် ဉာဏ်နှင့်ချိန်ဆရမည်။',
    ketuEffect: 'လက်ဆင့်ကမ်းခွင့် မပေးသော၊ စုဆောင်းခွင့် မပေးသော ဂြိုဟ်အဖြစ် ကာမဆိုင်ရာ ကိစ္စများတွင် ချိန်ဆရမည်။',
  },
  moksha: {
    id: 'moksha',
    name: 'မောက္ခနက္ခတ်များ',
    shortName: 'မောက္ခ',
    karaka: 'ကိတ်',
    karakaId: 'ketu',
    rahuEffect: 'မောက္ခနက္ခတ်အုပ်စုတွင် ရာဟုစီးနေချိန် လွတ်မြောက်မှုလမ်းကြောင်းကို ဆွဲဆောင်လှည့်ဖြားတတ်သဖြင့် ဉာဏ်နှင့်ချိန်ဆရမည်။',
    ketuEffect: 'ကိတ်ဂြိုဟ်သည် မောက္ခနက္ခတ်၏ ကာရကဂြိုဟ်ဖြစ်သဖြင့် ဤမောက္ခနက္ခတ်များတွင် စီးခြင်းသည် ပိတ်ပင်ခြင်း မဟုတ်ပါ။',
  },
};

export const PATHI_GROUP_ORDER = ['dharma', 'artha', 'kama', 'moksha'];

// ဒုတိယနည်း — တနင်္ဂနွေ (နဂို) နှင့် တနင်္လာ (ယာယီ) ၁၆ တွဲ
export const PATHI_METHOD2 = {
  'dharma:dharma': { text: 'စစ်ပွဲဟာ သရေဖြစ်မယ်။ ဒါပေမယ့် ယာယီ နည်းနည်း အသာစီးရမယ်။', tone: 'neutral' },
  'dharma:artha': { text: 'နဂို နိုင်ပါမယ်။ ဒါပေမယ့် နည်းနည်း ဝီရိယ စိုက်ထုတ်ရပါမယ်။', tone: 'good' },
  'dharma:kama': { text: 'နှစ်ဖက်လုံးမှာ ပုန်ကန်မှု ဖြစ်မယ်။', tone: 'caution' },
  'dharma:moksha': { text: 'စေ့စပ်ညှိနှိုင်းမှု ဖြစ်ပေါ်မယ်။ နှစ်ဖက်လုံးမှာ အကျိုးအမြတ် ရှိမယ်။', tone: 'good' },

  'artha:dharma': { text: 'သောမဂြိုဟ် အမြင်အယှဉ် ရှိသောသူက အနိုင်ရမယ်။', tone: 'neutral' },
  'artha:artha': { text: 'ယာယီ ရှုံးမယ်။', tone: 'caution' },
  'artha:kama': { text: 'နှစ်ဖက်လုံး အကြီးအကျယ် ပျက်စီးမယ်။', tone: 'caution' },
  'artha:moksha': { text: 'ယာယီနိုင်မယ်။ ယာယီမှာ သောမ အမြင်အယှဉ်ရှိရင် နဂိုရဲ့ မြေကိုပါ ရယူသိမ်းပိုက်နိုင်မယ်။', tone: 'good' },

  'kama:dharma': { text: 'ယာယီနိုင်မယ်။ ယာယီမှာ သောမ အမြင်အယှဉ် ရှိရင် ယာယီဟာ နဂိုရဲ့ စည်းစိမ်ဥစ္စာ ရတနာတွေကိုပါ သိမ်းပိုက်နိုင်မယ်။', tone: 'good' },
  'kama:artha': { text: 'ယာယီနိုင်မယ်။ ယာယီမှာ သောမ ဗုဒ္ဓဟူး အမြင်အယှဉ် ရှိရင် ယာယီဟာ နဂိုရဲ့ ဇနီးမယား၊ မိန်းမ ရတနာကိုပါ သိမ်းပိုက်နိုင်မယ်။', tone: 'good' },
  'kama:kama': { text: 'နှစ်ဖက်လုံးမှာ ရန်သူပေါ်မယ်။ အခက်အခဲ၊ အနှောင့်အယှက်တွေ ပေါ်မယ်။ ယာယီအတွက်က အပြင်ရန် ပေါ်တာဖြစ်ပြီး၊ နဂိုအတွက်က အတွင်းရန်ပေါ်တတ်တာ ဖြစ်တယ်။', tone: 'caution' },
  'kama:moksha': { text: 'ယာယီနိုင်မယ်။ သောမ အမြင်အယှဉ် ရှိရင် အနိုင်ဟာ အင်မတန် ကြီးမားမယ်။', tone: 'good' },

  'moksha:dharma': { text: 'ယာယီ နိုင်မယ်။ ယာယီမှာ သုခချမ်းသာ ရှိမယ်။', tone: 'good' },
  'moksha:artha': { text: 'ယာယီ ရှုံးမယ်။ အကြီးအကျယ် ပျက်စီးမယ်။', tone: 'caution' },
  'moksha:kama': { text: 'ယာယီ နိုင်မယ်။', tone: 'good' },
  'moksha:moksha': { text: 'နှစ်ဖက်လုံးမှာ ပုန်ကန်မှုပေါ်မယ်။', tone: 'caution' },
};

export const PATHI_NOTES = [
  {
    title: 'ပထမနည်း — ရာဟု၊ ကြာသပတေး နှင့် ကိတ်',
    body: 'ရာဟုရဲ့ ဆွဲဆောင်သိမ်းသွင်းမှုကို ကြံ့ကြံ့ခိုင် ကျော်လွှားနိုင်ရင် ရာဟုကပဲ ပြန်ပြီး ဆုချတတ်ပါသေးတယ်။ နာမည်ဂုဏ်သတင်း ထင်ရှားကျော်ကြားစေတယ်။ ချမ်းသာကြွယ်ဝစေပါတယ်။ ဒီရာဟုကို နိုင်တာက ကြာသပတေးပဲ ရှိပါတယ်။ ရာဟုစီးရာ နက္ခတ်အုပ်စုမှာပဲ ကြာသပတေးရှိနေရင် (အမြင် အယှဉ် ရှိသည်ဖြစ်စေ၊ မရှိသည်ဖြစ်စေ) ရာဟုဟာ သူ့စိတ်ထင်တိုင်း မသောင်းကျန်းရဲပါဘူး။ ကြာသပတေးနေ့တွေမှာ ရာဟုရှိရာ နက္ခတ်အုပ်စုက နက္ခတ်တွေ စန်းယှဉ်ပြီး ရက်ကောင်းရက်မြတ်ကျသင့်ချိန် အကျင့်သီလ စရဏများ၊ အလှူဒါနများ ပြုလုပ်ပြီး ရာဟုကို အနိုင်ယူနိုင်ပါတယ်။',
  },
  {
    title: 'ဒုတိယနည်း — နဂို (တနင်္ဂနွေ) နှင့် ယာယီ (တနင်္လာ) သတ်မှတ်ပုံ',
    body: 'နဂိုဆိုတာက မိမိနေရာမှာ မိမိ နေထိုင်သူပါ။ ယာယီဆိုတာက မိမိနေရာကနေ ခွာပြီး တခြားတစ်နေရာကို သွားသူ၊ သွားယူသူ၊ တောင်းဆိုသူပါ။ နဂိုဆိုတာက လာအယူခံရသူ၊ အတောင်းခံရသူပါ။ ခရီးသွားသူက ယာယီ၊ ဘုရားသွားရင် ကိုယ်က ယာယီ ဘုရားက နဂို။ ရည်းစားစကား သွားပြောသူ/မိန်းမသွားတောင်းသူက ယာယီ၊ အပြောခံရသူက နဂို။ တရားအစွဲခံရသူက နဂို၊ တရားစွဲသူက ယာယီ (တရားစွဲသူက နိုင်ငံတော်ဆိုရင် နိုင်ငံတော်က နဂို၊ တရားအစွဲခံရသူက ယာယီ)။',
  },
  {
    title: 'ကာရကဂြိုဟ်များ နှင့် ရာဟုကာလာနလစက်',
    body: 'ဓမ္မ = စနေ၊ အတ္ထ = ကြာသပတေး၊ ကာမ = သောကြာ၊ မောက္ခ = ကိတ်။ မူလ/ကောဇာ ဂြိုဟ်တွေနဲ့ ကာရကဂြိုဟ်တွေနဲ့ ညှိနှိုင်း ဟောပြောရပါမယ်။ ရာဟုကာလာနလစက်ကို စဉ်းစားချိန်မှာလည်း ဒီပထိရာဟုစက်ကို လက်မလွှတ်သင့်ပါဘူး။',
  },
];

// Sidereal longitude (0..360) -> 28-Nakshatra entry (including Abhijit: 276°40' to 280°53'20")
export function siderealToNak28(lon) {
  const norm = ((lon % 360) + 360) % 360;
  const abhijitStart = 276 + 40 / 60; // Uttarashadha 4th pada start
  const abhijitEnd = 280 + 53 / 60 + 20 / 3600; // 1/15 of Shravana
  if (norm >= abhijitStart && norm < abhijitEnd) {
    return NAKSHATRAS_28[21]; // 22. အဘိဇိ
  }
  const idx27 = Math.floor(norm / (360 / 27));
  // 0..20 -> NAKSHATRAS_28[0..20]; 21..26 -> NAKSHATRAS_28[22..27]
  return idx27 <= 20 ? NAKSHATRAS_28[idx27] : NAKSHATRAS_28[idx27 + 1];
}

export const nakshatra28FromLon = siderealToNak28;

export function computePathiRahu(snapshot) {
  const planets28 = snapshot.planets.map(p => {
    const nak28 = siderealToNak28(p.lon);
    return {
      ...p,
      nak28,
      group: PATHI_GROUPS[nak28.group],
    };
  });

  const byId = Object.fromEntries(planets28.map(p => [p.id, p]));
  const sun = byId.sun;
  const moon = byId.moon;
  const rahu = byId.rahu;
  const ketu = byId.ketu;
  const jupiter = byId.jupiter;

  const method2Key = `${sun.nak28.group}:${moon.nak28.group}`;
  const method2 = PATHI_METHOD2[method2Key];
  const jupiterChecksRahu = jupiter.nak28.group === rahu.nak28.group;

  return {
    planets28,
    sun,
    moon,
    rahu,
    ketu,
    jupiter,
    method2,
    jupiterChecksRahu,
  };
}

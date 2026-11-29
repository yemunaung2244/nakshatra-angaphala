// အင်္ဂါစီး နက္ခတ် (မူလအင်္ဂါ+မူလတနင်္လာ၊ မူလအင်္ဂါ+ကောဇာတနင်္လာ၊ ကောဇာအင်္ဂါ+ကောဇာတနင်္လာ)

import { NAKSHATRAS } from './data.js';

export const MARS_NAK_GROUPS = [
  {
    id: 'g1',
    min: 1,
    max: 1,
    label: 'အင်္ဂါစီးနက္ခတ် (၁ လုံး)',
    effect: 'ရေကို အကြောင်းပြုပြီး သေမယ်။',
    tone: 'caution',
  },
  {
    id: 'g2',
    min: 2,
    max: 6,
    label: 'နောက် (၅) လုံးအတွင်း (၂–၆)',
    effect: 'သိဒ္ဓိ ပြီးမြောက်မယ်။',
    tone: 'good',
  },
  {
    id: 'g3',
    min: 7,
    max: 10,
    label: 'နောက် (၄) လုံးအတွင်း (၇–၁၀)',
    effect: 'အနှောင့်အယှက် ကင်းခြင်း၊ အပြစ်ကင်းခြင်း၊ အစမှ အဆုံးတိုင် ချောမွေ့ခြင်းဆိုတဲ့ အကျိုးပေးကို ရပါတယ်။',
    tone: 'good',
  },
  {
    id: 'g4',
    min: 11,
    max: 13,
    label: 'နောက် (၃) လုံးအတွင်း (၁၁–၁၃)',
    effect: 'ရောဂါကြီး ဝင်မယ်/ ရှိမယ်။',
    tone: 'caution',
  },
  {
    id: 'g5',
    min: 14,
    max: 16,
    label: 'နောက် (၃) လုံးအတွင်း (၁၄–၁၆)',
    effect: 'လိုရာ အကျိုး မပြီးမြောက်ဘူး။',
    tone: 'caution',
  },
  {
    id: 'g6',
    min: 17,
    max: 20,
    label: 'နောက် (၄) လုံးအတွင်း (၁၇–၂၀)',
    effect: 'နာမည် ဂုဏ်သတင်းကောင်း အထူး ထင်ရှား ကျော်ကြားမယ်။',
    tone: 'good',
  },
  {
    id: 'g7',
    min: 21,
    max: 23,
    label: 'နောက် (၃) လုံးအတွင်း (၂၁–၂၃)',
    effect: 'အင်မတန် ချမ်းသာကြွယ်ဝမယ်။',
    tone: 'good',
  },
  {
    id: 'g8',
    min: 24,
    max: 27,
    label: 'နောက် (၄) လုံးအတွင်း (၂၄–၂၇)',
    effect: 'ရေဘေးသင့်မယ်။',
    tone: 'caution',
  },
];

export function computeMarsNakshatra(marsNakIndex, moonNakIndex) {
  const count = ((moonNakIndex - marsNakIndex) % 27 + 27) % 27 + 1;
  const activeGroup = MARS_NAK_GROUPS.find(g => count >= g.min && count <= g.max);
  const groups = MARS_NAK_GROUPS.map(g => {
    const stars = [];
    for (let c = g.min; c <= g.max; c++) {
      const idx = (marsNakIndex + c - 1) % 27;
      stars.push({
        index: idx,
        count: c,
        name: NAKSHATRAS[idx],
        isMoon: idx === moonNakIndex,
      });
    }
    return {
      ...g,
      stars,
      isActive: g.id === activeGroup.id,
    };
  });

  return {
    marsNakIndex,
    marsNakName: NAKSHATRAS[marsNakIndex],
    moonNakIndex,
    moonNakName: NAKSHATRAS[moonNakIndex],
    count,
    activeGroup,
    groups,
  };
}

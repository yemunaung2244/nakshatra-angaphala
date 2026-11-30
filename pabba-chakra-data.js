// စတုပဗ္ဗစက် နှင့် ပဉ္စပဗ္ဗစက် (ဖို/မ/နပုန်းဓာတ် နက္ခတ်မူ နှင့် ၂၈ လုံးစနစ်)

import { NAKSHATRAS_28 } from './pathi-rahu-data.js';

// 1-based numbers matching NAKSHATRAS_28 (1..28, 22 = အဘိဇိ)
export const MALE_STARS = [19, 20, 21, 23, 24, 25, 26, 27, 28, 1, 2, 3, 4, 5]; // ၁၄ လုံး
export const FEMALE_STARS = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15]; // ၁၀ လုံး
export const NEUTER_STARS = [16, 17, 18]; // ၃ လုံး (ဝိသာခါ၊ အနုရာဓ၊ ဇေဋ္ဌ)

export function getStarGender(nak28Num) {
  if (MALE_STARS.includes(nak28Num)) return { code: 'male', label: 'အဖိုဓာတ် နက္ခတ်' };
  if (FEMALE_STARS.includes(nak28Num)) return { code: 'female', label: 'အမဓာတ် နက္ခတ်' };
  if (NEUTER_STARS.includes(nak28Num)) return { code: 'neuter', label: 'နပုန်းဓာတ် နက္ခတ်' };
  // 22 = အဘိဇိ (between ဥတ္တရာသာဠ် & သရဝဏ်)
  return { code: 'male', label: 'အဘိဇိ (အဖိုဓာတ်အုပ်စု)' };
}

// စတုပဗ္ဗစက် (ကြတ္တိကာမှ စ — ၄ အုပ်စု × ၇ လုံး = ၂၈ လုံး)
export const CHATU_PABBA = [
  { groupNum: 1, name: 'ပထမအုပ်စု', stars: [3, 10, 11, 18, 19, 26, 27] },
  { groupNum: 2, name: 'ဒုတိယအုပ်စု', stars: [4, 9, 12, 17, 20, 25, 28] },
  { groupNum: 3, name: 'တတိယအုပ်စု', stars: [5, 8, 13, 16, 21, 24, 1] },
  { groupNum: 4, name: 'စတုတ္ထအုပ်စု', stars: [6, 7, 14, 15, 22, 23, 2] },
];

// ပဉ္စပဗ္ဗစက် (မိဂသီမှ စ — ၅ အုပ်စု = ၂၈ လုံး)
export const PANCHA_PABBA = [
  { groupNum: 1, name: 'ပထမအုပ်စု', stars: [5, 14, 15, 24, 25] },
  { groupNum: 2, name: 'ဒုတိယအုပ်စု', stars: [6, 13, 16, 23, 26, 4] },
  { groupNum: 3, name: 'တတိယအုပ်စု', stars: [7, 12, 17, 22, 27, 3] }, // 17 = အနုရာဓ (စက်အစဉ်အရ)
  { groupNum: 4, name: 'စတုတ္ထအုပ်စု', stars: [8, 11, 18, 21, 28, 2] },
  { groupNum: 5, name: 'ပဉ္စမအုပ်စု', stars: [9, 10, 19, 20, 1] },
];

export const PABBA_BENEFITS = [
  'ပေါင်းကူးပေးခြင်း။',
  'ဆက်သွယ်ပေးခြင်း။',
  'ပြည့်အောင် ဖြည့်ပေးခြင်း။',
  'အားကိုးခံထိုက်ခြင်း။',
  'စနစ်တကျ စုစည်းပေးခြင်း။',
  'စနစ်တကျ ပေါင်းစည်းပေးခြင်း။',
  'ကောင်းမြတ်ခြင်း။',
  'ကျက်သရေ မင်္ဂလာရှိခြင်း။',
  'ထင်ရှားခြင်း။',
  'ပျော်ရွှင်ခြင်း။',
  'အောင်ပွဲခံခြင်း။',
  'အရာရာကို ချောမွေ့ပြေပြစ်စေခြင်း။',
  'အဆစ်အပိုင်းများ စနစ်တကျ ခွဲခြားပေးခြင်း။',
  'မိမိ လိုလားသော အရာများ မိမိထံ ယူဆောင်လာခြင်း။',
  'လှုပ်ရှားမှု/လုပ်ကိုင်မှုများ ပြေလည်စေရန် ကူညီပေးခြင်း။',
  'ကိုးကွယ်ရာ ဘာသာတရားနှင့် သက်ဆိုင်သော ပွဲလမ်းသဘင်များ ဆင်ယင် ကျင်းပခြင်း။',
  'ကိုးကွယ်ရာ ဘာသာတရားနှင့် သက်ဆိုင်သော ပူဇော်ပွဲများ ကျင်းပခြင်း။',
];

export const PABBA_NOTES = [
  {
    title: 'စက်ရွေးချယ်ပုံ',
    body: 'အဖိုဓာတ်နက္ခတ်တွေနဲ့ စန်းယှဉ်မွေးသူ ယောကျ်ား၊ မိန်းမတိုင်းအတွက် ပဉ္စပဗ္ဗစက်ကို သုံးပါမယ်။ အမဓာတ်နက္ခတ်တွေနဲ့ စန်းယှဉ်မွေးသူ ယောကျ်ား၊ မိန်းမတိုင်းအတွက် စတုပဗ္ဗစက်ကို သုံးပါမယ်။ နပုန်းနက္ခတ်တွေမှာတော့ ယောကျ်ားတွေအတွက် ပဉ္စပဗ္ဗစက်ကို သုံးပြီး၊ မိန်းမတွေအတွက်က စတုပဗ္ဗစက်ကို သုံးပါမယ်။',
  },
  {
    title: 'အုပ်စုတူ / အုပ်စုမတူ အသုံးချပုံ',
    body: 'စတင်ပတ်သက်မိသူရဲ့ နက္ခတ်ကနေပဲ ပဗ္ဗစက် နှစ်ခုထဲက တစ်ခုကို ရွေးချယ်ရမှာ ဖြစ်ပါတယ်။ ပဗ္ဗစက်တွေမှာ မိမိနဲ့ အုပ်စုတူသော နက္ခတ်များကို ရေရှည်ပတ်သက်၊ ပေါင်းသင်း၊ ဆက်ဆံ၊ မှီဝဲ၊ ဆည်းကပ်မှု မပြုရပါဘူး။ ပြုခဲ့ရင် စတင်ပတ်သက်မိသူအဖို့ စိတ်ဝမ်းကွဲခြင်း၊ ရောဂါဖြစ်ခြင်း၊ သေခြင်းဆိုတာတွေ အဆင့်ဆင့် ဖြစ်လာပါလိမ့်မယ်။ ရေတို ပတ်သက်မှုတွေမှာ ဘာပြဿနာမှ မရှိတဲ့အတွက် ပဗ္ဗစက် ကြည့်စရာ မလိုပါဘူး။',
  },
  {
    title: 'ရေရှည်ဆောင်ထားခြင်းနှင့် အကျိုးပေး အနှေး/အမြန်',
    body: 'ကိုယ်နဲ့ အုပ်စုမတူသော နက္ခတ်ထဲက တစ်လုံးကို အစဉ်အကြယ် ရွေးပြီး ရေရှည်ဆောင်ထားရင် ပဗ္ဗအကျိုးကျေးဇူးများအပြင် ဘုန်းတန်ခိုး ဩဇာ အာဏာ အလွန်ကြီးမားခြင်းကို ဘေးထွက်အကျိုးကျေးဇူးအနေနဲ့ ထပ်ရပါတယ်။ မိမိရဲ့ နက္ခတ်အုပ်စုနဲ့ နီးလေ အကျိုးပေး မြန်လေ၊ ဝေးလေ အကျိုးပေး နှေးလေ ဖြစ်ပြီး ဆောင်မယ့်နက္ခတ် စင်ကြယ်ဖို့ကိုပဲ အဓိက ဦးစားပေးသင့်ပါတယ်။',
  },
];

export function nak28Name(num) {
  return NAKSHATRAS_28[num - 1]?.name || '';
}

export function computePabba(initiatorNakNum, personGender, targetNakNum = null) {
  const starGender = getStarGender(initiatorNakNum);
  let chakraType;
  if (starGender.code === 'male') chakraType = 'pancha';
  else if (starGender.code === 'female') chakraType = 'chatu';
  else chakraType = personGender === 'female' ? 'chatu' : 'pancha';

  const chakraName = chakraType === 'pancha' ? 'ပဉ္စပဗ္ဗစက် (၅ အုပ်စု)' : 'စတုပဗ္ဗစက် (၄ အုပ်စု)';
  const groups = chakraType === 'pancha' ? PANCHA_PABBA : CHATU_PABBA;

  const initGroup = groups.find(g => g.stars.includes(initiatorNakNum));
  const targetGroup = targetNakNum ? groups.find(g => g.stars.includes(targetNakNum)) : null;

  let comparison = null;
  if (initGroup && targetGroup) {
    const sameGroup = initGroup.groupNum === targetGroup.groupNum;
    const distance = Math.abs(targetGroup.groupNum - initGroup.groupNum);
    let speedNote = '';
    if (!sameGroup) {
      speedNote = distance === 1
        ? 'အုပ်စုချင်း နီးကပ်သဖြင့် အကျိုးပေး အလွန်မြန်ပါမည်။'
        : distance === 2
          ? 'အုပ်စုအကွာအဝေး အလယ်အလတ် ဖြစ်ပါသည်။'
          : 'အုပ်စုချင်း ဝေးကွာသဖြင့် အကျိုးပေး နှေးနိုင်သော်လည်း ရေရှည်အတွက် ကောင်းမွန်ပါသည်။';
    }
    comparison = {
      sameGroup,
      distance,
      tone: sameGroup ? 'caution' : 'good',
      verdict: sameGroup
        ? 'အုပ်စုတူ — ရေရှည်ပတ်သက်၊ ပေါင်းသင်း၊ ဆက်ဆံ၊ မှီဝဲ၊ ဆည်းကပ်မှု မပြုသင့်ပါ။'
        : 'အုပ်စုမတူ — ရေရှည်ပတ်သက် ဆက်ဆံရန် / ဆောင်ထားရန် ကောင်းမွန်ပါသည်။',
      detail: sameGroup
        ? 'ရေရှည်ပတ်သက်မိပါက စတင်ပတ်သက်သူအဖို့ စိတ်ဝမ်းကွဲခြင်း၊ ရောဂါဖြစ်ခြင်း၊ သေခြင်းတို့ အဆင့်ဆင့် ဖြစ်ပေါ်တတ်ပါသည်။ (ရေတိုပတ်သက်မှုတွင် ပြဿနာမရှိပါ။)'
        : `${speedNote} ရေရှည်ဆောင်ထားပါက ပဗ္ဗအကျိုးကျေးဇူးများအပြင် ဘုန်းတန်ခိုး ဩဇာ အာဏာ အလွန်ကြီးမားခြင်းကိုပါ ရရှိနိုင်ပါသည်။`,
    };
  }

  return {
    initiatorNakNum,
    initiatorNakName: nak28Name(initiatorNakNum),
    starGender,
    personGender,
    chakraType,
    chakraName,
    initGroup,
    targetNakNum,
    targetNakName: targetNakNum ? nak28Name(targetNakNum) : null,
    targetGroup,
    comparison,
    groups: groups.map(g => ({
      ...g,
      isInitGroup: g.groupNum === initGroup?.groupNum,
      isTargetGroup: targetGroup ? g.groupNum === targetGroup.groupNum : false,
      starObjs: g.stars.map(num => ({
        num,
        name: nak28Name(num),
        isInit: num === initiatorNakNum,
        isTarget: num === targetNakNum,
      })),
    })),
  };
}

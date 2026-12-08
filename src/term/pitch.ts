// `pitch` — a three-strike at-bat in the terminal. You pitch, a random hitter guesses.
export type PitchType = 'fastball' | 'curve' | 'slider' | 'change';
export type AtBat = { balls: number; strikes: number; over: boolean; log: string[] };
export type PitchResult = { zone: string; text: string; over: boolean; state: AtBat };

const ALIASES: Record<string, PitchType> = {
  f: 'fastball', fb: 'fastball', fastball: 'fastball', 直球: 'fastball', 快速球: 'fastball',
  c: 'curve', cb: 'curve', curve: 'curve', curveball: 'curve', 曲球: 'curve',
  s: 'slider', sl: 'slider', slider: 'slider', 滑球: 'slider',
  ch: 'change', change: 'change', changeup: 'change', 变速球: 'change',
};
const NAME = { en: { fastball: 'fastball', curve: 'curveball', slider: 'slider', change: 'changeup' }, zh: { fastball: '直球', curve: '曲球', slider: '滑球', change: '变速球' } };

export const newAtBat = (): AtBat => ({ balls: 0, strikes: 0, over: false, log: [] });

// 1-9 is the strike zone (1 = up-in, 9 = down-away); 0 = off the plate.
export function drawZone(loc: number | null, mark = 'o'): string {
  const cell = (i: number) => (loc === i ? ` ${mark} ` : '   ');
  const outside = loc === 0 ? mark : ' ';
  return [
    `      ${outside}`,
    '   ┌───┬───┬───┐',
    `   │${cell(1)}│${cell(2)}│${cell(3)}│`,
    '   ├───┼───┼───┤',
    `   │${cell(4)}│${cell(5)}│${cell(6)}│`,
    '   ├───┼───┼───┤',
    `   │${cell(7)}│${cell(8)}│${cell(9)}│`,
    '   └───┴───┴───┘',
    '        ⌂',
  ].join('\n');
}

export function parsePitch(input: string): { type: PitchType; loc: number } | null {
  const [a, b] = input.trim().toLowerCase().split(/\s+/);
  const type = ALIASES[a];
  if (!type) return null;
  let loc = b === undefined ? 1 + Math.floor(Math.random() * 9) : b === 'out' || b === '0' || b === '外' ? 0 : Number(b);
  if (!Number.isInteger(loc) || loc < 0 || loc > 9) loc = 5;
  return { type, loc };
}

export function throwPitch(state: AtBat, type: PitchType, loc: number, lang: 'en' | 'zh', rnd = Math.random): PitchResult {
  const zh = lang === 'zh';
  const s = { ...state };
  // control: a curve/slider can miss its spot; corners are harder to hit
  const wild = rnd() < (type === 'fastball' ? 0.08 : 0.16);
  const actual = wild ? 0 : loc;
  const inZone = actual >= 1;
  const corner = [1, 3, 7, 9].includes(actual);
  const low = [7, 8, 9].includes(actual);
  const guess = (['fastball', 'curve', 'slider', 'change'] as PitchType[])[Math.floor(rnd() * 4)];
  const swing = inZone ? rnd() < 0.72 : rnd() < (type === 'fastball' ? 0.18 : 0.34);
  let contact = inZone ? 0.62 : 0.22;
  if (guess === type) contact += 0.22;
  if (corner) contact -= 0.18;
  if (low && (type === 'curve' || type === 'slider' || type === 'change')) contact -= 0.14;
  const name = NAME[lang][type];
  let text: string;

  if (!swing) {
    if (inZone) { s.strikes++; text = zh ? `${name}，看着进好球带。好球！` : `${name}, caught looking. Strike!`; }
    else { s.balls++; text = zh ? `${name}${wild ? '失控了' : '偏出去了'}，坏球。` : `${name}${wild ? ' gets away from you' : ' misses'}. Ball.`; }
  } else if (rnd() > contact) {
    s.strikes++;
    text = zh ? `${name}，挥空！` : `${name}, swing and a miss!`;
  } else {
    const r = rnd();
    if (r < 0.42) {
      if (s.strikes < 2) s.strikes++;
      text = zh ? `${name}，打成界外。` : `${name}, fouled back.`;
    } else if (r < 0.76) {
      s.over = true;
      text = zh ? `${name}，软弱的滚地球，一垒封杀出局。漂亮！` : `${name}, weak grounder to short. Out! Nice pitching.`;
    } else {
      s.over = true;
      const xbh = guess === type && rnd() < 0.4;
      text = zh ? (xbh ? `${name}被等到了，二垒安打。下一棒再来！` : `${name}，一垒安打。下一棒再来！`) : xbh ? `${name} was sitting there. Double into the gap.` : `${name}, lined into center for a single.`;
    }
  }
  if (!s.over && s.strikes >= 3) { s.over = true; text += zh ? ' 三振出局！🔥' : ' Strike three — K! 🔥'; }
  if (!s.over && s.balls >= 4) { s.over = true; text += zh ? ' 四坏球保送。' : ' Ball four, take your base.'; }
  const count = zh ? `${s.balls} 坏 ${s.strikes} 好` : `${s.balls}-${s.strikes}`;
  if (!s.over) text += zh ? `  （${count}）` : `  (count ${count})`;
  return { zone: drawZone(actual, inZone ? 'o' : 'x'), text, over: s.over, state: s };
}

export const pitchHelp = (lang: 'en' | 'zh') =>
  lang === 'zh'
    ? '你是投手。输入 球种 + 位置：f 直球 · c 曲球 · s 滑球 · ch 变速球；位置 1–9（好球带九宫格），out = 故意投坏。例：s 9。输入 q 退出。'
    : "You're on the mound. Type a pitch + spot: f fastball · c curve · s slider · ch changeup; spot 1–9 (zone grid) or out. e.g. s 9. q to walk off.";

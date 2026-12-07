import { formatPersonaNotation, getPersona } from './personas';
import {
  MIN_ISLAND_SATISFACTION,
  SATISFACTION_ATTRS,
  normalizeIslandSatisfaction,
} from './satisfactionAttributes';

const rush = getPersona('link');
const rest = getPersona('place');
const guard = getPersona('inclusive');
const quiet = getPersona('livability');

export const TUTORIAL_SCENARIO = [
  {
    speaker: '副市長',
    role: 'システム',
    color: '#90caf9',
    introAttributes: true,
    text: `市長、着任おめでとうございます。この街には、${formatPersonaNotation('link')}・${formatPersonaNotation('place')}・${formatPersonaNotation('inclusive')}・${formatPersonaNotation('livability')}——4人の願いが交差しています。`,
  },
  {
    speaker: '副市長',
    role: 'システム',
    color: '#90caf9',
    text: '着任早々ですが、今この街のあちこちで、道の使い方や設備をめぐって市民の意見がぶつかっています！',
  },
  {
    speaker: rush.name,
    role: rush.role,
    attributeKey: 'link',
    text: '俺たちは毎日急いでるんだ！自転車でも徒歩でも、邪魔なものなくスムーズに通り抜けられる道にしてくれよ！',
  },
  {
    speaker: quiet.name,
    role: quiet.role,
    attributeKey: 'livability',
    text: 'とんでもない！通り抜け優先にしたら、自転車がスピードを出して家の前をビュンビュン通って危ないし騒々しいじゃろうが！',
  },
  {
    speaker: rest.name,
    role: rest.role,
    attributeKey: 'place',
    text: 'それに、街にはベンチを置いてみんなで休んだりおしゃべりしたりできる場所も欲しいですよ。夜も安心なように明るい照明もつけて！',
  },
  {
    speaker: quiet.name,
    role: quiet.role,
    attributeKey: 'livability',
    text: 'それも困る！夜遅くまで人が集まって騒がれたり、街灯が眩しすぎたりしたら落ち着いて眠れんよ！',
  },
  {
    speaker: guard.name,
    role: guard.role,
    attributeKey: 'inclusive',
    text: 'あの…私はただ、放置自転車や危険な場所のない、誰もが安心して通れる道にしてほしいだけなんですが…',
  },
  {
    speaker: '副市長',
    role: 'システム',
    color: '#90caf9',
    text: '…ご覧の通りです。あちらを立てればこちらが立たず。しかも、我々の『予算』は限られています。',
  },
  {
    speaker: '副市長',
    role: 'システム',
    color: '#90caf9',
    text: '市長、あなたの仕事は街に届いた4つの声を聞き、予算内で『誰の願いを叶え、誰に我慢してもらうか』を決断することです。さあ、マップ上の声に耳を傾けてください！',
  },
];

export const PLAN_FEEDBACK_NARRATIVE = {
  hard_fix: {
    positive: { speaker: guard.name, text: '通れる！もう転ぶ心配もない。最高の市長だ！' },
    negative: { speaker: '副市長', text: '…しかし市長、莫大な工事費がかかり、市の財政が大きく圧迫されました…。' }
  },
  detour_path: {
    positive: { speaker: rush.name, text: 'スイスイ通れるぜ！最高に効率が良い道だ！' },
    negative: { speaker: `${guard.name}・${quiet.name}`, text: '自転車が猛スピードで抜け道を通っていく…。\n家の横を人がひっきりなしに通るようになって落ち着かないんじゃが…' }
  },
  sign_info: {
    positive: { speaker: '副市長', text: '予算をほぼ使わずに、行政としての案内（アリバイ作り）を完了しました。' },
    negative: { speaker: `${rush.name}・${guard.name}`, text: '道のど真ん中に看板を立てるな！邪魔で仕方ない！\n足元注意と言われても、この段差は自力では越えられないんです…。' }
  },
  lighting: {
    positive: { speaker: guard.name, text: '夜道が明るくなって、安心して帰れるようになりました！' },
    negative: { speaker: quiet.name, text: '防犯灯が眩しすぎる！夜中も昼みたいで一睡もできないぞ！' }
  },
  maintenance: {
    positive: { speaker: '副市長', text: '植え込みもベンチも撤去し、管理のしやすい空間に整えました。' },
    negative: { speaker: rest.name, text: '座る場所も日陰もなくなった。どこで休めばいいの…。' }
  },
  care_point: {
    positive: { speaker: `${rest.name}・${guard.name}`, text: 'みんなが集まれる最高の居場所ができた！助け合いの輪が広がっている！' },
    negative: { speaker: quiet.name, text: '見知らぬ車が出入りし、若者が夜までたむろしている…。静かな生活を返してくれ！' }
  },
  mobility_support: {
    positive: { speaker: guard.name, text: '自力で外出できなかった私たちが、涙を流して喜んでいます！' },
    negative: { speaker: `${quiet.name}・副市長`, text: 'ひっきりなしに家の前をバスが通る。排気ガスとエンジン音がうるさいんじゃ！\n素晴らしい施策ですが、維持費が市の財政を猛烈に圧迫し続けています…。' }
  },
  ignore: {
    positive: { speaker: '副市長', text: '市長は予算を節約するため、見て見ぬふりをした…。' },
    negative: { speaker: '住民', text: '私たちの切実な声は、市長には届かないのか！もうこの街には住めない！' }
  },
  transit_link: {
    positive: { speaker: rush.name, text: '海列車が開通したぞ！これで島へのアクセスが劇的に良くなる！' },
    negative: { speaker: '副市長', text: '便利ですが、莫大な建設コストが市の財政を直撃しています…。' }
  }
};

const WALK_REVIEW_TEXT = '自分の街の結果を、歩きながら振り返りますか？';

function workshopResultLines(resultTitle, color, text) {
  return [
    {
      speaker: '副市長',
      role: 'システム',
      color,
      resultTitle,
      text,
    },
    {
      speaker: '副市長',
      role: 'システム',
      color,
      resultTitle,
      walkReview: true,
      text: WALK_REVIEW_TEXT,
    },
  ];
}

/** 四つの声を受け終えたあとの結び。結果を示してから、街を歩いて振り返れる。 */
export const WORKSHOP_ENDING_SCENARIO = workshopResultLines(
  'クリア',
  '#a5d6a7',
  '四つの声に、すべて手を打ちました。一つの直しで楽になる人もいれば、別の誰かに我慢が残ることもあります。それが、この街の決断です。',
);

export function listIslandClearFailures(satisfaction) {
  const sat = normalizeIslandSatisfaction(satisfaction);
  return SATISFACTION_ATTRS
    .filter((attr) => sat[attr.key] < MIN_ISLAND_SATISFACTION)
    .map((attr) => ({ key: attr.key, label: attr.shortLabel, value: sat[attr.key] }));
}

/** 四つとも手を打ったあとに、どれかが20未満、または残予算が0未満なら失敗の結び。20ちょうどと残予算0はクリア。 */
export function buildWorkshopGameOverScenario(satisfaction, remainingBudget = null) {
  const failed = listIslandClearFailures(satisfaction);
  const budgetFailed = Number.isFinite(remainingBudget) && remainingBudget < 0;
  const details = [
    ...failed.map((attr) => `${attr.label}が${attr.value}`),
    ...(budgetFailed ? [`残予算が${remainingBudget}`] : []),
  ];
  const reason = budgetFailed
    ? 'どれか一つでも20を切る、または残予算が0を下回ると、この街は成り立ちません。'
    : 'どれか一つでも20を切ると、この街は成り立ちません。';
  const detailText = details.length > 0 ? `しかし、${details.join('、')}です。` : '';
  return workshopResultLines(
    'ゲームオーバー',
    '#ef9a9a',
    `四つの声には、すべて手を打ちました。${detailText}${reason}`,
  );
}

export function appendWorkshopEnding(feedback, bugs = [], satisfaction = null, remainingBudget = null) {
  const list = Array.isArray(bugs) ? bugs : [];
  if (list.length === 0 || list.some((bug) => !bug?.solved)) return feedback;
  const budgetFailed = Number.isFinite(remainingBudget) && remainingBudget < 0;
  const ending = (satisfaction != null && listIslandClearFailures(satisfaction).length > 0) || budgetFailed
    ? buildWorkshopGameOverScenario(satisfaction, remainingBudget)
    : WORKSHOP_ENDING_SCENARIO;
  if (Array.isArray(feedback)) return [...feedback, ...ending];
  return ending;
}

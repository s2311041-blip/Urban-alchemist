import { getPersona } from './personas';

const move = getPersona('link').name;
const stay = getPersona('place').name;
const safe = getPersona('inclusive').name;
const quiet = getPersona('livability').name;

const voice = (speaker, text) => ({ speaker, text });

const IGNORE_HAPPY = voice('副市長', '市長は予算を温存するため、今回は手を打たない判断を下しました…。');
const IGNORE_UNHAPPY = voice('住民', '私たちの切実な声は届かないのか！危険で不便なまま放置されるなんて納得いかない！');
const IGNORE_SYSTEM = '今回は手を打たず、現状維持としました。';

/**
 * ワークショップ4件。数値と台詞はこの課題だけの表で、8類型の共通表とは分ける。
 * planId は、今のゲームで置けるブロックの種類（資料の「枠」）に対応する。
 */
export const WORKSHOP_CHALLENGES = [
  {
    id: 'ws-shiomi-bikes',
    personaKey: 'inclusive',
    needType: 'S',
    placeArchetype: 'plaza',
    placeText: '病院の出入口',
    severity: 'low',
    photo: '/workshop/shiomi-bikes.jpg',
    photoPins: [{ id: 'spot', nx: 0.42, ny: 0.58 }],
    comment: '病院の駐車場から車が出てくる出口のすぐ横に背の高い生垣があり、歩道を通る歩行者や自転車から出庫する車が見えにくい。目の前に点字ブロックもあって視覚障害のある方も通るので、車と歩行者が安全に確認し合えるようにしてほしい。',
    plans: [
      {
        id: 'maintenance',
        label: '出入口に減速用ハンプ（段差）と注意灯を整備し、出庫車を確実に減速させる',
        description: '出庫車が段差で確実にスピードを落とし夕方以降も見やすくなる一方、段差を越える振動音や出庫待ちの音が病院のすぐ横に響く。',
        budget: 35,
        link: -5,
        place: 0,
        inclusive: 20,
        livability: -15,
        maxBlocks: 20,
        clearText: 'この場所の近く（約6m）に「ハーフ」2つと「街灯」1つを置く',
        build: [
          { shape: 'half', count: 2, name: 'ハーフ' },
          { shape: 'light_pole', count: 1, name: '街灯' },
        ],
        positive: voice(safe, '出庫する車が段差で減速して、夕方以降も街灯で車が見えるようになった。点字ブロックの上も安心して通れるよ！'),
        negative: voice(quiet, '段差を越える振動や、出庫を待つ車の音が病院のすぐ横に響く。静かに過ごせなくなった…。'),
      },
      {
        id: 'detour_path',
        label: '生垣の脇に低木の緩衝帯と誘導舗装を設け、歩行者を死角から離す',
        description: '生垣ギリギリを歩かずに済み見通しと緑の心地よさが増す一方、歩道の有効幅が狭くなり自転車や人とすれ違いにくくなる。',
        budget: 20,
        link: -15,
        place: 5,
        inclusive: 15,
        livability: 0,
        maxBlocks: 15,
        clearText: 'この場所の近く（約6m）に「低木」2つ以上と「歩道」2つ以上を置く',
        build: [
          { shape: 'shrub', count: 2, name: '低木' },
          { shape: 'path', count: 2, name: '歩道' },
        ],
        positive: voice(safe, '生垣のすぐ横を通らなくなって、低木のあいだからでも出庫する車が見えるようになった。ヒヤリとする瞬間が減ったよ。'),
        negative: voice(move, '低木と舗装の分だけ歩道が狭くなって、自転車や人とすれ違いにくくなった。'),
      },
      {
        id: 'sign_info',
        label: '出入口の境界に注意喚起の路面ライン（色塗り）だけを引く',
        description: '歩道の広さや静けさはそのまま保てる一方、物理的な対策がないため急ぐ車は減速せず見通しの悪さが残る。',
        budget: 5,
        link: 0,
        place: 0,
        inclusive: -10,
        livability: 0,
        maxBlocks: 8,
        clearText: 'この場所の近く（約6m）に「歩道」を1つ置く',
        build: [
          { shape: 'path', count: 1, name: '歩道' },
        ],
        positive: voice('副市長', '最小限の予算で、出入口の境界に注意の色を塗りました。'),
        negative: voice(safe, '線が引かれただけだと、急いで出てくる車は止まらない。見通しの悪さもそのままで、まだ怖い。'),
      },
      {
        id: 'ignore',
        label: '何もしない（現状維持）',
        description: '生垣の死角から車が出てくる状態が続き、点字ブロックや歩道を通る人が危険にさらされ続ける。',
        budget: 0,
        link: -10,
        place: 0,
        inclusive: -25,
        livability: 0,
        systemText: IGNORE_SYSTEM,
        positive: IGNORE_HAPPY,
        negative: IGNORE_UNHAPPY,
      },
    ],
  },
  {
    id: 'ws-underpass-rest',
    personaKey: 'place',
    needType: 'R',
    placeArchetype: 'waterfront',
    placeText: '水辺の散歩道',
    severity: 'low',
    photo: '/workshop/underpass-rest.jpg',
    photoPins: [{ id: 'spot', nx: 0.31, ny: 0.62 }],
    comment: '水辺の景色を見ながらベンチでゆっくり休める素敵な場所なのに、すぐ背中側がガードレールのない車道になっています。ベンチから立ち上がった子どもが車道に飛び出しそうですし、人とすれ違うときに車道側へよけるとすぐ後ろを車が走っていて怖いです。',
    plans: [
      {
        id: 'care_point',
        label: '車道沿いにガードレール（低い柵）を設け、ベンチと照明を増やして憩いの場にする',
        description: '飛び出しの不安が消え昼夜問わず家族連れがくつろげるようになる一方、人が集まりやすく夕方以降の話し声が周囲に響く。',
        budget: 35,
        link: -5,
        place: 25,
        inclusive: 15,
        livability: -15,
        maxBlocks: 20,
        clearText: '周辺エリア内（約11m）に「丸柱（横向き）」2つと「ベンチ」1つと「街灯」1つを置く',
        build: [
          { shape: 'pole', count: 2, name: '丸柱（横向き）', poleAxis: 'horizontal' },
          { shape: 'bench', count: 1, name: 'ベンチ' },
          { shape: 'light_pole', count: 1, name: '街灯' },
        ],
        positive: voice(stay, '車道との間に低い柵ができて、ベンチと明かりも増えた。夜でも水辺を見ながら安心して座れるようになったわ。'),
        negative: voice(quiet, '人が集まって、夕方以降の話し声が水辺の周りに響くようになった。静かに過ごせない…。'),
      },
      {
        id: 'maintenance',
        label: '車道沿いに生垣（垣根）と低木の植栽帯を並べて、緑で安全に仕切る',
        description: '景観や静けさを保ちつつ車道との間に安心できる壁ができる一方、植栽帯が歩道側へ張り出しすれ違いにくくなる。',
        budget: 20,
        link: -15,
        place: 15,
        inclusive: 10,
        livability: 0,
        maxBlocks: 15,
        clearText: '周辺エリア内（約11m）に「垣根」2つ以上と「低木」2つ以上を置く',
        build: [
          { shape: 'hedge', count: 2, name: '垣根' },
          { shape: 'shrub', count: 2, name: '低木' },
        ],
        positive: voice(stay, '垣根と低木で車道と仕切られて、景色を見ながら安心して座れるようになったわ。'),
        negative: voice(move, '植栽帯が歩道側に張り出して、散歩で通り抜けるときに人とすれ違いにくくなった。'),
      },
      {
        id: 'sign_info',
        label: '水辺側に車道への飛び出しや通行を注意喚起する案内看板を設置する',
        description: '水辺の開放感や静けさはそのまま保てる一方、物理的な仕切りがないため車道と近接する怖さは解消されない。',
        budget: 5,
        link: 0,
        place: -10,
        inclusive: -10,
        livability: 0,
        maxBlocks: 8,
        clearText: '周辺エリア内（約11m）に「案内看板」を1つ置く',
        build: [
          { shape: 'sign_post', count: 1, name: '案内看板' },
        ],
        positive: voice('副市長', '最小限の予算で、飛び出し注意の案内看板を立てました。'),
        negative: voice(stay, '看板だけだと車道はすぐ背中のまま。子どもが立ち上がったときの怖さは残っているよ。'),
      },
      {
        id: 'ignore',
        label: '何もしない（現状維持）',
        description: 'ガードレールのない車道とベンチが隣接したままとなり、子ども連れや歩行者が落ち着いて過ごせない状態が続く。',
        budget: 0,
        link: -5,
        place: -30,
        inclusive: -15,
        livability: 0,
        systemText: IGNORE_SYSTEM,
        positive: IGNORE_HAPPY,
        negative: IGNORE_UNHAPPY,
      },
    ],
  },
  {
    id: 'ws-lane-bikes',
    personaKey: 'livability',
    needType: 'S',
    placeArchetype: 'lane',
    placeText: '路地・住宅街',
    severity: 'mid',
    photo: '/workshop/lane-night.jpg',
    photoPins: [{ id: 'spot', nx: 0.55, ny: 0.62 }],
    comment: '歩道もない見通しのよくない狭い住宅街の道なのに、住居の玄関のすぐ横を、近道をする自転車がスピードを出して通り抜けていく。ベルや車などの走行音も響くし、玄関から出た瞬間にぶつかりそうで毎日ヒヤヒヤする。もう少し生活道路として落ち着いて安心できる環境にしてほしい。',
    plans: [
      {
        id: 'lighting',
        label: '道路の色塗りと減速用の緩やかな凸凹（段差）を整備する',
        description: '自転車がスピードを落として玄関先の危険や騒音が減る一方、通り抜ける時間がかかり近道として使いにくくなる。',
        budget: 35,
        link: -10,
        place: -5,
        inclusive: 10,
        livability: 20,
        maxBlocks: 20,
        clearText: 'この場所の近く（約6m）に「ハーフ」を2つ置く',
        build: [
          { shape: 'half', count: 2, name: 'ハーフ' },
        ],
        positive: voice(quiet, '色分けと緩やかな段差のおかげで自転車がスピードを落としてくれるようになった。玄関から出るときのヒヤヒヤが減ったよ！'),
        negative: voice(move, '近道として使っていたけど、段差があってスピードを出せないから前より通過に時間がかかるな…。'),
      },
      {
        id: 'detour_path',
        label: '歩行者用の路側帯と、自転車の押し歩きを促す案内看板を導入する',
        description: '猛スピードで通り抜ける音は減る一方、近道にしていた人は押し歩きで大きく時間を取られる。',
        budget: 15,
        link: -20,
        place: 0,
        inclusive: 5,
        livability: 15,
        maxBlocks: 15,
        clearText: 'この場所の近く（約6m）に「歩道」2つ以上と「案内看板」1つ置く',
        build: [
          { shape: 'path', count: 2, name: '歩道' },
          { shape: 'sign_post', count: 1, name: '案内看板' },
        ],
        positive: voice(quiet, '自転車が降りて押して歩いてくれるようになったおかげで、猛スピードで走り抜ける音や飛び出しの恐怖がなくなってほっとしたよ。'),
        negative: voice(move, '毎朝ここを近道にして通勤していたのに、わざわざ自転車を降りて押し歩きさせられるのは正直かなり時間がかかるよ…。'),
      },
      {
        id: 'sign_info',
        label: '電柱に減速や飛び出し注意を呼びかける案内看板を設置する',
        description: '通り抜けのしやすさは保てる一方、急いでいる自転車は止まらず静けさや安全への不安が残る。',
        budget: 5,
        link: 0,
        place: 0,
        inclusive: -10,
        livability: -10,
        maxBlocks: 8,
        clearText: 'この場所の近く（約6m）に「案内看板」を1つ置く',
        build: [
          { shape: 'sign_post', count: 1, name: '案内看板' },
        ],
        positive: voice('副市長', '予算をほとんど使わずに、電柱への注意喚起表示による啓発対応を行いました。'),
        negative: voice(quiet, '電柱に看板を貼ったくらいじゃ急いでいる自転車は止まらないよ。結局スピードを出して通り抜けていくし、毎日ヒヤヒヤしたままだ…。'),
      },
      {
        id: 'ignore',
        label: '何もしない（現状維持）',
        description: 'スピードを出す自転車が玄関のすぐ横を通り続け、騒音と衝突の危険が放置される。',
        budget: 0,
        link: -5,
        place: 0,
        inclusive: -10,
        livability: -25,
        systemText: IGNORE_SYSTEM,
        positive: IGNORE_HAPPY,
        negative: IGNORE_UNHAPPY,
      },
    ],
  },
  {
    id: 'ws-slope-blind',
    personaKey: 'link',
    needType: 'L',
    placeArchetype: 'road',
    placeText: '幹線道路の歩道',
    severity: 'high',
    photo: '/workshop/slope-blind.jpg',
    photoPins: [{ id: 'spot', nx: 0.50, ny: 0.66 }],
    comment: '点字ブロックのすぐ横に太い電柱が立っていて、歩道の幅がかなり狭くなっています。すぐ隣を車もたくさん走っているので、ベビーカーを押していたり人とすれ違ったりするときに立ち止まらなければならず、通りにくいです。',
    plans: [
      {
        id: 'lighting',
        label: '電柱横の草地帯を舗装して歩道幅を広げ、自転車もそのまま通れる広い動線にする',
        description: '道幅が広がり急ぐ人や自転車も立ち止まらずスムーズに通り抜けられるようになる一方、直線で自転車の速度が上がり点字ブロック付近の歩行者には接触の不安が残る。',
        budget: 35,
        link: 25,
        place: 0,
        inclusive: -10,
        livability: -5,
        maxBlocks: 20,
        clearText: '通り道の近く（約8m）に「歩道」4つ以上を置く',
        build: [
          { shape: 'path', count: 4, name: '歩道' },
        ],
        positive: voice(move, '電柱の横まで道が広がって、自転車でも立ち止まらずに通り抜けられるようになった！'),
        negative: voice(safe, '道がまっすぐ広くなった分、自転車のスピードが上がって、点字ブロックの近くを通るときにぶつかりそうで怖い。'),
      },
      {
        id: 'detour_path',
        label: '狭い区間の手前に減速用の車止め柵と、自転車の押し歩きを促す案内看板を設け、歩行者最優先にする',
        description: '物理的な車止め柵で自転車が確実に減速・降車するため歩行者や視覚障害者が安心して通れる一方、自転車利用者は毎回降りて押し歩く手間が増え移動時間がかかる。',
        budget: 15,
        link: -15,
        place: 0,
        inclusive: 15,
        livability: 5,
        maxBlocks: 15,
        clearText: '通り道の近く（約8m）に「丸柱」2つと「案内看板」1つを置く',
        build: [
          { shape: 'pole', count: 2, name: '丸柱' },
          { shape: 'sign_post', count: 1, name: '案内看板' },
        ],
        positive: voice(safe, '車止めの柵で自転車が減速して降りてくれるので、電柱の横も点字ブロックの上も安心して通れるよ。'),
        negative: voice(move, 'この区間を通るたびに自転車を降りて押すので、通勤のたびに時間がかかるよ。'),
      },
      {
        id: 'sign_info',
        label: '電柱に道の狭さや、すれ違いの注意を呼びかける案内看板だけを取り付ける',
        description: '費用を抑えて空間を変えずに済む一方、物理的な狭さも自転車のスピードも変わらないためすれ違いの不便さと不安が残る。',
        budget: 5,
        link: -10,
        place: 0,
        inclusive: -5,
        livability: 0,
        maxBlocks: 8,
        clearText: '通り道の近く（約8m）に「案内看板」を1つ置く',
        build: [
          { shape: 'sign_post', count: 1, name: '案内看板' },
        ],
        positive: voice('副市長', '最小限の予算で、電柱に幅が狭いことの注意看板を付けました。'),
        negative: voice(move, '看板だけだと狭い歩道も自転車のスピードもそのまま。人とすれ違うときは結局立ち止まるよ。'),
      },
      {
        id: 'ignore',
        label: '何もしない（現状維持）',
        description: '点字ブロック横の電柱と狭い歩道がそのまま残り、ベビーカーや歩行者がすれ違えず立ち止まる不便な状態が続く。',
        budget: 0,
        link: -25,
        place: 0,
        inclusive: -15,
        livability: 0,
        systemText: IGNORE_SYSTEM,
        positive: IGNORE_HAPPY,
        negative: IGNORE_UNHAPPY,
      },
    ],
  },
];

const byId = Object.fromEntries(WORKSHOP_CHALLENGES.map((challenge) => [challenge.id, challenge]));

export function getWorkshopChallenge(sourceAnnotationId) {
  if (typeof sourceAnnotationId !== 'string') return null;
  return byId[sourceAnnotationId] ?? null;
}

export function getWorkshopPlan(sourceAnnotationId, planId) {
  return getWorkshopChallenge(sourceAnnotationId)?.plans.find((plan) => plan.id === planId) ?? null;
}

export function getWorkshopBuildPlanIds(sourceAnnotationId) {
  const challenge = getWorkshopChallenge(sourceAnnotationId);
  if (!challenge) return null;
  return challenge.plans.filter((plan) => plan.id !== 'ignore').map((plan) => plan.id);
}

export function workshopPlanMatrixEntry(sourceAnnotationId, planId) {
  const plan = getWorkshopPlan(sourceAnnotationId, planId);
  if (!plan) return null;
  return {
    budget: -Math.abs(plan.budget ?? 0),
    link: plan.link ?? 0,
    place: plan.place ?? 0,
    inclusive: plan.inclusive ?? 0,
    livability: plan.livability ?? 0,
  };
}

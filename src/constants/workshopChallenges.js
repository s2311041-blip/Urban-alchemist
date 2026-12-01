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
    placeText: '駅前・広場',
    severity: 'low',
    photo: '/workshop/shiomi-bikes.jpg',
    photoPins: [{ id: 'spot', nx: 0.42, ny: 0.58 }],
    comment: '駅前の点字ブロックのすぐ真横に、原付バイクや自転車が停められていてすごく危ない。そもそも駐輪禁止の黄色い注意コーンが置いてあるのに無視して停められているし、道が狭くなってしまっているので、視覚障害のある人やベビーカー・車椅子が安心して駅を利用できるようにしてほしい。',
    plans: [
      {
        id: 'maintenance',
        label: '広場の一角に駐輪スペース・ラックを新設する',
        description: '点字ブロック上の放置自転車はなくなる一方、仕切りやラックが増えて広場を自由に行き来しにくくなる。',
        budget: 30,
        link: 15,
        place: -15,
        inclusive: 20,
        livability: 0,
        maxBlocks: 20,
        clearText: 'この場所の近く（約6m）に「丸柱」2つ（横向き）と「歩道」2つ以上置く',
        build: [
          { shape: 'pole', poleAxis: 'horizontal', count: 2, name: '丸柱（横向き）' },
          { shape: 'path', count: 2, name: '歩道' },
        ],
        positive: voice(safe, '点字ブロックの横からバイクや自転車がなくなって、車椅子でもベビーカーでも安心して駅を使えるようになりました！'),
        negative: voice(stay, 'せっかくの広い駅前広場の一角が駐輪ラックで埋まってしまって、ちょっと立ち止まって一息つく開放感がなくなっちゃったな…。'),
      },
      {
        id: 'detour_path',
        label: '点字ブロックの周囲を低い柵で囲い、定期撤去・監視を強化する',
        description: '点字ブロック付近には停められなくなる一方、行き場を失った自転車が周辺の住宅街や路地へ流れ込む。',
        budget: 15,
        link: 5,
        place: 0,
        inclusive: 10,
        livability: -15,
        maxBlocks: 15,
        clearText: 'この場所の近く（約6m）に「丸柱」2つと「案内看板」1つ置く',
        build: [
          { shape: 'pole', count: 2, name: '丸柱' },
          { shape: 'sign_post', count: 1, name: '案内看板' },
        ],
        positive: voice(safe, '歩行者エリアがはっきり区切られて放置自転車も撤去されたおかげで、点字ブロックの上を安全に歩けるようになったよ。'),
        negative: voice(quiet, '駅前に停められなくなった自転車や原付が、今度はうちの近くの狭い路地や家の前に溢れてきて迷惑しているんだが…。'),
      },
      {
        id: 'sign_info',
        label: '注意喚起のコーンや「駐輪禁止」の案内看板を増やす',
        description: '広場の開放感はそのまま保てる一方、すでにコーンが無視されているため放置自転車は完全にはなくならない。',
        budget: 5,
        link: -5,
        place: 0,
        inclusive: -10,
        livability: -5,
        maxBlocks: 8,
        clearText: 'この場所の近く（約6m）に「案内看板」を1つ置く',
        build: [
          { shape: 'sign_post', count: 1, name: '案内看板' },
        ],
        positive: voice('副市長', '予算をほとんど使わずに、行政としての注意喚起と周知対応を完了しました。'),
        negative: voice(safe, '前のコーンだって無視されていたのに、看板だけ増やしてもやっぱり点字ブロックの横に停められたままで危ないままです…。'),
      },
      {
        id: 'ignore',
        label: '何もしない（現状維持）',
        description: '点字ブロックにまたがる放置自転車がそのまま残り、視覚障害者やベビーカーが危険な状態が続く。',
        budget: 0,
        link: -15,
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
    placeText: '水辺の広場',
    severity: 'low',
    photo: '/workshop/underpass-rest.jpg',
    photoPins: [{ id: 'spot', nx: 0.75, ny: 0.58 }],
    comment: '高架下で雨をある程度しのげる広い場所なのに、ゆっくり腰を下ろして過ごせる場所や雰囲気がなく、みんな素通りするだけになっていて勿体ない。散歩の途中で一息つける空間になっていたらいいな。',
    plans: [
      {
        id: 'care_point',
        label: 'ベンチと照明を整え、誰もがゆっくり休める憩いの広場をつくる',
        description: 'ゆっくり座って過ごせるようになる一方、夜まで人が集まり声が反響して近くの住まいの静けさが損なわれる。',
        budget: 30,
        link: -5,
        place: 25,
        inclusive: 15,
        livability: -20,
        maxBlocks: 20,
        clearText: '周辺エリア内（約11m）に「ベンチ」2つと「街灯」2つ置く',
        build: [
          { shape: 'bench', count: 2, name: 'ベンチ' },
          { shape: 'light_pole', count: 2, name: '街灯' },
        ],
        positive: voice(stay, '雨の日でも明るくて座れる素敵な居場所ができた！散歩の途中でゆっくり一息つけるし、地域の人も集まれて嬉しいな。'),
        negative: voice(quiet, '高架下は声が反響しやすいのに、夜まで人が集まって話し声が響くようになってしまった…。すぐ裏の家に住んでいる身としては落ち着かないよ。'),
      },
      {
        id: 'maintenance',
        label: '通路の端に簡易ベンチを置き、歩行スペースを舗装する',
        description: '少し腰を下ろして休めるようになる一方、通路の幅が狭くなりスムーズに通り抜けにくくなる。',
        budget: 20,
        link: -15,
        place: 15,
        inclusive: 5,
        livability: -10,
        maxBlocks: 15,
        clearText: '周辺エリア内（約11m）に「ベンチ」1つと「歩道」3つ以上置く',
        build: [
          { shape: 'bench', count: 1, name: 'ベンチ' },
          { shape: 'path', count: 3, name: '歩道' },
        ],
        positive: voice(stay, 'ちょっとしたベンチが置かれて舗装も綺麗になったおかげで、散歩の合間に少し腰を下ろせるようになったわ。'),
        negative: voice(move, 'ただでさえ通り抜ける人が多い通路の端にベンチを置かれたせいで、すれ違う幅が狭くなってスムーズに歩けなくなったよ。'),
      },
      {
        id: 'sign_info',
        label: '設備は増やさず、近くの公園・休憩所を示す案内看板を立てる',
        description: '静けさや通行のしやすさは守れる一方、この場で一息つけない不満は解消されない。',
        budget: 5,
        link: -5,
        place: -10,
        inclusive: -5,
        livability: 0,
        maxBlocks: 8,
        clearText: '周辺エリア内（約11m）に「案内看板」を1つ置く',
        build: [
          { shape: 'sign_post', count: 1, name: '案内看板' },
        ],
        positive: voice('副市長', '最小限の予算で既存の公園へ誘導する案内板を設置し、維持コストを抑えました。'),
        negative: voice(stay, '『別の公園へ行け』と看板だけ立てられても、今ここで一息つきたいのに休める場所がどこにもないままじゃないか…。'),
      },
      {
        id: 'ignore',
        label: '何もしない（現状維持）',
        description: '座って休める場所がないままとなり、高齢者や買い物客が立ち止まれず素通りする状態が続く。',
        budget: 0,
        link: 0,
        place: -25,
        inclusive: -10,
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
        budget: 30,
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
        label: '歩行者用の路側帯と「自転車は降りて押し歩き」の路面表示を導入する',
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
        label: '電柱に「スピード落とせ・飛び出し注意」の案内看板を貼る',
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
    placeText: '歩道・道路',
    severity: 'high',
    photo: '/workshop/slope-blind.jpg',
    photoPins: [{ id: 'spot', nx: 0.36, ny: 0.45 }],
    comment: '歩道橋のスロープから自転車が勢いよく降りてくるのに、目の前に巨大な橋脚があって視界が遮られ、バス停や横断歩道から来る人が見えない時がある。買い物客やバス待ちの人も交差するので、自転車も歩行者も毎回ここで立ち止まったり避けたりしてスムーズに通り抜けられない。',
    plans: [
      {
        id: 'lighting',
        label: '低い柵で歩行者・バス待ち空間と自転車レーンを完全に分ける',
        description: '歩行者と自転車が立ち止まらず安全にすれ違えるようになる一方、柵で空間が区切られバス待ちや買い物客のゆとりが減る。',
        budget: 30,
        link: 20,
        place: -15,
        inclusive: 15,
        livability: -10,
        maxBlocks: 20,
        clearText: '通り道の近く（約8m）に「丸柱」2つと「歩道」3つ以上置く',
        build: [
          { shape: 'pole', count: 2, name: '丸柱' },
          { shape: 'path', count: 3, name: '歩道' },
        ],
        positive: voice(move, '低い柵で歩行者と自転車の通り道が分かれたおかげで、立ち止まらずにすれ違えるようになった！'),
        negative: voice(stay, '柵で空間が区切られて、バス待ちや買い物帰りにゆとりがなくなったな…。'),
      },
      {
        id: 'detour_path',
        label: 'スロープ出口に減速用の柵を設け、自転車の押し歩きを徹底する',
        description: '勢いよく飛び出す自転車は防げる一方、毎回降りて押し歩く手間が増え通勤・通学の移動時間がかかる。',
        budget: 20,
        link: -20,
        place: 5,
        inclusive: 15,
        livability: -5,
        maxBlocks: 15,
        clearText: '通り道の近く（約8m）に「丸柱」2つと「案内看板」1つ置く',
        build: [
          { shape: 'pole', count: 2, name: '丸柱' },
          { shape: 'sign_post', count: 1, name: '案内看板' },
        ],
        positive: voice(safe, 'スロープから自転車が勢いよく飛び出してこなくなったので、橋脚の陰からでも安心して横断歩道やバス停へ向かえます！'),
        negative: voice(move, 'スロープを降りるたびに柵の前で自転車を降りて押し歩きしなきゃいけなくて、通勤時間帯は後ろまで詰まって全然進めないよ…。'),
      },
      {
        id: 'sign_info',
        label: '橋脚とスロープ出口に減速シートと注意看板を設置する',
        description: '空間の広さや景観はそのまま保てる一方、死角や動線の交錯は解消されず立ち止まりや危険が残る。',
        budget: 5,
        link: -10,
        place: -5,
        inclusive: -10,
        livability: 0,
        maxBlocks: 8,
        clearText: '通り道の近く（約8m）に「案内看板」を1つ置く',
        build: [
          { shape: 'sign_post', count: 1, name: '案内看板' },
        ],
        positive: voice('副市長', '最小限の予算で減速シートと注意看板を設置し、コストを抑えた対応を行いました。'),
        negative: voice(move, '減速シートや看板は増えたけど、橋脚の死角も通路の狭さもそのまま。結局毎回ブレーキをかけて立ち止まる羽目になり、かえって通りづらくなったよ…。'),
      },
      {
        id: 'ignore',
        label: '何もしない（現状維持）',
        description: '見通しの悪いまま自転車と歩行者が交差し続け、毎回立ち止まって避け合う不便な状態が続く。',
        budget: 0,
        link: -25,
        place: -10,
        inclusive: -20,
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

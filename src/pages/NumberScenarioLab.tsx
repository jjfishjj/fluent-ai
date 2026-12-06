import { FormEvent, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  Eye,
  Lightbulb,
  RefreshCw,
  Shuffle,
  Sparkles,
  UserRoundPen,
  WandSparkles,
} from 'lucide-react';
import { chunkNumber, CODE_WORDS } from '@/lib/number-codebook';
import NumberScenario3DStage from '@/components/practice/NumberScenario3DStage';

type Scenario = {
  id: string;
  category: string;
  title: string;
  pain: string;
  digits: string;
  format: string;
  sample: string;
  prompt: string;
  chunks: { code: string; image: string }[];
  actions: string[];
  answer: string;
  answers?: string[];
  recallAnswers?: string[];
  color: string;
  emoji: string;
};

function makeChunks(codes: string[]): Scenario['chunks'] {
  return codes.map((code) => ({ code, image: CODE_WORDS[Number(code)] }));
}

const scenarios: Scenario[] = [
  {
    id: 'door', category: '個人生活', title: '電子鎖／門禁密碼', pain: '回家時不能看提示，必須一次輸入正確。',
    digits: '4–6 位數', format: '電子鎖數字鍵盤', sample: '882019', prompt: '你走到家門口，鍵盤只亮五秒。請把密碼拍成一個會動的腦內短片。',
    chunks: makeChunks(['88', '20', '19']),
    actions: ['追逐', '搶走', '撞碎', '吞下', '噴出', '凍結'],
    answer: '兩把琵琶追著古堡跑；古堡張開城門讓救護車高速衝入，撞得鐘樓上的鈴鐺一路響到家門口。', color: '#5eead4', emoji: '🔐',
  },
  {
    id: 'phone', category: '個人生活', title: '重要親友電話', pain: '手機沒電時，仍能借電話完成緊急聯絡。',
    digits: '10 位數', format: '手機撥號畫面', sample: '0912-345-678', prompt: '手機只剩 1% 電量。把電話號碼轉成一段能立刻重播的求救電影。',
    chunks: makeChunks(['09', '12', '34', '56', '78']),
    actions: ['推開', '抱起', '呼叫', '騎著', '劈開', '飛越'],
    answer: '菱角殼裂開，嬰兒從裡面跳出來撞上紳士；紳士把嬰兒塞進飛奔的物流箱，物流箱撞破西瓜，汁液淹沒手機。', color: '#67e8f9', emoji: '📱',
  },
  {
    id: 'parking', category: '個人生活', title: '車牌與車位', pain: '逛完街後能直接找到車，不在停車場繞圈。',
    digits: '4–7 位數', format: '車牌＋地下停車格', sample: 'BFG-8819／B3-508', prompt: '你剛停好車。把車牌與樓層做成一幕發生在停車格上的誇張事件。',
    chunks: makeChunks(['88', '19', '35', '08']),
    actions: ['守住', '倒進', '踢飛', '纏住', '變大', '爆開'],
    answer: '琵琶彈出停車警報，救護車急轉停進 B3 車位；珊瑚從引擎長出，最後把泥巴甩成車牌形狀。', color: '#93c5fd', emoji: '🅿️',
  },
  {
    id: 'id', category: '個人生活', title: '證件號碼', pain: '線上填表時不用反覆拿出證件核對。',
    digits: '8–12 位數', format: '證件卡面', sample: '1234-5678-9012', prompt: '證件卡突然活了起來。請讓每組圖像在卡面上完成一連串動作。',
    chunks: makeChunks(['12', '34', '56', '78', '90', '12']),
    actions: ['交給', '踩上', '鑽入', '切開', '喝光', '變身'],
    answer: '嬰兒把證件交給紳士；紳士把物流箱推進西瓜，精靈從西瓜裡飛出來，最後把另一個嬰兒送回證件旁。', color: '#c4b5fd', emoji: '🪪',
  },
  {
    id: 'card', category: '金融消費', title: '信用卡號碼示例（不含安全碼）', pain: '練習把一串示例數字轉成記憶故事；請勿輸入真實卡號或安全碼。',
    digits: '16 位示例', format: '練習卡片畫面', sample: '4579-1234-5678-9012', prompt: '使用示例號碼，把每組圖像依序串成搶購故事；請勿輸入真實卡號或安全碼。',
    chunks: makeChunks(['45', '79', '12', '34', '56', '78', '90', '12']),
    actions: ['抓住', '放飛', '交棒', '追趕', '撞進', '炸開'],
    answer: '師父抓住氣球升空，把購物袋交給嬰兒；紳士把物流箱推進西瓜，精靈從西瓜裡跳出來，最後把另一個嬰兒抱上收銀台。', color: '#f9a8d4', emoji: '💳',
  },
  {
    id: 'bank', category: '金融消費', title: '銀行／郵局帳戶', pain: '朋友分帳時可以直接、流暢地念出帳號。',
    digits: '12–15 位數', format: '轉帳 App', sample: '700-002123456789', prompt: '把帳號想成一條輸送帶。每個轉碼物件都必須把下一個物件帶進畫面。',
    chunks: makeChunks(['07', '00', '00', '21', '23', '45', '67', '89']),
    recallAnswers: ['0700002123456789', '700002123456789'],
    actions: ['馱著', '瞄準', '咬住', '召喚', '接住', '點燃'],
    answer: '007特務搖響第一個鈴鐺；另一個鈴鐺滾進鱷魚嘴裡，鱷魚召喚和尚與師父，師父用油漆畫出八爪魚，八爪魚立刻捲住存摺。', color: '#86efac', emoji: '🏦',
  },
  {
    id: 'history', category: '學科知識', title: '歷史事件與法條年代', pain: '相近年代容易互相干擾，需要事件與年份雙向連結。',
    digits: '4 位數', format: '歷史事件卡', sample: '1789／1911', prompt: '不要只背年份。請讓轉碼角色直接參與歷史事件，並留下因果動作。',
    chunks: makeChunks(['17', '89', '19', '11']),
    actions: ['測量', '砍倒', '點燃', '推翻', '高舉', '敲響'],
    answer: '1789：革命群眾用儀器測量城牆，八爪魚纏住城門把手。1911：救護車急轉撞開舊制度，兩根筷子高舉成革命旗幟。', color: '#fbbf24', emoji: '📜',
  },
  {
    id: 'presentation', category: '職場知識', title: '簡報數據與產品規格', pain: '上台不用盯講稿，也能準確說出關鍵數字。',
    digits: '4–8 位數', format: '商業 Dashboard', sample: 'RTX 4090／Q3 8520萬', prompt: '想像你在台上展示產品。讓數字圖像直接改造產品或圖表。',
    chunks: makeChunks(['40', '90', '85', '20']),
    actions: ['下令', '灌入', '撕開', '拖曳', '暴增', '照亮'],
    answer: '司令按下 RTX 開關，精靈從機殼竄出；白虎撕開 Q3 圖表，巨大的古堡落在營收柱上，柱子瞬間衝到 8520 萬。', color: '#fb923c', emoji: '📊',
  },
  {
    id: 'science', category: '學科知識', title: '科學常數與地理數據', pain: '抽象的常數與高度缺乏具體畫面。',
    digits: '4–8 位數', format: '科學／地理卡', sample: '玉山 3952m／π 3.1415926', prompt: '讓數字圖像改變地形或實驗結果，建立「數字＋單位＋意義」的完整記憶。',
    chunks: makeChunks(['39', '52', '31', '41', '59', '26']),
    actions: ['飛越', '敲擊', '游過', '宣布', '旋轉', '沖刷'],
    answer: '玉山 3952m：三角尺立在山頂，木耳長成巨型觀測站。π：鯊魚游過圓圈，司儀宣布五角星開始旋轉，最後被河流沖刷成 3.1415926。', color: '#a7f3d0', emoji: '🔬',
  },
];

const categoryOptions = ['全部', '個人生活', '金融消費', '學科知識', '職場知識', '自我輸入'];

const storyActions = [
  ['突然撞見', '一把抓住', '高速追趕', '一起跌進', '最後炸開'],
  ['用力推倒', '立刻喚醒', '接著騎上', '張嘴吞下', '最後變成'],
  ['從背後嚇到', '伸手拉住', '用力丟向', '噴出光包住', '最後衝向'],
] as const;

const randomLengths: Record<string, number> = {
  door: 6, phone: 10, parking: 6, id: 12, card: 16,
  bank: 14, history: 4, presentation: 6, science: 8,
};

function buildStoryOptions(chunks: Scenario['chunks'], setting: string) {
  return storyActions.map((actions, version) => {
    const links = chunks.slice(1).map((chunk, index) => {
      const action = actions[index % actions.length];
      return `${chunks[index].image}${action}${chunk.image}`;
    }).join('；');
    const endings = ['，整個畫面定格成你要記住的數字。', '，結果在現場留下巨大的數字軌跡。', '，最後所有角色排成原本的數字順序。'];
    return `在「${setting}」裡，${links}${endings[version]}`;
  });
}

function createRandomDigits(length: number) {
  return Array.from({ length }, () => Math.floor(Math.random() * 10)).join('');
}

function buildCustomScenario(title: string, rawDigits: string, context: string): Scenario | null {
  const digits = rawDigits.replace(/\D/g, '');
  const codes = chunkNumber(rawDigits);
  if (!title.trim() || digits.length < 2 || digits.length > 20 || !codes.length) return null;
  const chunks = codes.map((code) => ({ code, image: CODE_WORDS[Number(code)] }));
  const setting = context.trim() || title.trim();
  const answers = buildStoryOptions(chunks, setting);
  return {
    id: 'custom', category: '自我輸入', title: title.trim(), pain: `這是你自己建立的「${title.trim()}」記憶任務。`,
    digits: `${digits.length} 位數`, format: context.trim() || '自訂真實情境', sample: rawDigits.trim(),
    prompt: `系統已依 00–99 轉碼表拆解數字，並自動用動作與因果把圖像串成故事。`,
    chunks, actions: [], answer: answers[0], answers, recallAnswers: [digits, codes.join('')], color: '#d9ff73', emoji: '✍️',
  };
}

export default function NumberScenarioLab() {
  const [category, setCategory] = useState('全部');
  const [focused, setFocused] = useState(false);
  const filtered = useMemo(() => category === '全部' ? scenarios : scenarios.filter((item) => item.category === category), [category]);
  const [scenarioId, setScenarioId] = useState(scenarios[0].id);
  const [story, setStory] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [recallMode, setRecallMode] = useState(false);
  const [recallAnswer, setRecallAnswer] = useState('');
  const [recallFeedback, setRecallFeedback] = useState<boolean | null>(null);
  const [customTitle, setCustomTitle] = useState('');
  const [customDigits, setCustomDigits] = useState('');
  const [customContext, setCustomContext] = useState('');
  const [customError, setCustomError] = useState('');
  const [customScenario, setCustomScenario] = useState<Scenario | null>(null);
  const [randomizedScenario, setRandomizedScenario] = useState<Scenario | null>(null);
  const baseScenario = scenarios.find((item) => item.id === scenarioId) ?? scenarios[0];
  const scenario = scenarioId === 'custom' && customScenario ? customScenario : randomizedScenario?.id === scenarioId ? randomizedScenario : baseScenario;

  const chooseScenario = (id: string) => {
    setScenarioId(id); setRandomizedScenario(null); setStory(''); setRevealed(false); setSubmitted(false);
    setRecallMode(false); setRecallAnswer(''); setRecallFeedback(null);
    setFocused(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (story.trim()) setSubmitted(true);
  };

  const beginRecall = () => {
    setRecallMode(true); setRecallAnswer(''); setRecallFeedback(null); setRevealed(false);
  };

  const submitRecall = (event: FormEvent) => {
    event.preventDefault();
    const answer = recallAnswer.replace(/\D/g, '');
    if (!answer) return;
    const encodedDigits = scenario.chunks.map((chunk) => chunk.code).join('');
    const acceptedAnswers = scenario.recallAnswers ?? [encodedDigits];
    setRecallFeedback(acceptedAnswers.includes(answer));
  };

  const randomScenario = () => {
    const length = randomLengths[baseScenario.id] ?? 6;
    const digits = createRandomDigits(length);
    const codes = chunkNumber(digits);
    const chunks = codes.map((code) => ({ code, image: CODE_WORDS[Number(code)] }));
    const answers = buildStoryOptions(chunks, baseScenario.title);
    setRandomizedScenario({
      ...baseScenario,
      sample: codes.join('-'),
      chunks,
      recallAnswers: [codes.join('')],
      answer: answers[0],
      answers,
    });
    setStory(''); setRevealed(false); setSubmitted(false); setRecallMode(false); setRecallAnswer(''); setRecallFeedback(null);
  };

  const generateCustom = (event: FormEvent) => {
    event.preventDefault();
    const generated = buildCustomScenario(customTitle, customDigits, customContext);
    if (!generated) {
      setCustomError('請輸入名稱，以及 2–20 位的數字；空格與「-」可以保留，系統會自動清除。');
      return;
    }
    setCustomError(''); setCustomScenario(generated); chooseScenario('custom');
  };

  return (
    <div className="min-h-screen bg-[#f4f2ed] pb-24 text-[#1d2523]">
      <header className="border-b border-black/10 bg-[#f4f2ed]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-8">
          {focused ? <button type="button" onClick={() => { setFocused(false); setRecallMode(false); window.scrollTo({ top: 0, behavior: 'instant' }); }} className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-slate-950"><ArrowLeft className="h-4 w-4" />返回情境列表</button> : <Link to="/practice" className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-slate-950"><ArrowLeft className="h-4 w-4" />返回訓練場</Link>}
          <div className="rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-black tracking-[.16em]">SCENE CODE LAB</div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-12">
        {!focused && <section className="grid gap-8 lg:grid-cols-[1.05fr_.95fr] lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#d9ff73] px-3 py-1.5 text-xs font-black"><Sparkles className="h-4 w-4" />數字不是答案，是故事的分鏡</div>
            <h1 className="mt-5 max-w-3xl text-4xl font-black leading-[1.05] tracking-tight md:text-6xl">把生活中的數字，<br />拍成忘不掉的腦內電影。</h1>
          </div>
          <p className="max-w-xl text-sm font-medium leading-7 text-slate-600 md:text-base">從真實情境選題，或輸入自己要記憶的數字。系統會自動切成兩碼圖像並用動作、衝突與結果串成故事；你也可以先自行聯想，再展開參考答案。</p>
        </section>}

        {!focused && <>
        <div className="mt-10 flex gap-2 overflow-x-auto pb-2" aria-label="情境分類">
          {categoryOptions.map((item) => <button key={item} onClick={() => setCategory(item)} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-black transition ${category === item ? 'border-[#17211f] bg-[#17211f] text-white' : item === '自我輸入' ? 'border-lime-300 bg-[#efffc1] hover:border-lime-500' : 'border-black/10 bg-white hover:border-black/30'}`}>{item === '自我輸入' ? '＋ 自我輸入' : item}</button>)}
        </div>

        {category === '自我輸入' && <form onSubmit={generateCustom} className="mt-4 rounded-[26px] border border-black/10 bg-white p-5 shadow-sm md:p-7">
          <div className="flex items-start gap-3"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#d9ff73]"><UserRoundPen className="h-5 w-5" /></div><div><h2 className="text-xl font-black">建立自己的記憶任務</h2><p className="mt-1 text-sm leading-6 text-slate-500">輸入需要記住的數字，系統會使用目前的 00–99 轉碼資料庫自動分段、配圖並產生三套故事。請避免輸入真實密碼、卡號等敏感資訊。</p></div></div>
          <div className="mt-6 grid gap-4 md:grid-cols-[1fr_1fr_1.2fr]">
            <label className="text-sm font-black">要記憶的東西<input value={customTitle} onChange={(event) => setCustomTitle(event.target.value)} className="mt-2 h-12 w-full rounded-xl border-2 border-slate-200 bg-[#fbfbf8] px-4 font-medium outline-none focus:border-[#17211f]" placeholder="例如：媽媽的電話" /></label>
            <label className="text-sm font-black">數字<input value={customDigits} onChange={(event) => setCustomDigits(event.target.value)} inputMode="numeric" className="mt-2 h-12 w-full rounded-xl border-2 border-slate-200 bg-[#fbfbf8] px-4 font-mono font-bold outline-none focus:border-[#17211f]" placeholder="例如：0912-345-678" /></label>
            <label className="text-sm font-black">發生情境（選填）<input value={customContext} onChange={(event) => setCustomContext(event.target.value)} className="mt-2 h-12 w-full rounded-xl border-2 border-slate-200 bg-[#fbfbf8] px-4 font-medium outline-none focus:border-[#17211f]" placeholder="例如：手機沒電時借電話求救" /></label>
          </div>
          {customError && <p role="alert" className="mt-3 text-sm font-bold text-rose-600">{customError}</p>}
          <button type="submit" className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#17211f] px-6 font-black text-white hover:bg-black md:w-auto"><WandSparkles className="h-4 w-4" />自動轉碼並產生故事</button>
        </form>}

        {category !== '自我輸入' && <section className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <button key={item.id} onClick={() => chooseScenario(item.id)} className="group rounded-[22px] border border-black/10 bg-white p-5 text-left transition hover:-translate-y-1 hover:border-[#17211f]/40 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17211f]">
              <div className="flex items-start justify-between"><span className="text-3xl">{item.emoji}</span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-black text-slate-600">{item.category}</span></div>
              <h2 className="mt-5 text-lg font-black">{item.title}</h2><p className="mt-2 text-xs leading-5 text-slate-500">{item.digits} · {item.format}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-black text-emerald-800">進入專注練習 <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" /></span>
            </button>
          ))}
        </section>}
        </>}

        {focused && <section aria-label="目前專注情境" className="rounded-[26px] border border-[#dce5c8] bg-[#eaf3d9] p-5 md:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-black text-emerald-800"><span className="rounded-full bg-[#d9ff73] px-3 py-1.5">專注練習中</span><span>{scenario.category} · {scenario.digits}</span></div>
              <h1 className="mt-4 text-3xl font-black tracking-tight md:text-4xl">{scenario.emoji} {scenario.title}</h1>
              <p className="mt-2 text-sm leading-6 text-slate-600">只練習這個情境：把數字轉成圖像，再串成故事，最後遮住提示挑戰回想。</p>
            </div>
            <button type="button" onClick={() => { setFocused(false); setRecallMode(false); window.scrollTo({ top: 0, behavior: 'instant' }); }} className="inline-flex items-center gap-2 rounded-full border border-[#17211f]/15 bg-white px-4 py-2.5 text-xs font-black hover:border-[#17211f]">切換其他情境 <ArrowRight className="h-4 w-4" /></button>
          </div>
          <div className="mt-5 flex flex-wrap gap-2 text-xs font-bold text-slate-600"><span className="rounded-full bg-white/75 px-3 py-2">01 數字轉圖像</span><span className="rounded-full bg-white/75 px-3 py-2">02 串成故事</span><span className="rounded-full bg-white/75 px-3 py-2">03 遮蔽回想</span></div>
        </section>}

        {focused && <section className="mt-6 overflow-hidden rounded-[30px] border border-black/10 bg-white shadow-[0_25px_80px_-45px_rgba(15,23,42,.45)]">
          <div className="grid lg:grid-cols-[.82fr_1.18fr]">
            <aside className="relative overflow-hidden bg-[#17211f] p-6 text-white md:p-8">
              <div className="absolute right-[-20%] top-[-10%] h-64 w-64 rounded-full opacity-20 blur-3xl" style={{ backgroundColor: scenario.color }} />
              <div className="relative">
                <div className="text-xs font-black tracking-[.2em] text-[#d9ff73]">MISSION BRIEF</div>
                <h2 className="mt-3 text-3xl font-black">{scenario.emoji} {scenario.title}</h2>
                <p className="mt-3 text-sm leading-6 text-slate-300">{scenario.prompt}</p>
                <p className="mt-3 rounded-xl border border-white/10 bg-black/10 px-3 py-2 text-xs leading-5 text-slate-400">真實痛點：{scenario.pain}</p>
                {recallMode ? <div className="mt-6 rounded-2xl border border-[#d9ff73]/30 bg-white/5 p-5">
                  <div className="flex items-center gap-2 text-sm font-black text-[#d9ff73]"><Eye className="h-4 w-4" />遮蔽回想中</div>
                  <p className="mt-3 text-sm leading-6 text-slate-300">數字與兩碼提示已收起。只看右側自己的故事，依圖像出現順序反推出原始數字。</p>
                  <button type="button" onClick={() => setRecallMode(false)} className="mt-4 rounded-lg border border-white/20 px-3 py-2 text-xs font-black text-white hover:bg-white/10">退出回想，返回分鏡</button>
                </div> : <>
                <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5">
                  <div className="text-[11px] font-black tracking-widest text-slate-400">本題數字</div>
                  <div className="mt-2 break-words font-mono text-3xl font-black tracking-wider" data-testid="scenario-number">{scenario.sample}</div>
                </div>
                <div className="mt-6">
                  <div className="flex items-center justify-between text-xs font-black"><span>兩碼分鏡</span><span className="text-slate-400">依序串接</span></div>
                  <div className="mt-3 space-y-2">
                    {scenario.chunks.map((chunk, index) => <div key={`${chunk.code}-${index}`} className="flex items-center gap-3 rounded-xl bg-white/7 p-3"><span data-testid="scenario-code" className="flex h-9 w-11 items-center justify-center rounded-lg bg-white/10 font-mono font-black" style={{ color: scenario.color }}>{chunk.code}</span><ArrowRight className="h-4 w-4 text-slate-500" /><span data-testid="scenario-image" className="text-sm font-bold">{chunk.image}</span></div>)}
                  </div>
                </div>
                </>}
              </div>
            </aside>

            {recallMode ? <div className="p-6 md:p-8">
              <div className="text-xs font-black tracking-[.18em] text-slate-400">RECALL GATE</div>
              <h3 className="mt-2 text-2xl font-black">故事還原挑戰</h3>
              <p className="mt-3 text-sm leading-6 text-slate-500">先重播剛才的聯想故事，再按順序輸入每個圖像對應的兩位數。空格與連字號會自動忽略。</p>
              <div className="mt-5 rounded-2xl border border-violet-200 bg-violet-50 p-5">
                <div className="text-xs font-black tracking-wider text-violet-700">你的故事 · 唯一線索</div>
                <p className="mt-3 whitespace-pre-wrap text-sm font-semibold leading-7 text-violet-950">{story}</p>
              </div>
              <form onSubmit={submitRecall} className="mt-6">
                <label htmlFor="recall-answer" className="block text-sm font-black">依序輸入反推數字</label>
                <input id="recall-answer" value={recallAnswer} onChange={(event) => { setRecallAnswer(event.target.value); setRecallFeedback(null); setRevealed(false); }} inputMode="numeric" autoComplete="off" spellCheck={false} className="mt-2 h-14 w-full rounded-xl border-2 border-slate-200 bg-[#fbfbf8] px-4 font-mono text-xl font-black tracking-wider outline-none focus:border-[#17211f]" placeholder="例如：0912-345-678" />
                <p className="mt-2 text-xs leading-5 text-slate-500">答案只在本頁即時比對，不會儲存；自訂奇數位數也可輸入原始數字。</p>
                <button type="submit" disabled={!recallAnswer.replace(/\D/g, '')} className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#17211f] font-black text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-40"><CheckCircle2 className="h-4 w-4" />檢查我的答案</button>
              </form>
              {recallFeedback === false && <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4" aria-live="polite">
                <p className="text-sm font-black text-amber-950">還沒完全對上，再回想一次故事順序。</p>
                <button type="button" onClick={() => setRevealed(true)} className="mt-3 text-xs font-black text-amber-800 underline underline-offset-4">查看本題參考答案</button>
              </div>}
              {recallFeedback === true && <div className="mt-4 rounded-2xl bg-emerald-50 p-4" aria-live="polite">
                <p className="flex items-center gap-2 text-sm font-black text-emerald-900"><CheckCircle2 className="h-5 w-5" />答對了！你已從故事成功反推出數字。</p>
                <button type="button" onClick={beginRecall} className="mt-3 rounded-lg bg-emerald-900 px-3 py-2 text-xs font-black text-white">再挑戰一次</button>
              </div>}
              {revealed && <div className="mt-4 rounded-2xl border border-amber-200 bg-[#fffbeb] p-5" data-testid="recall-answer-key">
                <div className="text-xs font-black tracking-wider text-amber-700">參考答案 · 兩碼轉碼順序</div>
                <p className="mt-2 break-words font-mono text-lg font-black tracking-wider text-amber-950">{scenario.chunks.map((chunk) => chunk.code).join(' · ')}</p>
                <p className="mt-2 text-sm leading-6 text-amber-900">{scenario.chunks.map((chunk) => chunk.image).join(' → ')}</p>
                <p className="mt-2 text-xs text-amber-800">本題原始格式：{scenario.sample}</p>
              </div>}
              <button type="button" onClick={() => setRecallMode(false)} className="mt-6 text-sm font-black text-slate-500 underline underline-offset-4">返回分鏡修改故事</button>
            </div> : <form onSubmit={submit} className="p-6 md:p-8">
              <div className="flex items-start justify-between gap-4">
                <div><div className="text-xs font-black tracking-[.18em] text-slate-400">STORY STUDIO</div><h3 className="mt-2 text-2xl font-black">寫下你看見的情境</h3></div>
                {scenario.id !== 'custom' && <button type="button" onClick={randomScenario} className="inline-flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-black hover:bg-slate-50"><Shuffle className="h-4 w-4" />換一組亂數</button>}
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-500">先依左側圖像自由想像並寫成故事，也可以到下方使用 3D 分鏡組合動作。參考答案會自動加入連續動作與因果。</p>
              <label htmlFor="memory-story" className="mt-6 block text-sm font-black">我的聯想故事</label>
              <textarea id="memory-story" value={story} onChange={(event) => { setStory(event.target.value); setSubmitted(false); }} rows={7} className="mt-2 w-full resize-none rounded-2xl border-2 border-slate-200 bg-[#fbfbf8] p-4 text-base font-medium leading-7 outline-none transition placeholder:text-slate-400 focus:border-[#17211f]" placeholder={`例如：${scenario.chunks[0].image}突然遇見下一個圖像……`} />
              <div className="mt-3 flex justify-end text-xs text-slate-400">{story.trim().length} 字</div>
              <button type="submit" disabled={!story.trim()} className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#17211f] font-black text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-40"><WandSparkles className="h-4 w-4" />完成我的聯想</button>
              {submitted && <div className="mt-4 rounded-2xl bg-emerald-50 p-4 text-sm font-bold text-emerald-900">
                <div className="flex items-start gap-3"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" /><span>已完成！先閉眼重播一次你的故事，再嘗試只看故事反推數字。</span></div>
                <button type="button" onClick={beginRecall} className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-900 px-4 text-sm font-black text-white hover:bg-emerald-950"><Eye className="h-4 w-4" />開始遮住提示反推</button>
              </div>}

              <div className="mt-6 border-t pt-6">
                <button type="button" aria-expanded={revealed} onClick={() => setRevealed((value) => !value)} className="flex w-full items-center justify-between rounded-2xl border border-amber-200 bg-amber-50 p-4 text-left text-sm font-black text-amber-950">
                  <span className="flex items-center gap-2">{revealed ? <Eye className="h-5 w-5" /> : <Lightbulb className="h-5 w-5" />}{revealed ? '收起參考答案' : '沒有靈感？展開參考答案'}</span><ChevronDown className={`h-5 w-5 transition ${revealed ? 'rotate-180' : ''}`} />
                </button>
                {revealed && <div className="mt-3 rounded-2xl border border-amber-200 bg-[#fffbeb] p-5" data-testid="reference-answer"><div className="flex items-center gap-2 text-xs font-black tracking-wider text-amber-700"><BookOpenCheck className="h-4 w-4" />{scenario.answers ? '三套自動故事（選一套再改寫）' : '參考分鏡（沒有唯一答案）'}</div><div className="mt-3 space-y-3">{(scenario.answers ?? [scenario.answer]).map((answer, index) => <div key={answer} className="rounded-xl border border-amber-200/70 bg-white/60 p-4"><div className="text-[11px] font-black text-amber-700">版本 {index + 1}</div><p className="mt-2 text-sm font-semibold leading-7 text-amber-950">{answer}</p><button type="button" onClick={() => { setStory(answer); setSubmitted(false); }} className="mt-3 inline-flex items-center gap-2 text-xs font-black text-amber-800 underline underline-offset-4"><RefreshCw className="h-3.5 w-3.5" />帶入後再改寫</button></div>)}</div></div>}
              </div>
            </form>}
          </div>
        </section>}

        {focused && <NumberScenario3DStage
          scenarioKey={`${scenario.id}:${scenario.sample}`}
          title={scenario.title}
          chunks={scenario.chunks}
          color={scenario.color}
          actions={scenario.actions}
          recallMode={recallMode}
          onUseStoryboard={(draft) => { setStory((current) => [current.trim(), draft].filter(Boolean).join('\n')); setSubmitted(false); }}
        />}

        {!focused && <section className="mt-8 grid gap-4 md:grid-cols-3">
          {[['01', '圖像登場', '先讓每一組兩碼都有明確角色或物件。'], ['02', '動作相撞', '用追逐、吞下、爆開等多個動詞建立因果。'], ['03', '遮住反推', '閉眼重播故事，依序把圖像還原成原始數字。']].map(([number, title, copy]) => <div key={number} className="rounded-2xl border border-black/10 bg-white p-5"><div className="font-mono text-xs font-black text-slate-400">{number}</div><div className="mt-3 font-black">{title}</div><p className="mt-2 text-sm leading-6 text-slate-500">{copy}</p></div>)}
        </section>}
      </main>
    </div>
  );
}

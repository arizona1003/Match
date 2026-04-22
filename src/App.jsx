import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  BellOff,
  Eye,
  Flame,
  Heart,
  HeartCrack,
  MessageSquare,
  Smile,
  Sparkles,
  Volume2,
  Wifi,
  Signal,
  BatteryFull,
  RefreshCw,
  Ghost,
  Skull,
} from "lucide-react";
import "./App.css";

// ======================================================================
// 承認欲求モンスター飼育日記 〜静寂へのカウントダウン〜
// ======================================================================

const MAX_NOTIFS = 5;
const SPAWN_INTERVAL_MS = 2400;
const DECAY_INTERVAL_MS = 1500;

// メッセージプール（更生レベル別）
const MESSAGE_POOL = {
  1: [
    "なんで既読つけないの？？死にたい",
    "今どこ？誰といるの？写真送って",
    "愛してる愛してる愛してる愛してる",
    "もう一生連絡しないから。本当に。",
    "LINE全部消すね。さようなら。",
    "今から会いに行っていい？🔪",
    "私のこと嫌いになった？ねえ？",
    "電話に出て。今すぐ。お願い。",
  ],
  2: [
    "さっきから何回送ってると思ってるの",
    "仕事と私、どっちが大切なの？",
    "別れる？別れたいの？はっきりして",
    "ごめん重いよね…でも不安で…",
    "既読つくの早いのになんで返信くれないの",
    "今日誰かと予定ある？私は暇だよ",
    "SNSに女の子いいねしてたけど誰？",
  ],
  3: [
    "今日ちょっと寂しいかも🥲",
    "明日の夜とか会えたりする？",
    "ごめん、さっきは言い過ぎたかも",
    "最近ちょっと依存しすぎてたよね",
    "今日仕事どうだった？おつかれ",
    "カウンセリング行ってみようかな",
  ],
  4: [
    "今日友達とカフェ行ってきた☕",
    "新しい趣味始めたよ！陶芸！",
    "自分の時間も大事にしてみてる",
    "おつかれさま、今日もよかったね",
    "最近ちょっと自分に自信ついたかも",
  ],
  5: [
    "お互いのペースで大丈夫だよ🌱",
    "今日美術館行ってきた、楽しかった",
    "自分の機嫌は自分でとれるようになった",
    "依存してた頃の私、恥ずかしい笑",
    "ありがとう、見守ってくれて",
  ],
};

// 勝利時のお別れメッセージ
const FAREWELL_LINES = [
  "私、もう大丈夫みたい。",
  "一人でも幸せでいられるようになった。",
  "見守ってくれて、本当にありがとう。",
  "またいつか、対等な友達として。",
];

// ======================================================================
// ヘルパー
// ======================================================================

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
const uid = () => Math.random().toString(36).slice(2, 9);

// パラメータから背景トーンを決定
function getVibe({ dep, indep, level, panicFlash }) {
  if (panicFlash) {
    return {
      bg: "bg-red-950",
      accent: "from-red-500 via-rose-500 to-orange-500",
      text: "text-red-100",
    };
  }
  if (level >= 5) {
    return {
      bg: "bg-gradient-to-br from-pink-100 via-sky-100 to-emerald-100",
      accent: "from-pink-400 via-sky-400 to-emerald-400",
      text: "text-slate-800",
    };
  }
  if (level >= 4) {
    return {
      bg: "bg-gradient-to-br from-indigo-900 via-purple-800 to-rose-700",
      accent: "from-rose-300 via-violet-300 to-sky-300",
      text: "text-slate-100",
    };
  }
  if (dep > 80) {
    return {
      bg: "bg-gradient-to-b from-black via-red-950 to-black",
      accent: "from-red-400 via-rose-500 to-fuchsia-500",
      text: "text-rose-100",
    };
  }
  return {
    bg: "bg-gradient-to-b from-black via-slate-950 to-zinc-900",
    accent: "from-fuchsia-400 via-purple-400 to-violet-400",
    text: "text-slate-100",
  };
}

function formatClock() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

// ======================================================================
// メインコンポーネント
// ======================================================================

export default function App() {
  // パラメータ
  const [dep, setDep] = useState(50); // 依存度
  const [indep, setIndep] = useState(5); // 自立心
  const [level, setLevel] = useState(1); // 更生レベル 1-5

  // 通知一覧（古いほど下）
  const [notifs, setNotifs] = useState([]);

  // ゲーム状態
  const [status, setStatus] = useState("playing"); // 'playing' | 'explode' | 'ghosted' | 'won' | 'farewell'
  const [panicFlash, setPanicFlash] = useState(false);
  const [noise, setNoise] = useState(false);

  const [combo, setCombo] = useState(0); // 連続ヒット
  const [lastAction, setLastAction] = useState(null); // { kind, delta }

  // 勝利演出
  const [farewellIdx, setFarewellIdx] = useState(0);
  const [appFading, setAppFading] = useState(false);

  const clockRef = useRef(formatClock());

  // ---------------------------------------------------------------------
  // 通知生成 (スポーンループ)
  // ---------------------------------------------------------------------
  useEffect(() => {
    if (status !== "playing") return;

    const spawn = () => {
      setNotifs((prev) => {
        if (prev.length >= MAX_NOTIFS) {
          // 画面が埋まっている = 爆発リスク
          return prev;
        }
        const pool = MESSAGE_POOL[level] || MESSAGE_POOL[5];
        const text = pick(pool);
        return [
          ...prev,
          {
            id: uid(),
            text,
            bornAt: Date.now(),
            level,
          },
        ];
      });
    };

    // 初期通知
    if (notifs.length === 0) spawn();

    const interval = SPAWN_INTERVAL_MS - level * 200; // レベルが上がるほど間隔が伸びる
    const t = setInterval(spawn, Math.max(900, interval));
    return () => clearInterval(t);
  }, [status, level]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------------------------------------------------------------------
  // 溢れたら爆発チェック
  // ---------------------------------------------------------------------
  useEffect(() => {
    if (status !== "playing") return;
    if (notifs.length >= MAX_NOTIFS) {
      setDep((d) => Math.min(100, d + 2));
    }
  }, [notifs.length, status]);

  // ---------------------------------------------------------------------
  // 緩やかな時間減衰
  // ---------------------------------------------------------------------
  useEffect(() => {
    if (status !== "playing") return;
    const t = setInterval(() => {
      setDep((d) => clamp(d + (level >= 4 ? -1 : 0.3)));
    }, DECAY_INTERVAL_MS);
    return () => clearInterval(t);
  }, [status, level]);

  // ---------------------------------------------------------------------
  // ゲームオーバー判定
  // ---------------------------------------------------------------------
  useEffect(() => {
    if (status !== "playing") return;
    if (dep >= 100) {
      setStatus("explode");
      setPanicFlash(true);
    } else if (dep <= 0 && indep < 100) {
      setStatus("ghosted");
    }
  }, [dep, indep, status]);

  // ---------------------------------------------------------------------
  // 勝利判定: 自立心 100
  // ---------------------------------------------------------------------
  useEffect(() => {
    if (status !== "playing") return;
    if (indep >= 100) {
      setStatus("won");
      setNotifs([]);
    }
  }, [indep, status]);

  // ---------------------------------------------------------------------
  // レベルアップ
  // ---------------------------------------------------------------------
  useEffect(() => {
    const newLevel = clamp(1 + Math.floor(indep / 20), 1, 5);
    setLevel(newLevel);
  }, [indep]);

  // ---------------------------------------------------------------------
  // 時計更新
  // ---------------------------------------------------------------------
  useEffect(() => {
    const t = setInterval(() => {
      clockRef.current = formatClock();
    }, 30_000);
    return () => clearInterval(t);
  }, []);

  // ---------------------------------------------------------------------
  // 勝利時: お別れ演出 → アプリ消滅
  // ---------------------------------------------------------------------
  useEffect(() => {
    if (status !== "won") return;
    let idx = 0;
    const t = setInterval(() => {
      idx += 1;
      if (idx >= FAREWELL_LINES.length) {
        clearInterval(t);
        setStatus("farewell");
        setTimeout(() => setAppFading(true), 2200);
        return;
      }
      setFarewellIdx(idx);
    }, 1700);
    return () => clearInterval(t);
  }, [status]);

  // ---------------------------------------------------------------------
  // パニックフラッシュ自動解除
  // ---------------------------------------------------------------------
  useEffect(() => {
    if (!panicFlash) return;
    const t = setTimeout(() => setPanicFlash(false), 400);
    return () => clearTimeout(t);
  }, [panicFlash]);

  useEffect(() => {
    if (!noise) return;
    const t = setTimeout(() => setNoise(false), 260);
    return () => clearTimeout(t);
  }, [noise]);

  // ---------------------------------------------------------------------
  // アクション
  // ---------------------------------------------------------------------
  const applyAction = useCallback(
    (kind) => {
      if (status !== "playing") return;
      // 一番上（最新）を捌く
      setNotifs((prev) => prev.slice(0, -1));

      let depDelta = 0;
      let indepDelta = 0;
      let flash = false;

      if (kind === "read") {
        // 既読スルー
        if (indep < 25) {
          // 逆上
          depDelta = 15;
          flash = true;
        } else {
          depDelta = -12;
          indepDelta = 1;
        }
      } else if (kind === "stamp") {
        // スタンプ: 安定
        depDelta = -3;
        indepDelta = 2;
      } else if (kind === "longtext") {
        // 長文返し: 依存↑ & 自立↑
        depDelta = 8;
        indepDelta = 4;
      }

      setDep((d) => clamp(d + depDelta));
      setIndep((i) => clamp(i + indepDelta));
      setLastAction({ kind, depDelta, indepDelta });
      setCombo((c) => c + 1);
      if (flash) {
        setPanicFlash(true);
        setNoise(true);
      }
    },
    [status, indep]
  );

  // ---------------------------------------------------------------------
  // リトライ
  // ---------------------------------------------------------------------
  const restart = useCallback(() => {
    setDep(50);
    setIndep(5);
    setLevel(1);
    setNotifs([]);
    setStatus("playing");
    setPanicFlash(false);
    setNoise(false);
    setCombo(0);
    setLastAction(null);
    setFarewellIdx(0);
    setAppFading(false);
  }, []);

  // ---------------------------------------------------------------------
  // レンダリング下準備
  // ---------------------------------------------------------------------
  const vibe = useMemo(
    () => getVibe({ dep, indep, level, panicFlash }),
    [dep, indep, level, panicFlash]
  );

  const stackable = [...notifs].reverse(); // 上が最新

  // ---------------------------------------------------------------------
  // アプリ消滅
  // ---------------------------------------------------------------------
  if (appFading) {
    return (
      <div className="fixed inset-0 grid place-items-center bg-black text-white">
        <div className="animate-pulse text-center">
          <BellOff className="mx-auto mb-4 h-12 w-12 text-slate-600" />
          <p className="text-sm text-slate-500">通知はもう来ません</p>
          <p className="mt-2 text-xs text-slate-700">- fin -</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative min-h-screen w-full overflow-hidden transition-colors duration-700 ${vibe.bg} ${vibe.text}`}
    >
      {/* ノイズ演出 */}
      {noise && (
        <div className="pointer-events-none absolute inset-0 z-50 animate-pulse bg-[repeating-linear-gradient(45deg,rgba(255,0,80,0.18)_0_4px,transparent_4px_8px)]" />
      )}
      {panicFlash && (
        <div className="pointer-events-none absolute inset-0 z-40 bg-red-600/30" />
      )}

      {/* Phone container */}
      <div className="relative mx-auto flex min-h-screen w-full max-w-md flex-col">
        {/* === ステータスバー === */}
        <div className="flex items-center justify-between px-6 pt-4 text-[11px] font-medium opacity-80">
          <span>{clockRef.current}</span>
          <div className="flex items-center gap-1.5">
            <Signal className="h-3.5 w-3.5" />
            <Wifi className="h-3.5 w-3.5" />
            <BatteryFull className="h-4 w-4" />
          </div>
        </div>

        {/* === ロック画面風ヘッダー === */}
        <div className="px-6 pt-6 text-center">
          <p className="text-[11px] uppercase tracking-[0.35em] opacity-60">
            {new Date().toLocaleDateString("ja-JP", {
              month: "long",
              day: "numeric",
              weekday: "long",
            })}
          </p>
          <p className="mt-1 text-6xl font-extralight tracking-tight">
            {clockRef.current}
          </p>
          <p className="mt-2 text-xs opacity-70">
            承認欲求モンスター飼育日記 <span className="opacity-50">/</span>{" "}
            静寂へのカウントダウン
          </p>
        </div>

        {/* === パラメーターHUD === */}
        <div className="mx-6 mt-5 space-y-2 rounded-2xl border border-white/10 bg-black/30 p-3 backdrop-blur-md">
          <Meter
            label="依存度"
            value={dep}
            danger={dep > 80 || dep < 10}
            color="rose"
            Icon={HeartCrack}
          />
          <Meter
            label="自立心"
            value={indep}
            color="emerald"
            Icon={Sparkles}
          />
          <div className="flex items-center justify-between pt-1 text-[11px] opacity-80">
            <span className="flex items-center gap-1">
              <Flame className="h-3.5 w-3.5 text-amber-400" />
              更生レベル Lv.{level}
            </span>
            <span className="flex items-center gap-1">
              <MessageSquare className="h-3.5 w-3.5" /> 受信 {notifs.length}/
              {MAX_NOTIFS}
            </span>
            <span className="opacity-60">コンボ {combo}</span>
          </div>
        </div>

        {/* === 通知スタック === */}
        <div className="relative flex-1 px-4 pt-4 pb-40">
          <div className="flex flex-col gap-2">
            {stackable.length === 0 && status === "playing" && (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-xs opacity-60">
                …しばらく静か。
              </div>
            )}
            {stackable.map((n, i) => (
              <NotificationCard
                key={n.id}
                text={n.text}
                level={n.level}
                bornAt={n.bornAt}
                highlighted={i === 0 && status === "playing"}
              />
            ))}
          </div>

          {/* ゲームオーバー / 勝利オーバーレイ */}
          {status !== "playing" && (
            <Overlay
              status={status}
              farewell={FAREWELL_LINES.slice(0, farewellIdx + 1)}
              onRetry={restart}
            />
          )}
        </div>

        {/* === アクションバー === */}
        {status === "playing" && (
          <div className="fixed bottom-0 left-1/2 z-20 w-full max-w-md -translate-x-1/2 px-4 pb-5">
            <div className="flex items-stretch gap-2 rounded-3xl border border-white/10 bg-black/70 p-2 shadow-[0_10px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl">
              <ActionButton
                onClick={() => applyAction("read")}
                color="sky"
                Icon={Eye}
                title="既読スルー"
                sub="依存↓ / 自立↑ (逆上注意)"
              />
              <ActionButton
                onClick={() => applyAction("stamp")}
                color="emerald"
                Icon={Smile}
                title="スタンプ"
                sub="安定 / 軽い自立"
              />
              <ActionButton
                onClick={() => applyAction("longtext")}
                color="rose"
                Icon={Heart}
                title="長文返し"
                sub="依存↑↑ / 自立↑↑"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ======================================================================
// サブコンポーネント
// ======================================================================

function Meter({ label, value, color = "rose", Icon, danger }) {
  const palette = {
    rose: "from-rose-500 to-pink-400",
    emerald: "from-emerald-400 to-teal-300",
  }[color];
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="flex items-center gap-1 opacity-80">
          {Icon && <Icon className="h-3.5 w-3.5" />}
          {label}
        </span>
        <span className={danger ? "text-rose-300" : "opacity-80"}>
          {Math.round(value)}%
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${palette} transition-all duration-300 ${
            danger ? "animate-pulse" : ""
          }`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function NotificationCard({ text, level, bornAt, highlighted }) {
  const ageSec = Math.max(0, Math.floor((Date.now() - bornAt) / 1000));
  const tone =
    level <= 2
      ? "border-rose-500/40 bg-rose-500/10"
      : level >= 4
        ? "border-emerald-400/40 bg-emerald-400/10"
        : "border-white/15 bg-white/10";
  return (
    <div
      className={`relative rounded-2xl border ${tone} px-4 py-3 text-sm backdrop-blur-md transition-transform ${
        highlighted ? "scale-[1.01] shadow-[0_0_25px_rgba(244,114,182,0.25)]" : "opacity-80"
      }`}
    >
      <div className="mb-1 flex items-center justify-between text-[10px] opacity-70">
        <span className="flex items-center gap-1">
          <Bell className="h-3 w-3" />
          メッセージ · いま
        </span>
        <span>{ageSec < 60 ? `${ageSec}s` : "1m前"}</span>
      </div>
      <p className="leading-snug">{text}</p>
    </div>
  );
}

function ActionButton({ onClick, color, Icon, title, sub }) {
  const palette = {
    sky: "from-sky-500/30 to-sky-400/10 text-sky-100 hover:from-sky-500/50",
    emerald:
      "from-emerald-500/30 to-emerald-400/10 text-emerald-100 hover:from-emerald-500/50",
    rose: "from-rose-500/30 to-rose-400/10 text-rose-100 hover:from-rose-500/50",
  }[color];
  return (
    <button
      onClick={onClick}
      className={`flex flex-1 flex-col items-center justify-center gap-1 rounded-2xl border border-white/10 bg-gradient-to-br ${palette} px-2 py-3 transition-all active:scale-95`}
    >
      <Icon className="h-5 w-5" />
      <span className="text-xs font-semibold">{title}</span>
      <span className="text-[9px] opacity-70">{sub}</span>
    </button>
  );
}

function Overlay({ status, farewell, onRetry }) {
  const content = (() => {
    if (status === "explode") {
      return {
        Icon: Skull,
        title: "爆発",
        desc: "依存度が限界突破。関係は崩壊した…。",
        cta: "もう一度",
        tone: "text-rose-300",
      };
    }
    if (status === "ghosted") {
      return {
        Icon: Ghost,
        title: "失踪",
        desc: "相手はあなたの前から消えた。",
        cta: "もう一度",
        tone: "text-sky-300",
      };
    }
    if (status === "won" || status === "farewell") {
      return {
        Icon: Volume2,
        title: "静寂が訪れた",
        desc: null,
        cta: null,
        tone: "text-emerald-300",
      };
    }
    return null;
  })();

  if (!content) return null;
  const { Icon, title, desc, cta, tone } = content;

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center p-6">
      <div className="w-full max-w-xs rounded-3xl border border-white/15 bg-black/70 p-6 text-center backdrop-blur-xl">
        <Icon className={`mx-auto h-10 w-10 ${tone}`} />
        <h2 className="mt-3 text-xl font-bold">{title}</h2>
        {desc && <p className="mt-2 text-xs opacity-80">{desc}</p>}
        {(status === "won" || status === "farewell") && (
          <div className="mt-4 space-y-2">
            {farewell.map((line, i) => (
              <p
                key={i}
                className="rounded-xl bg-white/5 px-3 py-2 text-xs opacity-90"
              >
                {line}
              </p>
            ))}
          </div>
        )}
        {cta && (
          <button
            onClick={onRetry}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold hover:bg-white/20"
          >
            <RefreshCw className="h-3.5 w-3.5" /> {cta}
          </button>
        )}
      </div>
    </div>
  );
}

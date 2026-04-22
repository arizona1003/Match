import { useState } from "react";
import {
  Compass,
  PlusSquare,
  MessageCircle,
  UserCircle2,
  Sparkles,
} from "lucide-react";
import "./App.css";

const TABS = [
  { id: "discover", label: "探す", Icon: Compass },
  { id: "post", label: "投稿", Icon: PlusSquare },
  { id: "message", label: "メッセージ", Icon: MessageCircle },
  { id: "mypage", label: "マイページ", Icon: UserCircle2 },
];

const SCREEN_COPY = {
  discover: {
    title: "Discover",
    subtitle: "今日、チルできる相手を探そう",
    hint: "スワイプUI は次のステップで実装予定",
  },
  post: {
    title: "Chill Post",
    subtitle: "24hで消える、今夜のお誘い",
    hint: "投稿フィード & 投稿フォームはここに入ります",
  },
  message: {
    title: "Messages",
    subtitle: "マッチした相手とチル相談",
    hint: "チャット一覧はここに入ります",
  },
  mypage: {
    title: "My Page",
    subtitle: "あなたのバイブスをキュレーション",
    hint: "プロフィール / 趣味タグ / 支払い設定はここに入ります",
  },
};

export default function App() {
  const [activeTab, setActiveTab] = useState("discover");
  const screen = SCREEN_COPY[activeTab];

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#05050a] text-slate-100">
      {/* Ambient neon glow background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -left-24 h-80 w-80 rounded-full bg-fuchsia-600/20 blur-3xl" />
        <div className="absolute top-1/3 -right-20 h-96 w-96 rounded-full bg-purple-600/25 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-violet-500/15 blur-3xl" />
      </div>

      {/* Phone-shaped container (centered on desktop) */}
      <div className="relative mx-auto flex min-h-screen w-full max-w-md flex-col">
        {/* Header */}
        <header className="flex items-center justify-between px-6 pt-8 pb-4">
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-500 via-purple-500 to-violet-600 shadow-[0_0_20px_rgba(168,85,247,0.55)]">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div className="leading-tight">
              <p className="text-base font-bold tracking-wide text-white">
                ChillPost
              </p>
              <p className="text-[10px] uppercase tracking-[0.25em] text-purple-300/80">
                20s only
              </p>
            </div>
          </div>
          <span className="rounded-full border border-purple-500/40 bg-purple-500/10 px-3 py-1 text-[10px] font-medium uppercase tracking-widest text-purple-200">
            beta
          </span>
        </header>

        {/* Main screen area */}
        <main className="flex flex-1 flex-col px-6 pb-32 pt-4">
          <div className="mb-6">
            <h1 className="bg-gradient-to-r from-fuchsia-300 via-purple-300 to-violet-200 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent">
              {screen.title}
            </h1>
            <p className="mt-1 text-sm text-slate-400">{screen.subtitle}</p>
          </div>

          {/* Empty state placeholder card */}
          <div className="relative flex flex-1 items-center justify-center rounded-3xl border border-purple-500/20 bg-gradient-to-b from-white/[0.04] to-white/[0.01] p-8 backdrop-blur-sm">
            <div className="pointer-events-none absolute inset-0 rounded-3xl shadow-[inset_0_0_40px_rgba(168,85,247,0.12)]" />
            <div className="relative flex flex-col items-center text-center">
              <div className="mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-purple-500/10 ring-1 ring-purple-400/30">
                <Sparkles className="h-7 w-7 text-purple-300" />
              </div>
              <p className="text-sm font-medium text-slate-200">
                {screen.title} 画面
              </p>
              <p className="mt-1 max-w-[16rem] text-xs leading-relaxed text-slate-500">
                {screen.hint}
              </p>
            </div>
          </div>
        </main>

        {/* Bottom navigation */}
        <nav className="fixed bottom-0 left-1/2 z-20 w-full max-w-md -translate-x-1/2 px-4 pb-5">
          <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/60 px-2 py-2 shadow-[0_10px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl">
            {TABS.map(({ id, label, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`relative flex flex-1 flex-col items-center gap-1 rounded-xl px-2 py-2 transition-all duration-200 ${
                    isActive
                      ? "bg-gradient-to-br from-fuchsia-500/20 to-purple-600/20"
                      : "hover:bg-white/5"
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 transition-colors ${
                      isActive ? "text-fuchsia-300" : "text-slate-500"
                    }`}
                    strokeWidth={isActive ? 2.4 : 2}
                  />
                  <span
                    className={`text-[10px] font-medium transition-colors ${
                      isActive ? "text-fuchsia-200" : "text-slate-500"
                    }`}
                  >
                    {label}
                  </span>
                  {isActive && (
                    <span className="absolute -top-0.5 h-1 w-8 rounded-full bg-gradient-to-r from-fuchsia-400 to-purple-500 shadow-[0_0_10px_rgba(217,70,239,0.8)]" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}

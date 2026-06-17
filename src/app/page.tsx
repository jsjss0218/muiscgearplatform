import GearCard from "@/components/GearCard";
import { getGear } from "@/lib/gear";
import { isSupabaseConfigured } from "@/utils/supabase/config";

export default async function Home() {
  const { items, source } = await getGear();

  return (
    <div className="flex flex-1 flex-col bg-zinc-50 font-sans dark:bg-black">
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-16">
        <header className="flex flex-col gap-3">
          <span className="text-sm font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            Music Gear Platform
          </span>
          <h1 className="text-4xl font-bold tracking-tight text-black dark:text-zinc-50">
            중고/신품 음악 장비 마켓플레이스
          </h1>
          <p className="max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
            기타, 마이크, 신디사이저, 드럼까지 — 뮤지션을 위한 장비를
            사고팔 수 있는 플랫폼입니다.
          </p>

          <div className="mt-2 flex items-center gap-2 text-sm">
            <span
              className={`inline-block h-2.5 w-2.5 rounded-full ${
                isSupabaseConfigured ? "bg-green-500" : "bg-amber-500"
              }`}
            />
            <span className="text-zinc-600 dark:text-zinc-400">
              {isSupabaseConfigured
                ? "Supabase 연결됨"
                : "Supabase 미설정 (.env.local 설정 시 DB 연동)"}
              {" · "}데이터 소스: <code className="font-mono">{source}</code>
            </span>
          </div>
        </header>

        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((gear) => (
            <GearCard key={gear.id} gear={gear} />
          ))}
        </section>
      </main>
    </div>
  );
}

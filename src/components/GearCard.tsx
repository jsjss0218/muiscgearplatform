"use client";

import { useState } from "react";
import type { Gear } from "@/lib/gear";

// 장비 한 건을 카드로 표시하고, 위시리스트 토글 상호작용을 제공한다.
export default function GearCard({ gear }: { gear: Gear }) {
  const [wished, setWished] = useState(false);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-black/10 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-white/15 dark:bg-zinc-900">
      <div className="flex items-start justify-between gap-2">
        <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          {gear.category}
        </span>
        <button
          type="button"
          aria-label="위시리스트 토글"
          onClick={() => setWished((v) => !v)}
          className="text-xl leading-none transition-transform hover:scale-110"
        >
          {wished ? "❤️" : "🤍"}
        </button>
      </div>

      <div className="flex flex-col gap-1">
        <h3 className="text-lg font-semibold text-black dark:text-zinc-50">
          {gear.name}
        </h3>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{gear.brand}</p>
      </div>

      <div className="mt-auto flex items-center justify-between pt-2">
        <span className="text-xl font-bold text-black dark:text-zinc-50">
          ${gear.price.toLocaleString()}
        </span>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          {gear.condition}
        </span>
      </div>
    </div>
  );
}

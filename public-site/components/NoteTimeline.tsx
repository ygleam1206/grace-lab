"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import GlassCard from "@/components/GlassCard";

export interface TimelineNote {
  id: number;
  title: string;
  category: string;
  created_at: string;
}

type Mode = "day" | "month" | "year" | "category";

const MODES: { key: Mode; label: string }[] = [
  { key: "day", label: "日" },
  { key: "month", label: "月" },
  { key: "year", label: "年" },
  { key: "category", label: "分类" },
];

function parts(dateStr: string) {
  const raw = dateStr || "";
  const [y = "", m = "", d = ""] = raw.slice(0, 10).split("-");
  return { y, m, d, time: raw.slice(11, 16) };
}

// 分组维度：日 / 月 / 年 / 分类
function groupOf(mode: Mode, note: TimelineNote) {
  const { y, m, d } = parts(note.created_at);
  if (mode === "day") return { key: `d:${y}-${m}-${d}`, label: `${y}年${m}月${d}日` };
  if (mode === "month") return { key: `m:${y}-${m}`, label: `${y}年${m}月` };
  if (mode === "year") return { key: `y:${y}`, label: `${y}年` };
  const name = note.category || "未分类";
  return { key: `c:${name}`, label: name };
}

// 条目左侧的日期：日视图显示时刻，其余视图统一 MM–DD（组头已带年/分类）
function stampOf(mode: Mode, note: TimelineNote) {
  const { m, d, time } = parts(note.created_at);
  if (mode === "day") return time || `${m}–${d}`;
  return `${m}–${d}`;
}

export default function NoteTimeline({ notes }: { notes: TimelineNote[] }) {
  const [mode, setMode] = useState<Mode>("month");

  const groups = useMemo(() => {
    const sorted = [...notes].sort((a, b) =>
      (b.created_at || "").localeCompare(a.created_at || "")
    );
    const map = new Map<string, { label: string; items: TimelineNote[] }>();
    for (const note of sorted) {
      const { key, label } = groupOf(mode, note);
      const group = map.get(key) ?? { label, items: [] };
      group.items.push(note);
      map.set(key, group);
    }
    return [...map.values()];
  }, [notes, mode]);

  return (
    <div>
      {/* 维度切换：只到日/月/年/分类，不做周 */}
      <div className="mb-8 flex justify-center">
        <div className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 p-1 backdrop-blur-md">
          {MODES.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setMode(item.key)}
              className={`rounded-full px-4 py-1.5 text-sm transition-all ${
                mode === item.key
                  ? "bg-white/25 font-semibold text-white shadow-sm"
                  : "text-white/55 hover:bg-white/10 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="py-20 text-center text-white/50">还没有文章</div>
      ) : (
        <div className="space-y-5">
          {groups.map((group) => (
            <GlassCard key={group.label} className="!p-5 sm:!p-6">
              <div className="flex items-baseline gap-2.5">
                <h2 className="text-lg font-bold tracking-wide sm:text-xl">{group.label}</h2>
                <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
                <span className="text-xs text-white/45">{group.items.length} 篇文章</span>
              </div>

              <div className="relative mt-3">
                {/* 竖线整组画一条，条目之间才不会断掉 */}
                <span className="pointer-events-none absolute inset-y-0 left-[4.6rem] border-l border-dashed border-white/20" />
                {group.items.map((note) => (
                  <div key={note.id} className="flex items-baseline py-2">
                    <span className="w-[4.6rem] shrink-0 whitespace-nowrap pr-3 text-right text-[11px] tabular-nums text-white/45">
                      {stampOf(mode, note)}
                    </span>
                    <span className="relative w-4 shrink-0 self-stretch">
                      <span className="absolute -left-[3px] top-[15px] h-[5px] w-[5px] rounded-full bg-white/60" />
                    </span>
                    <div className="flex min-w-0 flex-1 items-baseline justify-between gap-3 pl-3">
                      <Link
                        href={`/notes/${note.id}`}
                        className="min-w-0 text-sm leading-relaxed text-white/80 transition-colors hover:text-white sm:text-[15px]"
                      >
                        {note.title}
                      </Link>
                      {mode !== "category" && note.category && (
                        <span className="shrink-0 text-[10px] text-white/35 sm:text-[11px]">
                          #{note.category}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}

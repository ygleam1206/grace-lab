"use client";

import { useEffect, useState } from "react";

const ENDPOINT = "https://busuanzi.ibruce.info/busuanzi";
const CACHE_PREFIX = "site-pv:";

// 不蒜子按 hostname 记账：localhost 是全世界的本地开发共用的一个"站点"，
// 数字会是千万级的汇总，本地不显示
function isLocalHost() {
  return /^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)$/.test(window.location.hostname);
}

// 不蒜子经常 502：把上次成功拿到的数字存下来，服务挂掉时继续显示旧值
function readCache(key: string): number | null {
  try {
    const raw = window.localStorage.getItem(key);
    const value = raw ? Number(raw) : NaN;
    return Number.isFinite(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

function writeCache(key: string, value: number) {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // 隐私模式下 localStorage 不可用，只是少一层兜底
  }
}

/**
 * 站点总访问量（不蒜子）。
 * 直接用它自己的 JSONP 接口取数，不再依赖 busuanzi.pure.mini.js 往 DOM 里写 ——
 * 那条路要先把数字塞进隐藏元素再读回来，首次访问脚本慢十几次秒时会彻底读不到。
 * 取数失败时回落到 localStorage 里的上次成功值，并用 ≈ 标记非实时。
 */
export default function SiteVisits({ className = "" }: { className?: string }) {
  const [pv, setPv] = useState<number | null>(null);
  const [cached, setCached] = useState<number | null>(null);
  const [stale, setStale] = useState(false);
  const [local, setLocal] = useState(false);

  useEffect(() => {
    if (isLocalHost()) {
      setLocal(true);
      return;
    }

    const cacheKey = CACHE_PREFIX + window.location.hostname;
    setCached(readCache(cacheKey));

    let cancelled = false;
    let script: HTMLScriptElement | null = null;
    let timer = 0;
    let attempt = 0;

    const cleanup = () => {
      if (script) {
        script.remove();
        script = null;
      }
      window.clearTimeout(timer);
    };

    const giveUp = () => {
      if (!cancelled) setStale(true);
    };

    const load = () => {
      attempt += 1;
      const name = `__bsz_${Date.now()}_${Math.floor(Math.random() * 1e6)}`;
      const retry = () => {
        cleanup();
        if (attempt < 3) load();
        else giveUp();
      };
      const done = (data?: { site_pv?: number }) => {
        if (cancelled) return;
        delete (window as unknown as Record<string, unknown>)[name];
        window.clearTimeout(timer);
        if (typeof data?.site_pv === "number" && data.site_pv > 0) {
          setPv(data.site_pv);
          setStale(false);
          setCached(data.site_pv);
          writeCache(cacheKey, data.site_pv);
        } else {
          retry();
        }
      };

      (window as unknown as Record<string, unknown>)[name] = done;

      script = document.createElement("script");
      script.src = `${ENDPOINT}?jsonpCallback=${name}`;
      script.async = true;
      script.onerror = () => {
        delete (window as unknown as Record<string, unknown>)[name];
        retry();
      };
      // 接口偶发不响应：8 秒没回调就再试，最多 3 次，之后回落到缓存值
      timer = window.setTimeout(() => {
        delete (window as unknown as Record<string, unknown>)[name];
        retry();
      }, 8000);
      document.head.appendChild(script);
    };

    load();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  const shown = pv ?? cached;
  const isStale = pv === null && cached !== null && stale;
  const text = local
    ? "本地"
    : shown === null
      ? "--"
      : `${isStale ? "≈ " : ""}${shown.toLocaleString("en-US")}`;

  return (
    <span
      className={className}
      title={
        local
          ? "本地预览不统计访问量"
          : isStale
            ? "不蒜子统计服务暂不可用，显示上次成功获取的访问量"
            : "站点总访问量（不蒜子统计）"
      }
    >
      {text}
    </span>
  );
}

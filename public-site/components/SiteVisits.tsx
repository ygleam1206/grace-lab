"use client";

import { useEffect, useState } from "react";

const ENDPOINT = "https://busuanzi.ibruce.info/busuanzi";

// 不蒜子按 hostname 记账：localhost 是全世界的本地开发共用的一个"站点"，
// 数字会是千万级的汇总，本地不显示
function isLocalHost() {
  return /^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)$/.test(window.location.hostname);
}

/**
 * 站点总访问量（不蒜子）。
 * 直接用它自己的 JSONP 接口取数，不再依赖 busuanzi.pure.mini.js 往 DOM 里写 ——
 * 那条路要先把数字塞进隐藏元素再读回来，首次访问脚本慢十几次秒时会彻底读不到。
 */
export default function SiteVisits({ className = "" }: { className?: string }) {
  const [pv, setPv] = useState("");
  const [local, setLocal] = useState(false);

  useEffect(() => {
    if (isLocalHost()) {
      setLocal(true);
      return;
    }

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

    const load = () => {
      attempt += 1;
      const name = `__bsz_${Date.now()}_${Math.floor(Math.random() * 1e6)}`;
      const done = (data?: { site_pv?: number }) => {
        if (cancelled) return;
        delete (window as unknown as Record<string, unknown>)[name];
        window.clearTimeout(timer);
        if (typeof data?.site_pv === "number") setPv(data.site_pv.toLocaleString("en-US"));
      };

      (window as unknown as Record<string, unknown>)[name] = done;

      script = document.createElement("script");
      script.src = `${ENDPOINT}?jsonpCallback=${name}`;
      script.async = true;
      script.onerror = () => {
        delete (window as unknown as Record<string, unknown>)[name];
        cleanup();
        if (attempt < 3) load();
      };
      // 接口偶发不响应：8 秒没回调就再试，最多 3 次，之后保持占位符
      timer = window.setTimeout(() => {
        delete (window as unknown as Record<string, unknown>)[name];
        cleanup();
        if (attempt < 3) load();
      }, 8000);
      document.head.appendChild(script);
    };

    load();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  return (
    <span className={className} title={local ? "本地预览不统计访问量" : "站点总访问量（不蒜子统计）"}>
      {local ? "本地" : pv || "--"}
    </span>
  );
}

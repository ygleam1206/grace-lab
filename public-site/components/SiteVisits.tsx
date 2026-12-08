"use client";

import { useEffect, useState } from "react";

// 不蒜子脚本（layout.tsx 注入）会把站点总 PV 写进这个 id 的元素
const PV_ID = "busuanzi_value_site_pv";

/**
 * 站点总访问量。
 * 数字由不蒜子脚本写进隐藏占位元素，这里取到后放进 state 再渲染：
 * 直接让 React 渲染这段文本的话，任何一次 re-render 都会把外部写入的数字覆盖回占位符。
 */
export default function SiteVisits({ className = "" }: { className?: string }) {
  const [pv, setPv] = useState("");
  const [local, setLocal] = useState(false);

  useEffect(() => {
    // 不蒜子按 hostname 记账：localhost 是所有本地开发共用的一个"站点"，
    // 数字会是千万级的全网汇总，本地直接不显示，免得看起来像假数据
    if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname)) {
      setLocal(true);
      return;
    }
    const read = () => {
      const text = document.getElementById(PV_ID)?.textContent?.trim() || "";
      if (!/^\d+$/.test(text)) return false;
      setPv(Number(text).toLocaleString("en-US"));
      return true;
    };
    if (read()) return;

    const timer = window.setInterval(() => {
      if (read()) window.clearInterval(timer);
    }, 600);
    // 不蒜子没响应就别一直轮询
    const stop = window.setTimeout(() => window.clearInterval(timer), 15000);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(stop);
    };
  }, []);

  return (
    <span className={className} title={local ? "本地预览不统计访问量" : "站点总访问量（不蒜子统计）"}>
      {/* 每页只能挂一个同名 id：不蒜子用 getElementById 只填第一个 */}
      <span id={PV_ID} className="hidden" aria-hidden />
      {local ? "本地" : pv || "--"}
    </span>
  );
}

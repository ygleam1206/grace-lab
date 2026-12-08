"use client";

import { useEffect, useRef } from "react";
import { siteConfig } from "../siteConfig";

/**
 * 文章底部留言区（giscus → 仓库 Discussions，读者用 GitHub 账号登录）。
 * siteConfig 里没填 repoId/categoryId 时整块不渲染，避免线上露出空壳。
 */
export default function Comments({ term }: { term: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const { repo, repoId, category, categoryId } = siteConfig.giscus;
  const ready = Boolean(repoId && categoryId);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !ready) return;
    // 客户端回退/前进再次进入同一篇时别重复挂载
    if (host.querySelector("iframe.giscus-frame")) return;

    const script = document.createElement("script");
    script.src = "https://giscus.app/client.js";
    script.async = true;
    script.crossOrigin = "anonymous";
    // 用 specific + term 绑定文章，站点以后换域名也不会丢评论
    script.setAttribute("data-repo", repo);
    script.setAttribute("data-repo-id", repoId);
    script.setAttribute("data-category", category);
    script.setAttribute("data-category-id", categoryId);
    script.setAttribute("data-mapping", "specific");
    script.setAttribute("data-term", term);
    script.setAttribute("data-strict", "0");
    script.setAttribute("data-reactions-enabled", "1");
    script.setAttribute("data-emit-metadata", "0");
    script.setAttribute("data-input-position", "top");
    script.setAttribute("data-theme", "transparent_dark");
    script.setAttribute("data-lang", "zh-CN");
    script.setAttribute("data-loading", "eager");
    host.appendChild(script);
  }, [ready, repo, repoId, category, categoryId, term]);

  if (!ready) return null;

  return (
    // 深色底：giscus 是深色主题，配浅玻璃卡会让它自己的文字发灰
    <div className="glass-dark p-5" style={{ background: "rgba(0, 0, 0, 0.38)" }}>
      <p className="mb-3 text-[11px] tracking-[0.3em] text-white/45">留言</p>
      <div ref={hostRef} className="giscus" />
    </div>
  );
}

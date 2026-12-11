"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Check, Copy, ExternalLink, Mail, MapPin, MessageCircle, X } from "lucide-react";

export interface SocialProfile {
  wechat_qr: string;
  github_url: string;
  email: string;
  location: string;
}

type Kind = "wechat" | "github" | "email" | "location";

// lucide 新版去掉了品牌图标，GitHub 的猫用官方 mark path 自绘
function GithubMark({ size = 24, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="currentColor" aria-hidden>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

const iconClass = "text-white/75 transition-all duration-500 group-hover:scale-0";

const ITEMS: { key: Kind; label: string; from: string; to: string; icon: ReactNode }[] = [
  { key: "wechat", label: "微信", from: "#5ee7a0", to: "#1f9d6b", icon: <MessageCircle size={24} className={iconClass} /> },
  { key: "github", label: "GitHub", from: "#a955ff", to: "#ea51ff", icon: <GithubMark size={23} className={iconClass} /> },
  { key: "email", label: "邮箱", from: "#56CCF2", to: "#2F80ED", icon: <Mail size={24} className={iconClass} /> },
  { key: "location", label: "位置", from: "#FF9966", to: "#FF5E62", icon: <MapPin size={24} className={iconClass} /> },
];

const pillBtn =
  "inline-flex items-center gap-1.5 rounded-full bg-white/20 px-4 py-2 text-sm transition-colors hover:bg-white/30";

export default function ProfileSocialMenu({
  data,
  uploadBase = "",
}: {
  data: SocialProfile;
  uploadBase?: string;
}) {
  const [open, setOpen] = useState<Kind | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!open) setCopied(false);
  }, [open]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(data.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // 剪贴板不可用时保持原样，用户仍可手动选中复制
    }
  };

  const current = ITEMS.find((item) => item.key === open);

  return (
    <>
      {/* 固定 276px 宽 + 不换行：展开时只在行内左右让位，不会折行。
          窄桌面（lg）靠左展开避免溢出视口，宽屏（xl+）对称居中 */}
      <ul className="flex w-[276px] max-w-full items-center justify-start gap-3 xl:justify-center">
        {ITEMS.map(({ key, label, from, to, icon }) => (
          <li
            key={key}
            style={{ "--gradient-from": from, "--gradient-to": to } as CSSProperties}
            className="group relative h-[60px] w-[60px] shrink-0 rounded-full bg-white/10 ring-1 ring-white/20 backdrop-blur transition-all duration-500 hover:ring-0 sm:hover:w-[176px] lg:hover:w-[140px] xl:hover:w-[176px]"
          >
            {/* hover 时铺上渐变底 */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-full bg-[linear-gradient(45deg,var(--gradient-from),var(--gradient-to))] opacity-0 transition-all duration-500 group-hover:opacity-100"
            />
            {/* 同色光晕 */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-[10px] -z-10 h-full rounded-full bg-[linear-gradient(45deg,var(--gradient-from),var(--gradient-to))] opacity-0 blur-[15px] transition-all duration-500 group-hover:opacity-50"
            />
            <button
              type="button"
              onClick={() => setOpen(key)}
              aria-label={label}
              className="relative z-10 flex h-full w-full cursor-pointer items-center justify-center"
            >
              {icon}
              <span className="absolute inset-0 flex items-center justify-center whitespace-nowrap text-sm font-medium uppercase tracking-wide text-white opacity-0 transition-all delay-150 duration-500 group-hover:opacity-100">
                {label}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {open && current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.label}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-6 backdrop-blur-sm"
          onClick={() => setOpen(null)}
        >
          <div
            className="glass relative max-h-[80vh] w-full max-w-sm overflow-y-auto p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(null)}
              aria-label="关闭"
              className="absolute right-4 top-4 text-white/45 transition-colors hover:text-white"
            >
              <X size={18} />
            </button>

            <p className="text-[11px] uppercase tracking-[0.3em] text-white/45">{current.label}</p>

            <div className="mt-4">
              {open === "wechat" &&
                (data.wechat_qr ? (
                  <div className="text-center">
                    <img
                      src={`${uploadBase}/uploads/${data.wechat_qr}`}
                      alt="微信二维码"
                      className="mx-auto w-full max-w-[240px] rounded-xl bg-white p-2"
                    />
                    <p className="mt-3 text-sm text-white/70">扫一扫，加我微信</p>
                  </div>
                ) : (
                  <p className="text-sm leading-6 text-white/55">
                    还没有上传微信二维码 —— 点右上角「编辑资料」上传。
                  </p>
                ))}

              {open === "github" &&
                (data.github_url ? (
                  <div>
                    <p className="break-all text-sm leading-6 text-white/70">{data.github_url}</p>
                    <a
                      href={data.github_url}
                      target="_blank"
                      rel="noreferrer"
                      className={`${pillBtn} mt-4`}
                    >
                      打开 GitHub 主页 <ExternalLink size={14} />
                    </a>
                  </div>
                ) : (
                  <p className="text-sm leading-6 text-white/55">
                    还没有填写 GitHub 主页 —— 点右上角「编辑资料」补充。
                  </p>
                ))}

              {open === "email" &&
                (data.email ? (
                  <div>
                    <p className="break-all font-mono text-sm text-white/80">{data.email}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button type="button" onClick={copyEmail} className={pillBtn}>
                        {copied ? <Check size={14} /> : <Copy size={14} />}
                        {copied ? "已复制" : "复制"}
                      </button>
                      <a href={`mailto:${data.email}`} className={pillBtn}>
                        <Mail size={14} /> 发邮件
                      </a>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm leading-6 text-white/55">
                    还没有填写邮箱 —— 点右上角「编辑资料」补充。
                  </p>
                ))}

              {open === "location" && (
                <div className="flex items-center gap-3">
                  <MapPin size={26} className="shrink-0 text-white/60" />
                  <p className="text-lg text-white/85">{data.location || "北京"}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

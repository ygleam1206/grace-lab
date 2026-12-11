import { remark } from "remark";
import html from "remark-html";
import gfm from "remark-gfm";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * 将 Markdown 字符串转换为 HTML
 */
export async function markdownToHtml(markdown: string): Promise<string> {
  const processor = remark().use(gfm as any).use(html as any);
  const result = await processor.process(markdown);
  return result.toString();
}

/**
 * 格式化文件大小
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

/**
 * 格式化时长（秒 → xh xm xs）
 */
export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const parts: string[] = [];
  if (h > 0) parts.push(`${h}h`);
  if (m > 0) parts.push(`${m}m`);
  parts.push(`${s}s`);
  return parts.join(" ");
}

/**
 * 去掉正文 HTML 标签，用于列表卡片的摘要回退
 */
export function stripHtml(html: string): string {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * 列表卡片（主站/静态站）的摘要：优先简介，没填则取正文纯文本前 maxLen 字
 */
export function previewOf(summary: string | undefined, content: string, maxLen = 120): string {
  const head = (summary || "").trim();
  const source = head || stripHtml(content || "");
  return source.slice(0, maxLen);
}

/**
 * 格式化日期
 */
export function formatDate(dateStr: string): string {
  // 库里存的是 "2026-11-18 08:18:41"，直接 new Date 在 Safari 会得到 Invalid Date
  const d = new Date(dateStr.replace(" ", "T"));
  if (Number.isNaN(d.getTime())) return dateStr.slice(0, 10);
  return d.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

/**
 * 获取今天的日期字符串 (YYYY-MM-DD)
 */
export function getTodayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

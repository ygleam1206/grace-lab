"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Loader2, Pencil, Quote, User } from "lucide-react";
import ProfileSocialMenu from "@/components/ProfileSocialMenu";

interface Profile {
  avatar: string;
  bio: string;
  signature: string;
  github_url: string;
  email: string;
  location: string;
  wechat_qr: string;
  updated_at?: string;
}

const BIO_HINT = "还没有写简介 —— 点右上角「编辑资料」写下关于你的一段话。";
const SIGNATURE_HINT = "写一句想挂在这里的话。";

export default function AboutPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  // 编辑态
  const [editing, setEditing] = useState(false);
  const [bioDraft, setBioDraft] = useState("");
  const [signatureDraft, setSignatureDraft] = useState("");
  const [githubDraft, setGithubDraft] = useState("");
  const [emailDraft, setEmailDraft] = useState("");
  const [locationDraft, setLocationDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [qrUploading, setQrUploading] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement | null>(null);
  const qrRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const profileRes = await fetch("/api/profile");
        const profileData = (await profileRes.json()) as Profile;
        setProfile(profileData);
        setBioDraft(profileData.bio || "");
        setSignatureDraft(profileData.signature || "");
        setGithubDraft(profileData.github_url || "");
        setEmailDraft(profileData.email || "");
        setLocationDraft(profileData.location || "");
      } catch {
        setError("资料加载失败，刷新试试");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const startEdit = () => {
    setBioDraft(profile?.bio || "");
    setSignatureDraft(profile?.signature || "");
    setGithubDraft(profile?.github_url || "");
    setEmailDraft(profile?.email || "");
    setLocationDraft(profile?.location || "");
    setError("");
    setEditing(true);
  };

  const cancelEdit = () => {
    setEditing(false);
    setError("");
  };

  const saveProfile = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bio: bioDraft,
          signature: signatureDraft,
          github_url: githubDraft.trim(),
          email: emailDraft.trim(),
          location: locationDraft.trim(),
        }),
      });
      if (!res.ok) throw new Error();
      setProfile((await res.json()) as Profile);
      setEditing(false);
    } catch {
      setError("保存失败，请重试");
    } finally {
      setSaving(false);
    }
  };

  const uploadAvatar = async (file: File) => {
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/profile/avatar", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "上传失败");
      setProfile((prev) => (prev ? { ...prev, avatar: data.avatar } : prev));
    } catch (e) {
      setError(e instanceof Error ? e.message : "头像上传失败");
    } finally {
      setUploading(false);
    }
  };

  const uploadWechat = async (file: File) => {
    setQrUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/profile/wechat", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "上传失败");
      setProfile((prev) => (prev ? { ...prev, wechat_qr: data.wechat_qr } : prev));
    } catch (e) {
      setError(e instanceof Error ? e.message : "二维码上传失败");
    } finally {
      setQrUploading(false);
    }
  };

  if (loading) {
    return <div className="text-center text-white/50 py-20">加载中...</div>;
  }

  const avatarUrl = profile?.avatar ? `/uploads/${profile.avatar}` : "";

  return (
    <div>
      {/* 标题 */}
      <div className="flex items-start justify-between gap-4 mt-4 mb-10">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold italic leading-tight">
          Welcome to My Blog！
        </h1>
        <div className="flex gap-2 shrink-0">
          {editing ? (
            <>
              <button
                onClick={saveProfile}
                disabled={saving}
                className="flex items-center gap-1.5 rounded-full bg-white/25 hover:bg-white/35 px-4 py-2 text-sm transition-all disabled:opacity-60"
              >
                {saving && <Loader2 size={14} className="animate-spin" />} 保存
              </button>
              <button
                onClick={cancelEdit}
                disabled={saving}
                className="rounded-full border border-white/25 hover:bg-white/10 px-4 py-2 text-sm transition-all"
              >
                取消
              </button>
            </>
          ) : (
            <button
              onClick={startEdit}
              className="flex items-center gap-1.5 rounded-full border border-white/30 hover:bg-white/10 px-4 py-2 text-sm transition-all"
            >
              <Pencil size={14} /> 编辑资料
            </button>
          )}
        </div>
      </div>

      {error && <p className="text-sm text-red-300 mb-6">{error}</p>}

      {/* 头像 + 简介 + 个性签名 */}
      <div className="grid gap-10 lg:gap-14 lg:grid-cols-[300px_minmax(0,1fr)] items-start">
        {/* 左列：头像 + 下方社交入口 */}
        <div className="flex flex-col items-center gap-8">
          {/* 圆形头像 */}
          <div className="relative w-[220px] h-[220px] sm:w-[260px] sm:h-[260px] lg:w-[300px] lg:h-[300px]">
            {/* 圆形头像（不用 .glass：它的 border-radius:16px 会盖掉 rounded-full） */}
            <div className="w-full h-full rounded-full overflow-hidden bg-white/15 backdrop-blur ring-1 ring-white/20">
              {avatarUrl ? (
                <img src={avatarUrl} alt="头像" className="w-full h-full object-cover" draggable={false} />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-white/35 gap-2">
                  <User size={48} strokeWidth={1.2} />
                  <span className="text-xs">还没有头像</span>
                </div>
              )}
            </div>

            {/* 上传入口：只在编辑态出现 */}
            {editing && (
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="absolute right-2 bottom-2 flex items-center gap-1.5 rounded-full bg-black/55 backdrop-blur px-3 py-2 text-xs hover:bg-black/70 transition-all disabled:opacity-70"
              >
                {uploading ? <Loader2 size={14} className="animate-spin" /> : <Camera size={14} />}
                {uploading ? "上传中" : "上传头像"}
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) uploadAvatar(file);
                e.target.value = "";
              }}
            />
          </div>

          {/* 社交入口：点微信出二维码，点 GitHub / 邮箱 / 位置出对应信息 */}
          <ProfileSocialMenu
            data={{
              wechat_qr: profile?.wechat_qr || "",
              github_url: profile?.github_url || "",
              email: profile?.email || "",
              location: profile?.location || "",
            }}
          />
        </div>

        {/* 右侧文字区 */}
        <div>
          {editing ? (
            <div className="border-l-2 border-white/30 pl-6">
              <textarea
                value={bioDraft}
                onChange={(e) => setBioDraft(e.target.value)}
                rows={9}
                placeholder={BIO_HINT}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white/85 leading-loose outline-none focus:border-white/35 resize-y"
              />
            </div>
          ) : (
            <div className="border-l-2 border-white/25 pl-6">
              <p className="text-white/80 leading-loose whitespace-pre-wrap text-[15px]">
                {profile?.bio || <span className="text-white/35">{BIO_HINT}</span>}
              </p>
            </div>
          )}

          {/* 个性签名（替换掉参考图里的社交图标区） */}
          <div className="glass mt-8 p-5 flex gap-4 items-start rounded-2xl">
            <Quote size={20} className="text-white/40 shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] tracking-[0.2em] text-white/40 uppercase"></p>
              {editing ? (
                <input
                  value={signatureDraft}
                  onChange={(e) => setSignatureDraft(e.target.value)}
                  placeholder={SIGNATURE_HINT}
                  className="mt-2 w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2 text-sm outline-none focus:border-white/35"
                />
              ) : (
                <p className="mt-1.5 text-[15px] italic text-white/75 leading-relaxed break-words">
                  {profile?.signature || <span className="not-italic text-white/35">{SIGNATURE_HINT}</span>}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 编辑态：联系方式（社交入口已移到头像下方） */}
      {editing && (
        <section className="mt-14">
          <div className="glass space-y-4 p-6">
            <p className="text-[11px] uppercase tracking-[0.3em] text-white/45">联系方式</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs text-white/55">
                GitHub 主页
                <input
                  value={githubDraft}
                  onChange={(e) => setGithubDraft(e.target.value)}
                  placeholder="https://github.com/yourname"
                  className="mt-1.5 w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2 text-sm text-white/85 outline-none focus:border-white/35"
                />
              </label>
              <label className="block text-xs text-white/55">
                邮箱
                <input
                  value={emailDraft}
                  onChange={(e) => setEmailDraft(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2 text-sm text-white/85 outline-none focus:border-white/35"
                />
              </label>
              <label className="block text-xs text-white/55">
                所在城市
                <input
                  value={locationDraft}
                  onChange={(e) => setLocationDraft(e.target.value)}
                  placeholder="北京"
                  className="mt-1.5 w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2 text-sm text-white/85 outline-none focus:border-white/35"
                />
              </label>
              <div className="text-xs text-white/55">
                微信二维码
                <div className="mt-1.5 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => qrRef.current?.click()}
                    disabled={qrUploading}
                    className="flex items-center gap-1.5 rounded-lg border border-white/20 px-3 py-2 text-xs hover:bg-white/10 transition-colors disabled:opacity-60"
                  >
                    {qrUploading ? <Loader2 size={14} className="animate-spin" /> : <Camera size={14} />}
                    {qrUploading ? "上传中" : profile?.wechat_qr ? "更换二维码" : "上传二维码"}
                  </button>
                  {profile?.wechat_qr && (
                    <img
                      src={`/uploads/${profile.wechat_qr}`}
                      alt="微信二维码"
                      className="h-10 w-10 rounded bg-white object-contain p-0.5"
                    />
                  )}
                </div>
                <input
                  ref={qrRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) uploadWechat(file);
                    e.target.value = "";
                  }}
                />
              </div>
            </div>
            <p className="text-[11px] text-white/35">
              GitHub / 邮箱 / 城市点右上角「保存」生效，二维码上传即刻生效。
            </p>
          </div>
        </section>
      )}
    </div>
  );
}

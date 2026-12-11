import type { Metadata } from "next";
import { Quote } from "lucide-react";
import profileData from "../profile.json";
import ProfileSocialMenu from "@/components/ProfileSocialMenu";

// 静态导出没有 API，图片必须手动加 basePath 前缀
const BASE_PATH = "/grace-lab";

interface Profile {
  avatar: string;
  bio: string;
  signature: string;
  github_url: string;
  email: string;
  location: string;
  wechat_qr: string;
}

const profile = profileData as Profile;

export const metadata: Metadata = {
  title: "About me | Grace's Blog",
  description: profile.bio || "个人知识库与学习管理系统",
};

export default function AboutPage() {
  return (
    <div>
      {/* 标题（静态站只读，没有编辑入口） */}
      <div className="mt-4 mb-10">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold italic leading-tight">
          Welcome to my Blog!
        </h1>
      </div>

      {/* 左列：头像 + 下方社交入口；右列：简介 + 个性签名 */}
      <div className="grid gap-10 lg:gap-14 lg:grid-cols-[300px_minmax(0,1fr)] items-start">
        <div className="flex flex-col items-center gap-8">
          {/* 圆形头像：没有上传头像时用首字母占位 */}
          <div className="relative w-[220px] h-[220px] sm:w-[260px] sm:h-[260px] lg:w-[300px] lg:h-[300px]">
            <div className="w-full h-full rounded-full overflow-hidden bg-white/15 backdrop-blur ring-1 ring-white/20">
              {profile.avatar ? (
                <img
                  src={`${BASE_PATH}/uploads/${profile.avatar}`}
                  alt="头像"
                  className="w-full h-full object-cover"
                  draggable={false}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-6xl font-bold italic text-white/30">
                  G
                </div>
              )}
            </div>
          </div>

          {/* 社交入口：点微信出二维码，点 GitHub / 邮箱 / 位置出对应信息 */}
          <ProfileSocialMenu
            uploadBase={BASE_PATH}
            data={{
              wechat_qr: profile.wechat_qr || "",
              github_url: profile.github_url || "",
              email: profile.email || "",
              location: profile.location || "",
            }}
          />
        </div>

        {/* 右侧文字区 */}
        <div>
          <div className="border-l-2 border-white/25 pl-6">
            <p className="text-white/80 leading-loose whitespace-pre-wrap text-[15px]">
              {profile.bio || "个人知识库与学习管理系统"}
            </p>
          </div>

          {/* 个性签名：没写就整块不显示，避免线上留一句占位话 */}
          {profile.signature && (
            <div className="glass mt-8 p-5 flex gap-4 items-start rounded-2xl">
              <Quote size={20} className="text-white/40 shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] tracking-[0.2em] text-white/40 uppercase"></p>
                <p className="mt-1.5 text-[15px] italic text-white/75 leading-relaxed break-words">
                  {profile.signature}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

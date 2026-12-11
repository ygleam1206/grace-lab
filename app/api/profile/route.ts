import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

interface ProfileRow {
  id: number;
  avatar: string;
  bio: string;
  signature: string;
  github_url: string;
  email: string;
  location: string;
  wechat_qr: string;
  updated_at: string;
}

function readProfile(): ProfileRow {
  const db = getDb();
  return db.prepare("SELECT * FROM profile WHERE id = 1").get() as ProfileRow;
}

// GET /api/profile — 读取个人资料（About 页）
export async function GET() {
  return NextResponse.json(readProfile());
}

// PUT /api/profile — 更新简介 / 签名 / 社交信息（只更新传了的字段）
export async function PUT(request: NextRequest) {
  const body = await request.json();
  const { bio, signature, github_url, email, location } = body ?? {};

  const patch: Record<string, string> = {};
  for (const [key, value] of Object.entries({ bio, signature, github_url, email, location })) {
    if (typeof value === "string") patch[key] = value;
  }
  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "没有需要更新的内容" }, { status: 400 });
  }

  const db = getDb();
  db.prepare(
    `UPDATE profile SET
       bio = COALESCE(?, bio),
       signature = COALESCE(?, signature),
       github_url = COALESCE(?, github_url),
       email = COALESCE(?, email),
       location = COALESCE(?, location),
       updated_at = CURRENT_TIMESTAMP
     WHERE id = 1`
  ).run(
    patch.bio ?? null,
    patch.signature ?? null,
    patch.github_url ?? null,
    patch.email ?? null,
    patch.location ?? null
  );

  return NextResponse.json(readProfile());
}

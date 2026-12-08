// 静态站配置（与主应用 siteConfig.ts 中对应的字段保持一致）

export const siteConfig = {
  // 网易云音乐单曲 ID（song?id= 后面的数字）
  musicSongId: "2160850755",

  // giscus 留言（数据落在仓库 Discussions）
  // repoId / categoryId 在 https://giscus.app 选好仓库后复制过来；
  // 留空时文章底部的留言区整块不渲染
  giscus: {
    repo: "ygleam1206/grace-lab",
    // 仓库 node_id（GitHub API 查得）
    repoId: "R_kgDOVCBm3Q",
    category: "Announcements",
    categoryId: "DIC_kwDOVCBm3c4DM-lU",
  },
};

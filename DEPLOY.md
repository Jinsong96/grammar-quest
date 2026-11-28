# 句型工坊 部署与线上同步指南

本应用为纯静态网页（零构建、零第三方 CDN 依赖），已适配 **GitHub Pages** 线上访问。

## 在线入口

- 学生端（iPad / 电脑通用）：`https://jinsong96.github.io/grammar-quest/`
- 教师端看板（默认口令 `2026`，可在 `js/config.js` 修改）：`https://jinsong96.github.io/grammar-quest/teacher.html`

---

## 两种线上课堂数据同步方式

### 方式一：零配置「线上同步码模式」（默认已开启）

适合学生在不同网络、不同城市线上课的场景，无需任何数据库或账号：

1. 学生打开网页输入姓名练习，点击右上角 **「提交」**（或关卡完成弹窗中的 **「提交数据」**），点击 **「复制同步码」**。
2. 学生将复制的一行同步码发送至线上课堂聊天区（Zoom / ClassIn / 腾讯会议 / 微信群）。
3. 老师打开 `teacher.html`，点击右上角 **「导入同步码」**，整段粘贴课堂聊天记录后点击 **「识别并导入」**，系统会自动解析所有 `GQ1:...` 同步码并去重汇总至进度表、高频错题与展签作品墙。

### 方式二：升级「云端自动实时同步」（约 3 分钟，学生无需复制粘贴）

如需学生在 iPad 上每做一题即自动出现在教师看板：

1. 登录 [https://supabase.com](https://supabase.com) 创建 Free Tier 新项目（区域建议选 Tokyo 或 Singapore）。
2. 在左侧 **SQL Editor** 运行本目录的 `supabase-setup.sql`。
3. 在 **Project Settings → API** 复制 **Project URL** 与 **anon public key**，填入 `js/config.js` 的 `supabaseUrl` 和 `supabaseAnonKey`，推送更新到 GitHub 即可。

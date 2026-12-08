# 访问统计配置指南（GA4 / Umami）

本项目已在 `src/app/layout.tsx` 预留了 **Google Analytics 4 (GA4)** 与 **Umami Cloud** 的接入位，部署到 Cloudflare Pages 时只需填写环境变量即可生效，无需再修改代码。

## 方案 A：Umami Cloud（推荐，轻量、免费、国内访问稳定）

1. 注册并登录 [Umami Cloud](https://cloud.umami.is/)，添加网站 `dinosaur-encyclopedia.pages.dev`。
2. 复制生成的 **Website ID**（一串 UUID）。
3. 在 Cloudflare Pages 项目 → **Settings → Environment variables** 中新增：
   - `NEXT_PUBLIC_UMAMI_WEBSITE_ID` = 你的 Website ID
   - （可选，仅自建 Umami 时需要）`NEXT_PUBLIC_UMAMI_SCRIPT_URL` = 你的脚本地址，默认使用 `https://cloud.umami.is/script.js`
4. 重新部署一次即可在 Umami 后台查看实时访客、页面浏览量、热门词条与来源国家。

## 方案 B：Google Analytics 4 (GA4)

1. 登录 [Google Analytics](https://analytics.google.com/)，新建媒体资源与网站数据流。
2. 复制 **衡量 ID**（格式为 `G-XXXXXXXXXX`）。
3. 在 Cloudflare Pages 项目 → **Settings → Environment variables** 中新增：
   - `NEXT_PUBLIC_GA_ID` = `G-XXXXXXXXXX`
4. 重新部署一次即可在 GA4 后台查看访问统计。

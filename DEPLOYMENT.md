# 部署 + SEO 指南（ANTRATA 工具箱）

呢個網站係純前端（React + Vite SPA），冇後端、冇資料庫，所有工具喺瀏覽器運行，
所以部署好簡單：build 出靜態檔案，放上 Cloudflare Pages（免費）就得。

## ⚠️ 上線前必須改嘅 placeholder

- **`VITE_SITE_URL`**：而家未定正式 domain，程式入面嘅 fallback 係
  `https://antrata-tools.pages.dev`（見 `frontend/src/config/tools-meta.json`
  嘅 `fallbackSiteUrl` 同 `frontend/.env.example`）。**正式上線前一定要設定
  `VITE_SITE_URL` 做真 domain**，否則 canonical URL、`sitemap.xml`、
  `robots.txt`、OpenGraph 連結全部會指向 placeholder。build 時如果冇設定，
  prerender script 會印 warning 提你。
- **OG image**：`frontend/public/og-image.svg` 係 SVG。Facebook / X / WhatsApp
  等平台對 SVG OG image 支援唔一致，**建議之後匯出一張 1200×630 PNG**
  放 `frontend/public/og-image.png`，再改 `tools-meta.json` 嘅 `ogImage`
  做 `/og-image.png`。

## 1. 部署去 Cloudflare Pages

1. 登入 [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages**
   → **Create** → **Pages** → **Connect to Git**，揀 GitHub repo
   `tool_site_2026`（第一次要授權 Cloudflare GitHub App）。
2. Build 設定：
   - **Production branch**：`main`
   - **Build command**：`cd frontend && npm ci && npm run build`
   - **Build output directory**：`frontend/dist`
   - **Root directory**：留空（repo 根目錄）
3. **Environment variables**（Production 同 Preview 都加）：
   - `VITE_SITE_URL` = 你嘅正式網址，例如 `https://tools.example.com`
     （未有 domain 前可以先用 Pages 俾你嘅 `https://<project>.pages.dev`，
     之後改返再 redeploy）
4. **Save and Deploy**。之後每次 push 去 `main` 會自動部署；開 PR 會自動有
   Preview URL。
5. 部署完檢查：首頁、一個工具頁（例如 `/tools/merge-pdf`）、
   `/sitemap.xml`、`/robots.txt` 都開到；直接 refresh 工具頁唔會 404
   （prerender 檔案 + `public/_redirects` SPA fallback 處理）。

### 自訂 domain + DNS

1. 先喺 Cloudflare 買 domain，或者將已有 domain 嘅 nameserver 轉去
   Cloudflare（DNS 託管喺 Cloudflare 最順，Pages 會自動加紀錄同 SSL）。
2. Pages project → **Custom domains** → **Set up a domain**，輸入 domain
   （例如 `tools.example.com` 或 apex `example.com`），跟指示確認。
3. 等 SSL 證書簽發（通常幾分鐘）。之後將 `VITE_SITE_URL` 改做
   `https://<你嘅 domain>`，重新部署一次，等 canonical / sitemap 更新。
4. 建議同時加 `www` 子域名並 redirect 去主 domain（Pages Custom domains
   加埋 `www`，或者用 Redirect Rules），避免兩個版本俾 Google 當重複內容。

## 2. SEO 已經做咗啲乜

- **每頁獨立 title / meta description / canonical / OpenGraph / Twitter tags**：
  工具頁由 registry（`frontend/src/config/tools-meta.json`）自動生成；
  runtime 由 `useSeo` hook 處理，build 時由 prerender 寫入靜態 HTML。
- **Build-time prerender**：`npm run build` 會跑 `frontend/scripts/prerender.mjs`，
  為首頁、17 個工具頁、About / Contact / Privacy 各生成
  `dist/<route>/index.html`，入面有正確 meta、JSON-LD，同埋俾爬蟲／冇 JS
  訪客睇嘅靜態內容（標題、簡介、工具連結），React 載入後會取代。
  呢個唔係完整 SSR，但對工具站嚟講足夠俾 Google 索引每頁主題。
- **JSON-LD 結構化數據**：首頁 `WebSite`，工具頁 `SoftwareApplication`
  （免費、Web 平台），footer 頁 `WebPage`。
- **`sitemap.xml` / `robots.txt`**：build 時自動生成（21 條 URL），
  網址跟 `VITE_SITE_URL`。
- **404 頁 `noindex`**，唔會俾 Google 索引錯誤網址。
- **安全同快取 headers**：`frontend/public/_headers`（nosniff、Referrer-Policy、
  X-Frame-Options、Permissions-Policy；`/assets/*` 長快取、HTML no-cache）。
  **暫時冇加 CSP**：MUI/emotion 要 inline styles、pdfjs 要 worker、
  下載用 blob URL，嚴格 CSP 好易整壞功能；日後想加可以由呢個候選開始逐項測試：
  `default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self' blob:; script-src 'self' https://cdnjs.buymeacoffee.com`
  （Buy Me a Coffee widget 已加入，CSP 仲要放行佢嘅 frame/connect domain；加 analytics / AdSense 後要再放寬對應 domain，測試晒 PDF 工具同 widget 先好上線）。
- **`site.webmanifest`**：PWA 基本資料（名稱、主題色、icon）。

加新工具時：喺 `tools-meta.json` 加一項（同平時加 page / route 一樣），
SEO、sitemap、prerender 會自動跟，唔使另外改。

- **三語介面（en / 繁體中文 / 简体中文）**：右上角切換，runtime title/meta
  會跟所選語言；但 build-time prerender 同 sitemap 暫時只有繁體中文
  （預設語言），未有 `/en/`、`/zh-hans/` 路由。日後做多語 SEO 時，
  要加語言前綴路由、hreflang 同每種語言嘅 sitemap / prerender。

## 3. Google Search Console + Bing

1. 去 [Google Search Console](https://search.google.com/search-console)，
   **Add property** → 揀 **Domain**（要加 DNS TXT 紀錄驗證，一次過包所有
   子域名，最推薦）或者 **URL prefix**（用 HTML file / meta tag 驗證）。
2. 驗證後 → **Sitemaps** → 提交 `sitemap.xml`。
3. 用 **URL Inspection** 抽查首頁同幾個工具頁，確認 Google 讀到正確
   title / description，冇「已爬取但未索引」嘅異常（新站索引需時幾日至幾星期）。
4. [Bing Webmaster Tools](https://www.bing.com/webmasters) 可以直接 import
   Search Console 資料，同樣提交 sitemap。Bing 亦係 DuckDuckGo / ChatGPT
   搜尋等嘅資料來源之一，值得做。
5. 之後定期睇 Search Console 嘅查詢字詞，邊啲工具有人搜尋就加強嗰頁內容
   （加使用說明、FAQ），呢個係工具站 SEO 最有效嘅增長方式。

## 4. Analytics（可選，私隱優先）

- 推薦 **Cloudflare Web Analytics**：免費、唔用 cookies、唔追蹤個人，
  喺 Cloudflare Dashboard → **Analytics & Logs → Web Analytics** 開通，
  將佢俾嘅 script 加去 `frontend/index.html`（或者 Pages 一鍵注入）。
- ⚠️ **加任何 analytics 之前，必須先更新網站嘅隱私權政策頁**
  （`frontend/src/pages/footer/PrivacyPolicy.tsx`），說明用咩工具、收集咩資料。
  而家政策寫明「冇 analytics」，唔更新就加會同政策矛盾。

## 5. AdSense 準備清單（日後想靠廣告賺錢先需要）

- [ ] 有自訂 domain（用 `*.pages.dev` 申請通常唔批），網站內容完整、
      運作正常一段時間，先好申請
- [ ] About / Contact / Privacy Policy 頁齊全（已具備；Contact 要有真實
      聯絡方法）
- [ ] 申請前先更新 Privacy Policy，說明會用 Google AdSense / cookies
      做廣告（同 analytics 一樣，唔好同現有政策矛盾）；可能需要加
      cookie 同意橫額（視乎訪客地區）
- [ ] 批核後加 `ads.txt` 去 `frontend/public/ads.txt`（內容由 AdSense
      後台提供，格式例如 `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`），
      重新部署後開 `https://<domain>/ads.txt` 確認
- [ ] 廣告位唔好遮住工具操作區；工具站用戶嚟做任務，廣告太煩會趕客，
      亦可能違反 AdSense 政策（誤撳設計）

## 6. 本地預覽 prerender 結果

```bash
cd frontend
npm run build                 # tsc + vite build + prerender
npm run preview               # 預覽 dist（包括 prerender 頁面）
# 或者直接睇檔案：
cat dist/tools/merge-pdf/index.html   # 應該有該工具嘅 title/meta/JSON-LD
cat dist/sitemap.xml
cat dist/robots.txt
```

想用真 domain 試 build：`VITE_SITE_URL=https://tools.example.com npm run build`。

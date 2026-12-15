# ANTRATA 工具箱 — 免費線上工具

一個免費、免註冊嘅線上工具網站。所有工具都喺瀏覽器入面運行，檔案唔會上傳去任何伺服器。

支援三種語言：**English / 繁體中文 / 简体中文**，右上角地球圖示切換，選擇會記喺瀏覽器（localStorage `language`）；首次到訪會按瀏覽器語言自動揀。

## 工具一覽

### PDF 工具
- **合併 PDF**（Merge PDF）：多個 PDF 合併成一個，可調整次序
- **分割 PDF**（Split PDF）：提取指定頁數，或逐頁分割打包 ZIP
- **壓縮 PDF**（Compress PDF）：無損重新打包，或圖片壓縮模式
- **旋轉 PDF**（Rotate PDF）：90° / 180° / 270°，可指定頁數範圍
- **整理頁面**（Organize PDF）：預覽縮圖、調次序、刪除頁面
- **圖片轉 PDF**（Images to PDF）：JPG / PNG 等圖片轉 PDF
- **PDF 轉圖片**（PDF to Images）：逐頁轉 PNG / JPG，可打包 ZIP
- **提取文字**（Extract Text）：抽出 PDF 內文，可複製或下載 .txt
- **PDF 轉 Word**（PDF to Word）：文字版轉換做 .docx（排版同圖片唔保留）
- **加頁碼**（Add Page Numbers）：位置、起始頁碼、格式可選
- **加浮水印**（Watermark）：文字浮水印，透明度同大小可調

### 文字工具
- **字數統計**（Word Counter）：字元、中文字、英文單字、句子、段落、閱讀時間

### 計算工具
- **單位計算機**（Unit Converter）：長度、重量、溫度、面積、體積、速度、時間、數據容量

### 開發工具
- **二維碼生成**（QR Code Generator）：文字／網址、Wi-Fi、電郵、電話、SMS，可下載 PNG / SVG
- **Base64 編碼 / 解碼**（Base64 Encode & Decode）：文字（UTF-8）同檔案，支援 URL-safe
- **URL 編碼 / 解碼**（URL Encode & Decode）：encodeURIComponent / encodeURI，並拆解網址同 query 參數
- **JSON 視覺化**（JSON Crack）：樹狀圖同節點圖、格式化、壓縮、搜尋

## 技術棧

同 [blog_site_2026](https://github.com/Andy-Tam/blog_site_2026) 一致：React 19 + MUI 9 + react-router-dom 7 + Vite 8 + TypeScript，oxlint 做 lint，vitest 做單元測試。PDF 處理用 pdf-lib 同 pdfjs-dist，二維碼生成用 qrcode，全部喺前端完成。目前共 17 個工具。

目前**冇後端**：所有工具都係 client-side。如果日後有工具真係需要伺服器處理（例如 OCR、Office 檔案轉換），會再考慮加 NestJS 後端，並會先更新私隱政策。

## 開發

```bash
cd frontend
npm install
npm run dev      # 開發伺服器
npm run lint     # oxlint
npm run test     # vitest 單元測試
npm run build    # tsc -b && vite build + SEO prerender（sitemap/robots/per-route HTML）
npm run preview  # 預覽 build 結果
```

## 私隱

- 所有檔案只會喺你嘅瀏覽器處理，唔會上傳、唔會儲存
- 唔需要註冊，本站本身唔用 cookies，使用免 cookie 嘅 Cloudflare Web Analytics 睇彙總流量（Buy Me a Coffee 支持 widget 可能設定佢自己嘅 cookies，詳情見隱私權政策）
- localStorage 只儲存主題偏好（亮色 / 暗色）同語言偏好

詳情見網站嘅「隱私權政策」頁面。

## 部署

部署去 Cloudflare Pages、自訂 domain、Search Console、analytics 同 AdSense 準備，見 [DEPLOYMENT.md](DEPLOYMENT.md)。

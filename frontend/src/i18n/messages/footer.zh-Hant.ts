import type { footerEn } from "./footer.en";

export const footerZhHant = {
  "about.subtitle": "歡迎來到 {site}，一個免費、免註冊嘅線上工具網站。",
  "about.heading1": "關於本站",
  "about.body1": "{site}提供日常用得著嘅小工具：合併、分割、壓縮、旋轉 PDF，圖片同 PDF 互轉，提取文字，加頁碼同浮水印，仲有字數統計同單位計算機。唔需要安裝軟件，打開網頁就可以用。",
  "about.heading2": "檔案唔會上傳",
  "about.body2": "所有工具都喺你嘅瀏覽器入面運行，檔案唔會傳送去任何伺服器，處理完即刻俾你下載。就算係公司文件、私人合約，都可以安心使用。詳情可以睇隱私權政策。",
  "contact.subtitle": "有問題、建議，或者想加新工具？歡迎聯絡。",
  "contact.body": "本站暫時未提供聯絡電郵。如果你發現工具出錯、有功能建議，或者想提出新工具嘅想法，可以去 GitHub repo 開 issue，我哋會喺嗰度跟進。",
  "contact.githubIssues": "GitHub Issues",
  "privacy.lastUpdated": "最後更新：2026 年 12 月 13 日",
  "privacy.files.heading": "檔案處理",
  "privacy.files.body": "本站所有工具（包括 PDF 合併、分割、壓縮、轉換等）都喺你嘅瀏覽器入面運行。你揀選嘅檔案唔會上傳去任何伺服器，唔會被儲存，亦唔會傳送俾任何第三方。處理完成之後，結果檔案會直接由你嘅瀏覽器下載；關閉頁面之後，檔案資料就會消失。",
  "privacy.account.heading": "帳戶與個人資料",
  "privacy.account.body": "本站唔需要註冊或登入，唔會收集姓名、電郵或者任何個人資料。",
  "privacy.cookies.heading": "Cookies 與追蹤",
  "privacy.cookies.body": "本站唔使用 cookies，冇加入任何 analytics 或追蹤工具。瀏覽器 localStorage 只會儲存你嘅主題偏好（亮色／暗色模式）同語言偏好，唔包含任何個人資料，你可以隨時喺瀏覽器設定入面清除。",
  "privacy.changes.heading": "政策變更",
  "privacy.changes.body": "如果日後本站加入需要伺服器處理嘅功能或者 analytics，會先更新呢一頁，說明收集咩資料同用途，先至會啟用。",
} satisfies Record<keyof typeof footerEn, string>;

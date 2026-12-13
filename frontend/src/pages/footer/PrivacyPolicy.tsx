import { Box, Typography } from "@mui/material";
import { locale } from "../../config/locale";
import PageLayout from "../../components/PageLayout";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="h5" component="h2" sx={{ mb: 1.5 }}>
        {title}
      </Typography>
      <Typography variant="body1" sx={{ lineHeight: 1.8, color: "text.secondary" }}>
        {children}
      </Typography>
    </Box>
  );
}

export default function PrivacyPolicy() {
  return (
    <PageLayout
      title={locale.footer.privacy}
      subtitle="最後更新：2026 年 12 月 13 日"
      paper
    >
      <Section title="檔案處理">
        本站所有工具（包括 PDF 合併、分割、壓縮、轉換等）都喺你嘅瀏覽器入面運行。你揀選嘅檔案唔會上傳去任何伺服器，唔會被儲存，亦唔會傳送俾任何第三方。處理完成之後，結果檔案會直接由你嘅瀏覽器下載；關閉頁面之後，檔案資料就會消失。
      </Section>
      <Section title="帳戶與個人資料">
        本站唔需要註冊或登入，唔會收集姓名、電郵或者任何個人資料。
      </Section>
      <Section title="Cookies 與追蹤">
        本站唔使用 cookies，冇加入任何 analytics 或追蹤工具。瀏覽器 localStorage
        只會儲存你嘅主題偏好（亮色／暗色模式），唔包含任何個人資料，你可以隨時喺瀏覽器設定入面清除。
      </Section>
      <Section title="政策變更">
        如果日後本站加入需要伺服器處理嘅功能或者 analytics，會先更新呢一頁，說明收集咩資料同用途，先至會啟用。
      </Section>
    </PageLayout>
  );
}

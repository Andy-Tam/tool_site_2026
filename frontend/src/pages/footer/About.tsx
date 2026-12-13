import { Link as RouterLink } from "react-router-dom";
import { Box, Button, Typography } from "@mui/material";
import { locale } from "../../config/locale";
import PageLayout from "../../components/PageLayout";

export default function About() {
  return (
    <PageLayout
      title={locale.footer.about}
      subtitle="歡迎來到 ANTRATA 工具箱，一個免費、免註冊嘅線上工具網站。"
      paper
    >
      <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
        關於本站
      </Typography>
      <Typography variant="body1" sx={{ lineHeight: 1.8, mb: 3, color: "text.secondary" }}>
        ANTRATA 工具箱提供日常用得著嘅小工具：合併、分割、壓縮、旋轉 PDF，圖片同 PDF
        互轉，提取文字，加頁碼同浮水印，仲有字數統計同單位計算機。唔需要安裝軟件，打開網頁就可以用。
      </Typography>
      <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
        檔案唔會上傳
      </Typography>
      <Typography variant="body1" sx={{ lineHeight: 1.8, mb: 3, color: "text.secondary" }}>
        所有工具都喺你嘅瀏覽器入面運行，檔案唔會傳送去任何伺服器，處理完即刻俾你下載。就算係公司文件、私人合約，都可以安心使用。詳情可以睇隱私權政策。
      </Typography>
      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
        <Button variant="outlined" component={RouterLink} to="/">
          {locale.nav.backHome}
        </Button>
        <Button variant="text" component={RouterLink} to="/privacy">
          {locale.footer.privacy}
        </Button>
      </Box>
    </PageLayout>
  );
}

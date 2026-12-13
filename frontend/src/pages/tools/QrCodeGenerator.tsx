import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Slider,
  Switch,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import QRCode from "qrcode";
import { locale } from "../../config/locale";
import ToolPageShell from "../../components/ToolPageShell";
import { downloadBlob } from "../../utils/download";
import {
  buildEmailPayload,
  buildSmsPayload,
  buildTelPayload,
  buildWifiPayload,
  type WifiEncryption,
} from "../../utils/qr-payload";

type ContentType = "text" | "wifi" | "email" | "tel" | "sms";
type ErrorLevel = "L" | "M" | "Q" | "H";

const SIZES = [256, 512, 1024];

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const valid = /^#[0-9a-fA-F]{6}$/.test(value);
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
      <Box
        component="input"
        type="color"
        aria-label={label}
        value={valid ? value : "#000000"}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
        sx={{
          width: 44,
          height: 44,
          p: 0.5,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          bgcolor: "transparent",
          cursor: "pointer",
        }}
      />
      <TextField
        label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        error={!valid}
        helperText={valid ? undefined : "格式：#RRGGBB"}
        size="small"
        sx={{ width: 150 }}
      />
    </Box>
  );
}

export default function QrCodeGenerator() {
  const [contentType, setContentType] = useState<ContentType>("text");
  const [text, setText] = useState("https://example.com");
  const [ssid, setSsid] = useState("");
  const [wifiPassword, setWifiPassword] = useState("");
  const [encryption, setEncryption] = useState<WifiEncryption>("WPA");
  const [hidden, setHidden] = useState(false);
  const [emailTo, setEmailTo] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [phone, setPhone] = useState("");
  const [smsNumber, setSmsNumber] = useState("");
  const [smsMessage, setSmsMessage] = useState("");

  const [size, setSize] = useState(512);
  const [errorLevel, setErrorLevel] = useState<ErrorLevel>("M");
  const [foreground, setForeground] = useState("#000000");
  const [background, setBackground] = useState("#ffffff");
  const [margin, setMargin] = useState(2);

  const [qrResult, setQrResult] = useState<{
    key: string;
    url: string | null;
    error: string | null;
  }>({ key: "", url: null, error: null });
  const [copied, setCopied] = useState(false);

  const payload = useMemo(() => {
    switch (contentType) {
      case "wifi":
        return buildWifiPayload({ ssid, password: wifiPassword, encryption, hidden });
      case "email":
        return buildEmailPayload({ to: emailTo, subject: emailSubject, body: emailBody });
      case "tel":
        return buildTelPayload(phone);
      case "sms":
        return buildSmsPayload({ number: smsNumber, message: smsMessage });
      default:
        return text;
    }
  }, [
    contentType,
    text,
    ssid,
    wifiPassword,
    encryption,
    hidden,
    emailTo,
    emailSubject,
    emailBody,
    phone,
    smsNumber,
    smsMessage,
  ]);

  const payloadEmpty =
    payload.trim() === "" ||
    (contentType === "wifi" && ssid.trim() === "") ||
    (contentType === "email" && emailTo.trim() === "") ||
    (contentType === "tel" && phone.trim() === "") ||
    (contentType === "sms" && smsNumber.trim() === "");

  const colorsValid =
    /^#[0-9a-fA-F]{6}$/.test(foreground) && /^#[0-9a-fA-F]{6}$/.test(background);

  const options = useMemo(
    () => ({
      width: size,
      margin,
      errorCorrectionLevel: errorLevel,
      color: { dark: foreground, light: background },
    }),
    [size, margin, errorLevel, foreground, background],
  );

  const qrKey = payloadEmpty || !colorsValid ? "" : `${payload}|${JSON.stringify(options)}`;
  const preview = qrResult.key === qrKey && qrKey !== "" ? qrResult.url : null;
  const qrError = qrResult.key === qrKey && qrKey !== "" ? qrResult.error : null;

  useEffect(() => {
    if (qrKey === "") return;
    let cancelled = false;
    QRCode.toDataURL(payload, options)
      .then((url) => {
        if (!cancelled) setQrResult({ key: qrKey, url, error: null });
      })
      .catch(() => {
        if (!cancelled) {
          setQrResult({
            key: qrKey,
            url: null,
            error: "內容太長，無法生成二維碼。請縮短內容，或者降低錯誤修正等級。",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [qrKey, payload, options]);

  const downloadPng = async () => {
    const url = await QRCode.toDataURL(payload, options);
    const blob = await (await fetch(url)).blob();
    downloadBlob(blob, "qr-code.png");
  };

  const downloadSvg = async () => {
    const svg = await QRCode.toString(payload, { ...options, type: "svg" });
    downloadBlob(new Blob([svg], { type: "image/svg+xml" }), "qr-code.svg");
  };

  const copyPayload = async () => {
    await navigator.clipboard.writeText(payload);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <ToolPageShell toolId="qr-code" error={qrError}>
      <Tabs
        value={contentType}
        onChange={(_, v: ContentType) => setContentType(v)}
        variant="scrollable"
        scrollButtons="auto"
        aria-label="二維碼內容類型"
        sx={{ mb: 3 }}
      >
        <Tab value="text" label="文字 / 網址" />
        <Tab value="wifi" label="Wi-Fi" />
        <Tab value="email" label="電郵" />
        <Tab value="tel" label="電話" />
        <Tab value="sms" label="SMS" />
      </Tabs>

      <Box sx={{ display: "grid", gap: 2 }}>
        {contentType === "text" && (
          <TextField
            label="文字或網址"
            value={text}
            onChange={(e) => setText(e.target.value)}
            multiline
            minRows={3}
            fullWidth
            autoFocus
          />
        )}
        {contentType === "wifi" && (
          <>
            <TextField label="Wi-Fi 名稱 (SSID)" value={ssid} onChange={(e) => setSsid(e.target.value)} fullWidth autoFocus />
            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", alignItems: "center" }}>
              <FormControl sx={{ minWidth: 160 }}>
                <InputLabel id="wifi-encryption-label">加密方式</InputLabel>
                <Select
                  labelId="wifi-encryption-label"
                  label="加密方式"
                  value={encryption}
                  onChange={(e) => setEncryption(e.target.value as WifiEncryption)}
                >
                  <MenuItem value="WPA">WPA / WPA2</MenuItem>
                  <MenuItem value="WEP">WEP</MenuItem>
                  <MenuItem value="nopass">無密碼</MenuItem>
                </Select>
              </FormControl>
              <FormControlLabel
                control={<Switch checked={hidden} onChange={(e) => setHidden(e.target.checked)} />}
                label="隱藏網絡"
              />
            </Box>
            {encryption !== "nopass" && (
              <TextField
                label="Wi-Fi 密碼"
                value={wifiPassword}
                onChange={(e) => setWifiPassword(e.target.value)}
                fullWidth
              />
            )}
            <Alert severity="warning" variant="outlined">
              Wi-Fi 二維碼入面包含密碼原文，任何人掃描到都可以連接。請只分享俾信任嘅人。
            </Alert>
          </>
        )}
        {contentType === "email" && (
          <>
            <TextField label="收件人電郵" type="email" value={emailTo} onChange={(e) => setEmailTo(e.target.value)} fullWidth autoFocus />
            <TextField label="主旨（可選）" value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} fullWidth />
            <TextField label="內容（可選）" value={emailBody} onChange={(e) => setEmailBody(e.target.value)} multiline minRows={3} fullWidth />
          </>
        )}
        {contentType === "tel" && (
          <TextField
            label="電話號碼"
            type="tel"
            placeholder="+852 9123 4567"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            fullWidth
            autoFocus
          />
        )}
        {contentType === "sms" && (
          <>
            <TextField
              label="電話號碼"
              type="tel"
              placeholder="+852 9123 4567"
              value={smsNumber}
              onChange={(e) => setSmsNumber(e.target.value)}
              fullWidth
              autoFocus
            />
            <TextField label="訊息內容（可選）" value={smsMessage} onChange={(e) => setSmsMessage(e.target.value)} multiline minRows={3} fullWidth />
          </>
        )}
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
          gap: 3,
          mt: 4,
          alignItems: "start",
        }}
      >
        <Box sx={{ display: "grid", gap: 2.5 }}>
          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
            <FormControl sx={{ minWidth: 140 }}>
              <InputLabel id="qr-size-label">圖片大小</InputLabel>
              <Select
                labelId="qr-size-label"
                label="圖片大小"
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
              >
                {SIZES.map((s) => (
                  <MenuItem key={s} value={s}>
                    {s} × {s} px
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl sx={{ minWidth: 170 }}>
              <InputLabel id="qr-level-label">錯誤修正等級</InputLabel>
              <Select
                labelId="qr-level-label"
                label="錯誤修正等級"
                value={errorLevel}
                onChange={(e) => setErrorLevel(e.target.value as ErrorLevel)}
              >
                <MenuItem value="L">L（約 7%）</MenuItem>
                <MenuItem value="M">M（約 15%）</MenuItem>
                <MenuItem value="Q">Q（約 25%）</MenuItem>
                <MenuItem value="H">H（約 30%）</MenuItem>
              </Select>
            </FormControl>
          </Box>
          <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
            <ColorField label="前景色" value={foreground} onChange={setForeground} />
            <ColorField label="背景色" value={background} onChange={setBackground} />
          </Box>
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              邊距（quiet zone）：{margin}
            </Typography>
            <Slider
              value={margin}
              onChange={(_, v) => setMargin(v as number)}
              min={0}
              max={8}
              step={1}
              marks
              aria-label="邊距"
              sx={{ maxWidth: 320 }}
            />
          </Box>
          <TextField
            label="二維碼內容"
            value={payloadEmpty ? "" : payload}
            placeholder="填好上面資料後會顯示"
            multiline
            minRows={2}
            fullWidth
            slotProps={{ input: { readOnly: true } }}
          />
          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
            <Button variant="contained" disableElevation onClick={downloadPng} disabled={!preview}>
              下載 PNG
            </Button>
            <Button variant="outlined" onClick={downloadSvg} disabled={!preview}>
              下載 SVG
            </Button>
            <Button variant="outlined" onClick={copyPayload} disabled={payloadEmpty}>
              {copied ? locale.common.copied : `${locale.common.copy}內容`}
            </Button>
          </Box>
        </Box>

        <Box sx={{ textAlign: "center" }}>
          {preview ? (
            <Box
              component="img"
              src={preview}
              alt="二維碼預覽"
              sx={{
                width: "100%",
                maxWidth: 320,
                aspectRatio: "1",
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 2,
              }}
            />
          ) : (
            <Box
              sx={{
                width: "100%",
                maxWidth: 320,
                aspectRatio: "1",
                mx: "auto",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "2px dashed",
                borderColor: "divider",
                borderRadius: 2,
                color: "text.secondary",
                p: 3,
              }}
            >
              <Typography variant="body2">
                {payloadEmpty ? "輸入內容後即時預覽" : "無法生成預覽"}
              </Typography>
            </Box>
          )}
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
            掃描前請確保前景同背景對比足夠
          </Typography>
        </Box>
      </Box>
    </ToolPageShell>
  );
}

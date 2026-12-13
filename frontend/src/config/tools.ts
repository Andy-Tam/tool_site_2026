export type ToolCategory = "pdf" | "text" | "calculator" | "dev";

export interface ToolInfo {
  id: string;
  /** Route path, e.g. "/tools/merge-pdf" */
  path: string;
  name: string;
  nameEn: string;
  description: string;
  category: ToolCategory;
  keywords: string;
  icon: string;
}

export const categoryLabels: Record<ToolCategory, string> = {
  pdf: "PDF 工具",
  text: "文字工具",
  calculator: "計算工具",
  dev: "開發工具",
};

export const tools: ToolInfo[] = [
  {
    id: "merge-pdf",
    path: "/tools/merge-pdf",
    name: "合併 PDF",
    nameEn: "Merge PDF",
    description: "將多個 PDF 合併成一個檔案，可以自由調整次序。",
    category: "pdf",
    keywords: "merge combine join 合併 結合 多個",
    icon: "merge",
  },
  {
    id: "split-pdf",
    path: "/tools/split-pdf",
    name: "分割 PDF",
    nameEn: "Split PDF",
    description: "提取指定頁數，或者將每一頁分割成獨立 PDF 打包下載。",
    category: "pdf",
    keywords: "split extract pages 分割 提取 拆分 頁數",
    icon: "split",
  },
  {
    id: "compress-pdf",
    path: "/tools/compress-pdf",
    name: "壓縮 PDF",
    nameEn: "Compress PDF",
    description: "縮小 PDF 檔案大小：無損重新打包，或者圖片壓縮模式。",
    category: "pdf",
    keywords: "compress shrink reduce size 壓縮 縮小 檔案大小",
    icon: "compress",
  },
  {
    id: "rotate-pdf",
    path: "/tools/rotate-pdf",
    name: "旋轉 PDF",
    nameEn: "Rotate PDF",
    description: "將 PDF 頁面旋轉 90°、180° 或 270°，可指定頁數範圍。",
    category: "pdf",
    keywords: "rotate turn 旋轉 轉向 方向",
    icon: "rotate",
  },
  {
    id: "organize-pdf",
    path: "/tools/organize-pdf",
    name: "整理頁面",
    nameEn: "Organize PDF",
    description: "預覽每一頁縮圖，重新排序或者刪除唔需要嘅頁面。",
    category: "pdf",
    keywords: "organize reorder delete pages 整理 排序 刪除頁面",
    icon: "organize",
  },
  {
    id: "images-to-pdf",
    path: "/tools/images-to-pdf",
    name: "圖片轉 PDF",
    nameEn: "Images to PDF",
    description: "將 JPG、PNG 等圖片轉成 PDF，可揀貼合圖片或者 A4 頁面。",
    category: "pdf",
    keywords: "image jpg png to pdf 圖片 照片 轉換",
    icon: "image",
  },
  {
    id: "pdf-to-images",
    path: "/tools/pdf-to-images",
    name: "PDF 轉圖片",
    nameEn: "PDF to Images",
    description: "將 PDF 每一頁轉成 PNG 或 JPG 圖片，可打包 ZIP 下載。",
    category: "pdf",
    keywords: "pdf to image jpg png convert 轉圖片 截圖",
    icon: "images",
  },
  {
    id: "extract-text",
    path: "/tools/extract-text",
    name: "提取文字",
    nameEn: "Extract Text",
    description: "抽出 PDF 入面嘅文字內容，可以複製或者下載做 .txt。",
    category: "pdf",
    keywords: "extract text txt 提取 文字 內文",
    icon: "text",
  },
  {
    id: "pdf-to-word",
    path: "/tools/pdf-to-word",
    name: "PDF 轉 Word",
    nameEn: "PDF to Word",
    description: "將 PDF 文字轉成 Word 文件（.docx），排版同圖片唔保留。",
    category: "pdf",
    keywords: "pdf to word docx convert 轉換 文件",
    icon: "word",
  },
  {
    id: "page-numbers",
    path: "/tools/page-numbers",
    name: "加頁碼",
    nameEn: "Add Page Numbers",
    description: "為 PDF 每一頁加上頁碼，位置、起始號碼同格式都可揀。",
    category: "pdf",
    keywords: "page numbers numbering 頁碼 編號",
    icon: "numbers",
  },
  {
    id: "watermark",
    path: "/tools/watermark",
    name: "加浮水印",
    nameEn: "Watermark",
    description: "為 PDF 加上斜向文字浮水印，透明度同大小可以調整。",
    category: "pdf",
    keywords: "watermark stamp 浮水印 水印",
    icon: "watermark",
  },
  {
    id: "word-counter",
    path: "/tools/word-counter",
    name: "字數統計",
    nameEn: "Word Counter",
    description: "即時統計字元、中文字、英文單字、句子、段落同閱讀時間。",
    category: "text",
    keywords: "word counter count characters 字數 統計 字元 單字",
    icon: "counter",
  },
  {
    id: "unit-converter",
    path: "/tools/unit-converter",
    name: "單位計算機",
    nameEn: "Unit Converter",
    description: "長度、重量、溫度、面積、體積、速度、時間、數據容量換算。",
    category: "calculator",
    keywords: "unit converter convert 單位 換算 計算機 長度 重量 溫度",
    icon: "units",
  },
  {
    id: "qr-code",
    path: "/tools/qr-code",
    name: "二維碼生成",
    nameEn: "QR Code Generator",
    description: "生成文字、網址、Wi-Fi、電郵、電話、SMS 二維碼，可下載 PNG / SVG。",
    category: "dev",
    keywords: "qr code qrcode generate 二維碼 生成 wifi",
    icon: "qr",
  },
  {
    id: "base64",
    path: "/tools/base64",
    name: "Base64 編碼 / 解碼",
    nameEn: "Base64 Encode & Decode",
    description: "文字同檔案嘅 Base64 編碼、解碼，支援 UTF-8 中文同 URL-safe。",
    category: "dev",
    keywords: "base64 encode decode 編碼 解碼 轉換",
    icon: "base64",
  },
  {
    id: "url-encode",
    path: "/tools/url-encode",
    name: "URL 編碼 / 解碼",
    nameEn: "URL Encode & Decode",
    description: "URL encode / decode，並拆解網址嘅 protocol、host 同 query 參數。",
    category: "dev",
    keywords: "url encode decode encodeURIComponent 編碼 解碼 網址",
    icon: "url",
  },
  {
    id: "json-crack",
    path: "/tools/json-crack",
    name: "JSON 視覺化",
    nameEn: "JSON Crack",
    description: "將 JSON 變成樹狀圖同節點圖，格式化、壓縮、搜尋一目了然。",
    category: "dev",
    keywords: "json crack viewer visualizer format tree graph 格式化 視覺化",
    icon: "json",
  },

];

export function findTool(id: string): ToolInfo {
  const tool = tools.find((t) => t.id === id);
  if (!tool) throw new Error(`Unknown tool: ${id}`);
  return tool;
}
import { lazy } from "react";
import { Route, Routes } from "react-router-dom";
import HomePage from "../pages/HomePage";
import NotFound from "../pages/NotFound";
import About from "../pages/footer/About";
import Contact from "../pages/footer/Contact";
import PrivacyPolicy from "../pages/footer/PrivacyPolicy";
import Seo from "../components/Seo";

// Tool pages are lazy-loaded so pdf-lib / pdfjs-dist stay out of the
// homepage bundle.
const UnitConverter = lazy(() => import("../pages/tools/UnitConverter"));
const WordCounter = lazy(() => import("../pages/tools/WordCounter"));
const MergePdf = lazy(() => import("../pages/tools/pdf/MergePdf"));
const SplitPdf = lazy(() => import("../pages/tools/pdf/SplitPdf"));
const CompressPdf = lazy(() => import("../pages/tools/pdf/CompressPdf"));
const RotatePdf = lazy(() => import("../pages/tools/pdf/RotatePdf"));
const OrganizePdf = lazy(() => import("../pages/tools/pdf/OrganizePdf"));
const ImagesToPdf = lazy(() => import("../pages/tools/pdf/ImagesToPdf"));
const PdfToImages = lazy(() => import("../pages/tools/pdf/PdfToImages"));
const ExtractText = lazy(() => import("../pages/tools/pdf/ExtractText"));
const PdfToWord = lazy(() => import("../pages/tools/pdf/PdfToWord"));
const PageNumbers = lazy(() => import("../pages/tools/pdf/PageNumbers"));
const Watermark = lazy(() => import("../pages/tools/pdf/Watermark"));
const QrCodeGenerator = lazy(() => import("../pages/tools/QrCodeGenerator"));
const Base64Tool = lazy(() => import("../pages/tools/Base64Tool"));
const UrlTool = lazy(() => import("../pages/tools/UrlTool"));
const JsonCrack = lazy(() => import("../pages/tools/JsonCrack"));

export default function Router() {
  const config: Record<
    string,
    {
      path: string;
      pages: Record<
        string,
        { path?: string; element?: React.JSX.Element; enable: boolean }
      >;
    }
  > = {
    tools: {
      path: "tools",
      pages: {
        unitConverter: {
          path: "unit-converter",
          element: <UnitConverter />,
          enable: true,
        },
        wordCounter: {
          path: "word-counter",
          element: <WordCounter />,
          enable: true,
        },
        mergePdf: { path: "merge-pdf", element: <MergePdf />, enable: true },
        splitPdf: { path: "split-pdf", element: <SplitPdf />, enable: true },
        compressPdf: {
          path: "compress-pdf",
          element: <CompressPdf />,
          enable: true,
        },
        rotatePdf: {
          path: "rotate-pdf",
          element: <RotatePdf />,
          enable: true,
        },
        organizePdf: {
          path: "organize-pdf",
          element: <OrganizePdf />,
          enable: true,
        },
        imagesToPdf: {
          path: "images-to-pdf",
          element: <ImagesToPdf />,
          enable: true,
        },
        pdfToImages: {
          path: "pdf-to-images",
          element: <PdfToImages />,
          enable: true,
        },
        extractText: {
          path: "extract-text",
          element: <ExtractText />,
          enable: true,
        },
        pdfToWord: {
          path: "pdf-to-word",
          element: <PdfToWord />,
          enable: true,
        },
        pageNumbers: {
          path: "page-numbers",
          element: <PageNumbers />,
          enable: true,
        },
        watermark: { path: "watermark", element: <Watermark />, enable: true },
        qrCode: { path: "qr-code", element: <QrCodeGenerator />, enable: true },
        base64: { path: "base64", element: <Base64Tool />, enable: true },
        urlEncode: { path: "url-encode", element: <UrlTool />, enable: true },
        jsonCrack: { path: "json-crack", element: <JsonCrack />, enable: true },
      },
    },
    footer: {
      path: "",
      pages: {
        privacy: {
          path: "privacy",
          element: <PrivacyPolicy />,
          enable: true,
        },
        about: {
          path: "about",
          element: <About />,
          enable: true,
        },
        contact: {
          path: "contact",
          element: <Contact />,
          enable: true,
        },
      },
    },
  };
  return (
    <Routes>
      <Route path="/" element={<Seo path="/"><HomePage /></Seo>} />
      {Object.entries(config).map(([modKey, mod]) => {
        return Object.entries(mod.pages)
          .filter(([, modPage]) => modPage.enable)
          .map(([pageKey, modPage]) => (
            <Route
              key={`${modKey}-${pageKey}`}
              path={mod.path ? `${mod.path}/${modPage.path}` : modPage.path}
              element={
                <Seo
                  path={
                    mod.path
                      ? `/${mod.path}/${modPage.path}`
                      : `/${modPage.path}`
                  }
                >
                  {modPage.element}
                </Seo>
              }
            />
          ));
      })}
      <Route path="*" element={<Seo path="*"><NotFound /></Seo>} />
    </Routes>
  );
}

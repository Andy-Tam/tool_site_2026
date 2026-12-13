import type { ReactNode } from "react";
import { useSeo } from "../hooks/useSeo";

/** Route wrapper that applies SEO tags for `path` (see useSeo). */
export default function Seo({
  path,
  children,
}: {
  path: string;
  children: ReactNode;
}) {
  useSeo(path);
  return <>{children}</>;
}

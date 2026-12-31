import { createContext, useContext } from "react";

// The redesign preview lives at a private address: pranav-singh.dev/<code>.
// The code comes from REACT_APP_PREVIEW_CODE (.env.local here, project env on Vercel)
// because this repo is public. Without it, the route doesn't exist.
const code = (process.env.REACT_APP_PREVIEW_CODE || "").trim();
export const PREVIEW_PATH = code ? `/${code}` : null;

export const isPreviewPath = (pathname) =>
  !!PREVIEW_PATH && pathname.replace(/\/+$/, "") === PREVIEW_PATH;

// Inside any component: const preview = usePreview(); then branch on it.
// For CSS, scope rules under html.preview.
export const PreviewContext = createContext(false);
export const usePreview = () => useContext(PreviewContext);

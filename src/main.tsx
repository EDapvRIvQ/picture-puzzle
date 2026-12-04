import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { PuzzleSky } from "./components/PuzzleSky";
import { workerScriptUrl } from "./offline";
import { applyTheme, loadTheme } from "./themes";
import "./styles.css";

applyTheme(loadTheme());

function registerOfflineWorker(): void {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  window.addEventListener("load", () => {
    const script = workerScriptUrl(import.meta.env.BASE_URL, window.location.href);
    void navigator.serviceWorker.register(script).catch(() => undefined);
  });
}

registerOfflineWorker();

const root = document.getElementById("root");
if (!root) {
  throw new Error("Missing root");
}

createRoot(root).render(
  <StrictMode>
    <>
      <PuzzleSky />
      <App />
    </>
  </StrictMode>,
);

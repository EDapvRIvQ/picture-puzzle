import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { PuzzleSky } from "./components/PuzzleSky";
import { applyTheme, loadTheme } from "./themes";
import "./styles.css";

applyTheme(loadTheme());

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

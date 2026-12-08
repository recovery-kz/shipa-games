import { createRoot } from "react-dom/client";
import Game from "./game";
import "./game.css";

createRoot(document.getElementById("root")!).render(<Game />);

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

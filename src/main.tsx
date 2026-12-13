import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import Admin from "./Admin.tsx";
import { prefersReducedMotion } from "./lib/motion";

const isAdmin = location.pathname.replace(/\/$/, "") === "/admin";
if (!isAdmin && !prefersReducedMotion()) document.documentElement.classList.add("motion");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {isAdmin ? <Admin /> : <App />}
  </StrictMode>,
);

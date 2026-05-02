import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import brand from "./brand.config";

const r = document.documentElement.style;
r.setProperty("--primary",    brand.colors.primary);
r.setProperty("--ring",       brand.colors.ring);
r.setProperty("--accent",     brand.colors.accent);
r.setProperty("--secondary",  brand.colors.accent);
r.setProperty("--background", brand.colors.background);
r.setProperty("--border",     brand.colors.border);
r.setProperty("--input",      brand.colors.border);
r.setProperty("--card-border",brand.colors.border);

document.title = `${brand.appName} — Web App`;

createRoot(document.getElementById("root")!).render(<App />);

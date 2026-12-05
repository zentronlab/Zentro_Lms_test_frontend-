/* =============================================================================
 * FILE    : src/main.jsx  - entry point
 * CSS order matters (same as home.html):
 *   Font Awesome -> Skydash (+ Bootstrap 5.3) -> project theme style.css -> React additions
 * ========================================================================== */
import React from "react";
import ReactDOM from "react-dom/client";
import "./assets/vendor/fontawesome/css/all.min.css";
import "./assets/css/skydash.css";
import "./assets/css/style.css";
import "./assets/css/app.css";
import "./assets/css/ui.css";
import App from "./App.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

import React from "react";
import ReactDOM from "react-dom/client";
import PhotographyPage from "./Photography.jsx";
import { SiteHeader, SiteFooter } from "./Layout.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <div className="min-h-screen bg-earth-50 text-earth-900">
      <SiteHeader base="/" />
      <PhotographyPage />
      <SiteFooter />
    </div>
  </React.StrictMode>
);

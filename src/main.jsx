import React, {lazy, Suspense} from "react";
import {createRoot, hydrateRoot} from "react-dom/client";
import App from "./App.jsx";
import { isStaticSite, sitePath } from "./config/site.js";
import "./style.css";

const Admin = lazy(() => import("./Admin.jsx"));
const isAdmin = !isStaticSite && [sitePath("/admin"), sitePath("/admin/")]
  .includes(window.location.pathname);

const root = document.getElementById("root");
if (isStaticSite && root.dataset.prerendered === "true") {
  hydrateRoot(root, <App />);
} else {
  createRoot(root).render(
    <Suspense fallback={<p role="status">پاڼه چمتو کېږي… / Loading…</p>}>
      {isAdmin ? <Admin /> : <App />}
    </Suspense>,
  );
}

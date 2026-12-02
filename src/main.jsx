import React, {lazy, Suspense} from "react";
import {createRoot} from "react-dom/client";
import App from "./App.jsx";
import { isStaticSite, sitePath } from "./config/site.js";
import "./style.css";

const Admin = lazy(() => import("./Admin.jsx"));
const isAdmin = !isStaticSite && [sitePath("/admin"), sitePath("/admin/")]
  .includes(window.location.pathname);

createRoot(document.getElementById("root")).render(
  <Suspense fallback={<p role="status">پاڼه چمتو کېږي… / Loading…</p>}>
    {isAdmin ? <Admin /> : <App />}
  </Suspense>,
);

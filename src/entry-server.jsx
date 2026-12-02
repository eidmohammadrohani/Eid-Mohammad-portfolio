import React from "react";
import { renderToString } from "react-dom/server";
import App from "./App.jsx";

/** Render the same public page for visitors and crawlers at static build time. */
export function render() {
  return renderToString(<App />);
}

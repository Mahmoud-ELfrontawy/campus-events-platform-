import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import LocalizedApp from "./components/LocalizedApp";
import { CampusHubProvider } from "./context/CampusHubContext";
import "./i18n";
import "./utils/theme";
import "./index.css";


const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element was not found.");
}

createRoot(rootElement).render(
  <StrictMode>
    <BrowserRouter>
      <CampusHubProvider>
        <LocalizedApp />
      </CampusHubProvider>
    </BrowserRouter>
  </StrictMode>,
);

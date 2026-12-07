import { tr } from "../i18n";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import App from "../App";

export default function LocalizedApp() {
  useTranslation();
  useEffect(() => {
    document.title = tr("CampusHub · Campus events");
  });
  return <App />;
}

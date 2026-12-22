import "../styles/globals.css";
import React from "react";
import { Context } from "../components/context";
import { I18nProvider } from "../lib/i18n";
function MyApp({ Component, pageProps }) {
  return (
    <Context>
      <I18nProvider>
        <Component {...pageProps} />
      </I18nProvider>
    </Context>
  );
}

export default MyApp;

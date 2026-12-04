import { createContext, useContext, useState } from "react";

const LanguageContext = createContext({
  lang: "en",
  setLang: () => {},
  toggleLang: () => {},
  L: (en) => en,
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      return localStorage.getItem("camp_lang") === "km" ? "km" : "en";
    } catch {
      return "en";
    }
  });

  const setLang = (next) => {
    const val = next === "km" ? "km" : "en";
    setLangState(val);
    try {
      localStorage.setItem("camp_lang", val);
    } catch {
      // ignore storage errors
    }
  };

  const toggleLang = () => setLang(lang === "en" ? "km" : "en");

  const L = (en, km) => (lang === "km" && km ? km : en);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, L }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}

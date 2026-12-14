import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import strings from "./strings";

const LanguageContext = createContext(null);

export const useLang = () => useContext(LanguageContext);

function initialLang() {
    try {
        const saved = localStorage.getItem("kb-lang");
        if (saved === "en" || saved === "bn") return saved;
    } catch {
        // storage na thakle browser-er bhasha
    }
    return navigator.language?.startsWith("bn") ? "bn" : "en";
}

const LanguageProvider = ({ children }) => {
    const [lang, setLang] = useState(initialLang);

    useEffect(() => {
        document.documentElement.lang = lang;
        try {
            localStorage.setItem("kb-lang", lang);
        } catch {
            // ignore
        }
    }, [lang]);

    const value = useMemo(() => {
        const index = lang === "bn" ? 1 : 0;
        const locale = lang === "bn" ? "bn-BD" : "en-US";
        const num = (n) => n.toLocaleString(locale);
        const t = (key, vars = {}) =>
            (strings[key]?.[index] ?? key).replace(/\{(\w+)\}/g, (_, v) =>
                typeof vars[v] === "number" ? num(vars[v]) : vars[v]
            );
        // server/Firebase-er error code theke lekha
        const tError = (code) => t(strings[`err_${code}`] ? `err_${code}` : "err_unknown");
        return { lang, locale, t, tError, num, toggleLang: () => setLang((l) => (l === "bn" ? "en" : "bn")) };
    }, [lang]);

    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export default LanguageProvider;

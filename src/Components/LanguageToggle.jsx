import React from "react";
import { useLang } from "../i18n/LanguageProvider";

const LanguageToggle = ({ className = "" }) => {
    const { t, toggleLang } = useLang();

    return (
        <button type="button" onClick={toggleLang} className={`btn btn-ghost btn-sm px-2 ${className}`} aria-label={t("switchLanguage")} title={t("switchLanguage")}>
            {t("languageShort")}
        </button>
    );
};

export default LanguageToggle;

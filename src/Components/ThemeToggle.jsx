import React from "react";
import { useTheme } from "../Providers/ThemeProvider";
import Icon from "./Icon";
import { useLang } from "../i18n/LanguageProvider";

const ThemeToggle = ({ className = "" }) => {
    const { dark, toggle } = useTheme();

    const { t } = useLang();
    const label = t(dark ? "lightMode" : "darkMode");

    return (
        <button type="button" onClick={toggle} className={`btn btn-ghost btn-circle btn-sm ${className}`} aria-label={label} title={label}>
            <Icon name={dark ? "sun" : "moon"} />
        </button>
    );
};

export default ThemeToggle;

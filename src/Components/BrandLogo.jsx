import React from "react";
import { useLang } from "../i18n/LanguageProvider";
import LogoMark from "./LogoMark";

const BrandLogo = ({ className = "", tagline = false }) => {
    const { t } = useLang();

    return (
        <div className={`flex flex-col items-center gap-2 ${className}`}>
            <div className="flex items-center gap-3">
                <LogoMark className="w-12 h-12 md:w-16 md:h-16" />
                <span className="text-3xl md:text-5xl font-extrabold tracking-tight">
                    <span className="text-base-content">{t("brand1")}</span>
                    <span className="text-primary">{t("brand2")}</span>
                </span>
            </div>
            {tagline && <p className="opacity-70 text-sm md:text-base">{t("tagline")}</p>}
        </div>
    );
};

export default BrandLogo;

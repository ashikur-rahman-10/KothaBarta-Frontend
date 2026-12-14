import React from "react";
import { useLang } from "../i18n/LanguageProvider";
import useAuth from "../Hooks/useAuth";

const GoogleSignIn = () => {
    const { googleLogin } = useAuth();
    const { t } = useLang();

    return (
        <button type="button" onClick={googleLogin} className="btn btn-outline btn-primary w-full">
            {t("google")}
        </button>
    );
};

export default GoogleSignIn;

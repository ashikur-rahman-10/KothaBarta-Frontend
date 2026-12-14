import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import BrandLogo from "../../Components/BrandLogo";
import GoogleSignIn from "../../Components/GoogleSignIn";
import ThemeToggle from "../../Components/ThemeToggle";
import LanguageToggle from "../../Components/LanguageToggle";
import { useLang } from "../../i18n/LanguageProvider";
import Splash from "../../Components/Splash";
import useAuth from "../../Hooks/useAuth";

const Login = () => {
    const navigate = useNavigate();
    const { t, tError } = useLang();
    const location = useLocation();
    const { busy, fbUser, user, authError, login, resetPassword } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [info, setInfo] = useState("");

    useEffect(() => {
        if (fbUser && user) {
            navigate(location.state?.from || "/", { replace: true });
        }
    }, [fbUser, user, navigate, location.state]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!/^\S+@\S+\.\S+$/.test(email) || !password) return setInfo("fillAll");
        setInfo("");
        login(email, password);
    };

    const handleReset = async () => {
        if (!email) return setInfo("emailFirst");
        if (await resetPassword(email)) setInfo("resetSent");
    };

    return (
        <div className="min-h-dvh w-full auth-bg flex items-center justify-center flex-col py-12 px-4">
            {busy && <Splash overlay label={t("loggingIn")} />}
            <div className="absolute top-3 right-3 flex gap-1">
                <LanguageToggle />
                <ThemeToggle />
            </div>
            <div className="flex flex-col lg:flex-row max-w-5xl mx-auto justify-center gap-8 lg:gap-20 items-center w-full">
                <div className="lg:w-[500px] hidden lg:block">
                    <BrandLogo tagline className="w-full" />
                </div>
                <div className="w-full max-w-sm md:max-w-md lg:w-96">
                    <div className="p-6 md:p-10 bg-base-100 border border-base-300 rounded-2xl shadow-2xl space-y-4">
                        <BrandLogo className="lg:hidden" />
                        <h1 className="text-center text-2xl md:text-4xl text-primary">{t("welcome")}</h1>
                        <p className="text-center text-sm opacity-70 -mt-2">{t("welcomeSub")}</p>
                        {authError && (
                            <div role="alert" className="alert alert-error text-sm">
                                {tError(authError)}
                            </div>
                        )}
                        {info && <div className="alert text-sm">{t(info)}</div>}
                        <form noValidate onSubmit={handleSubmit} className="space-y-3">
                            <input type="email" required placeholder={t("email")} value={email} onChange={(e) => setEmail(e.target.value)} className="input input-bordered w-full" />
                            <input type="password" required placeholder={t("password")} value={password} onChange={(e) => setPassword(e.target.value)} className="input input-bordered w-full" />
                            <button className="btn btn-primary w-full">{t("login")}</button>
                        </form>
                        <button type="button" onClick={handleReset} className="link text-sm">
                            {t("forgot")}
                        </button>
                        <GoogleSignIn />
                        <p className="text-center text-sm">
                            {t("noAccount")} <Link to="/register" className="link link-primary">{t("register")}</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;

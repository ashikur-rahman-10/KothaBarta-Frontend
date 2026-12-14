import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BrandLogo from "../../Components/BrandLogo";
import GoogleSignIn from "../../Components/GoogleSignIn";
import ThemeToggle from "../../Components/ThemeToggle";
import LanguageToggle from "../../Components/LanguageToggle";
import { useLang } from "../../i18n/LanguageProvider";
import Splash from "../../Components/Splash";
import useAuth from "../../Hooks/useAuth";

const Register = () => {
    const navigate = useNavigate();
    const { t, tError } = useLang();
    const { busy: authBusy, fbUser, user, authError, register } = useAuth();
    const [form, setForm] = useState({ name: "", email: "", password: "" });
    const [busy, setBusy] = useState(false);
    const [invalid, setInvalid] = useState(false);

    useEffect(() => {
        if (fbUser && user && !busy) navigate("/", { replace: true });
    }, [fbUser, user, busy, navigate]);

    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        const bad = !form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email) || form.password.length < 6;
        setInvalid(bad);
        if (bad) return;
        setBusy(true);
        await register(form.name.trim(), form.email, form.password);
        setBusy(false);
    };

    return (
        <div className="min-h-dvh auth-bg flex items-center justify-center px-4 py-8">
            {(busy || authBusy) && <Splash overlay label={t("creatingAccount")} />}
            <div className="absolute top-3 right-3 flex gap-1">
                <LanguageToggle />
                <ThemeToggle />
            </div>
            <div className="w-full max-w-sm md:max-w-md p-6 md:p-10 bg-base-100 border border-base-300 rounded-2xl shadow-2xl space-y-4">
                <BrandLogo />
                <h1 className="text-center text-2xl text-primary">{t("register")}</h1>
                {invalid && <div role="alert" className="alert text-sm">{t("fillAll")}</div>}
                {authError && (
                    <div role="alert" className="alert alert-error text-sm">
                        {tError(authError)}
                    </div>
                )}
                <form noValidate onSubmit={handleSubmit} className="space-y-3">
                    <input name="name" required maxLength={60} placeholder={t("name")} value={form.name} onChange={change} className="input input-bordered w-full" />
                    <input name="email" type="email" required placeholder={t("email")} value={form.email} onChange={change} className="input input-bordered w-full" />
                    <input name="password" type="password" required minLength={6} placeholder={t("passwordMin")} value={form.password} onChange={change} className="input input-bordered w-full" />
                    <button disabled={busy} className="btn btn-primary w-full">{t("createAccount")}</button>
                </form>
                <GoogleSignIn />
                <p className="text-center text-sm">
                    {t("haveAccount")} <Link to="/login" className="link link-primary">{t("login")}</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;

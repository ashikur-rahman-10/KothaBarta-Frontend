import React, { createContext, useEffect, useState } from "react";
import {
    createUserWithEmailAndPassword,
    GoogleAuthProvider,
    onAuthStateChanged,
    sendPasswordResetEmail,
    signInWithEmailAndPassword,
    signInWithPopup,
    signOut,
    updateProfile,
} from "firebase/auth";
import { useLang } from "../i18n/LanguageProvider";
import { api } from "../lib/api";
import { auth } from "../lib/firebase";

export const AuthContext = createContext(null);

const AuthProvider = ({ children }) => {
    const [fbUser, setFbUser] = useState(null);
    const [user, setUser] = useState(null); // MongoDB profile
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState(""); // error code
    const [running, setRunning] = useState(false); // login/register chole
    const [syncing, setSyncing] = useState(false); // server-e profile ana hocche
    const { lang } = useLang();

    useEffect(() => {
        auth.languageCode = lang; // Google popup ar reset email-er bhasha
    }, [lang]);

    const syncProfile = async (name) => {
        try {
            setUser(await api("/users/me", { method: "POST", body: { name } }));
            setAuthError("");
        } catch (err) {
            setAuthError(err.message);
        }
    };

    useEffect(
        () =>
            onAuthStateChanged(auth, async (current) => {
                setFbUser(current);
                if (current) {
                    setSyncing(true);
                    await syncProfile();
                    setSyncing(false);
                } else setUser(null);
                setLoading(false);
            }),
        []
    );

    const run = async (action) => {
        setAuthError("");
        setRunning(true);
        try {
            await action();
            return true;
        } catch (err) {
            console.warn(err);
            setAuthError(err.code || err.message);
            return false;
        } finally {
            setRunning(false);
        }
    };

    const value = {
        fbUser,
        user,
        setUser,
        loading,
        busy: running || syncing,
        authError,
        googleLogin: () => run(() => signInWithPopup(auth, new GoogleAuthProvider())),
        login: (email, password) => run(() => signInWithEmailAndPassword(auth, email, password)),
        register: (name, email, password) =>
            run(async () => {
                const { user: created } = await createUserWithEmailAndPassword(auth, email, password);
                await updateProfile(created, { displayName: name });
                await syncProfile(name);
            }),
        resetPassword: (email) => run(() => sendPasswordResetEmail(auth, email)),
        logout: async () => {
            await window.caches?.delete("kb-images-v2").catch(() => {}); // shared computer-e chobi theke jabe na
            return signOut(auth);
        },
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;

import React, { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext(null);

export const useTheme = () => useContext(ThemeContext);

const ThemeProvider = ({ children }) => {
    const [dark, setDark] = useState(() => document.documentElement.dataset.theme === "kbdark");

    useEffect(() => {
        document.documentElement.dataset.theme = dark ? "kbdark" : "kblight";
        document.documentElement.style.colorScheme = dark ? "dark" : "light";
    }, [dark]);

    const toggle = () => {
        setDark(!dark);
        try {
            localStorage.setItem("kb-theme", !dark ? "dark" : "light");
        } catch {
            // private mode-e storage na thakle-o toggle cholbe
        }
    };

    return <ThemeContext.Provider value={{ dark, toggle }}>{children}</ThemeContext.Provider>;
};

export default ThemeProvider;

import React from "react";
import LogoMark from "./LogoMark";

// full-screen loading: app khulte ba login-er somoy
const Splash = ({ label = "", overlay = false }) => (
    <div
        role="status"
        aria-live="polite"
        className={`${overlay ? "fixed inset-0 z-[100] bg-base-100/90 backdrop-blur-sm anim-fade" : "min-h-dvh bg-base-100"} grid place-items-center`}
    >
        <div className="flex flex-col items-center gap-4">
            <LogoMark className="w-16 h-16 animate-pulse" />
            <span className="loading loading-dots loading-lg text-primary"></span>
            {label && <p className="text-sm opacity-70">{label}</p>}
        </div>
    </div>
);

export default Splash;

import React, { useId } from "react";

const LogoMark = ({ className = "w-12 h-12" }) => {
    // protita logo-r nijer gradient id, nahole hidden logo-r gradient pawa jay na (light mode-e shada card-e logo hariye jay)
    const gid = `kb-g-${useId().replace(/:/g, "")}`;
    return (
    <svg viewBox="0 0 128 128" className={className} aria-hidden="true">
        <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#7DCB77" />
                <stop offset="1" stopColor="#43A747" />
            </linearGradient>
        </defs>
        <rect x="4" y="4" width="120" height="120" rx="30" fill="#5DB85F" />
        <rect x="4" y="4" width="120" height="120" rx="30" fill={`url(#${gid})`} />
        <ellipse cx="80" cy="82" rx="27" ry="23" fill="#fff" opacity=".38" />
        <path d="M98 96l8 14-18-8z" fill="#fff" opacity=".38" />
        <ellipse cx="54" cy="58" rx="34" ry="28" fill="#fff" />
        <path d="M32 76l-6 20 26-14z" fill="#fff" />
        <g fill="#4DAF4F">
            <circle cx="41" cy="58" r="5.5" />
            <circle cx="54" cy="58" r="5.5" />
            <circle cx="67" cy="58" r="5.5" />
        </g>
        <g fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round">
            <path d="M88 22q12 2 16 14" />
            <path d="M85 32q6 1 8 8" />
        </g>
    </svg>
    );
};

export default LogoMark;

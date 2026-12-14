import React from "react";

// http(s):// ba www. diye shuru link; shesher , . ) ! ? bad
const URL_RE = /((?:https?:\/\/|www\.)[^\s<>"']+)/gi;

export function linkify(text) {
    return String(text)
        .split(URL_RE)
        .map((part, i) => {
            if (i % 2 === 0) return part;
            const trail = part.match(/[.,;:!?)\]}'"]+$/)?.[0] || "";
            const clean = trail ? part.slice(0, -trail.length) : part;
            const href = /^https?:\/\//i.test(clean) ? clean : `https://${clean}`;
            let ok = false;
            try {
                ok = ["http:", "https:"].includes(new URL(href).protocol);
            } catch {
                ok = false;
            }
            if (!ok) return part;
            return (
                <React.Fragment key={i}>
                    <a href={href} target="_blank" rel="noopener noreferrer nofollow" onClick={(e) => e.stopPropagation()} className="underline underline-offset-2 break-all font-medium">
                        {clean}
                    </a>
                    {trail}
                </React.Fragment>
            );
        });
}

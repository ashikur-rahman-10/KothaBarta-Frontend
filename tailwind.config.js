import daisyui from "daisyui";

const shared = { "--rounded-box": "1rem", "--rounded-btn": "0.75rem" };

export default {
    content: ["./index.html", "./src/**/*.{js,jsx}"],
    theme: { extend: {} },
    plugins: [daisyui],
    daisyui: {
        themes: [
            {
                kblight: {
                    ...shared,
                    primary: "#2A8C3A",
                    "primary-content": "#ffffff",
                    secondary: "#0e7490",
                    accent: "#0369a1",
                    neutral: "#2D2D2D",
                    "base-100": "#ffffff",
                    "base-200": "#F5F7FA",
                    "base-300": "#E1E6EC",
                    "base-content": "#2D2D2D",
                    info: "#0284c7",
                    error: "#dc2626",
                },
            },
            {
                kbdark: {
                    ...shared,
                    primary: "#6DBF67",
                    "primary-content": "#0b2412",
                    secondary: "#22d3ee",
                    accent: "#38bdf8",
                    neutral: "#2f373d",
                    "base-100": "#161a1d",
                    "base-200": "#1f2529",
                    "base-300": "#2f373d",
                    "base-content": "#e9edef",
                    info: "#38bdf8",
                    error: "#f87171",
                },
            },
        ],
    },
};

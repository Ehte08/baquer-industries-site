/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#da291c",
          hover: "#9d2211",
          active: "#b01e0a",
        },
        canvas: {
          DEFAULT: "#181818",
          elevated: "#303030",
          light: "#ffffff",
        },
        ink: "#ffffff",
        body: {
          DEFAULT: "#969696",
          strong: "#ffffff",
          "on-light": "#181818",
        },
        muted: {
          DEFAULT: "#666666",
          soft: "#8f8f8f",
        },
        hairline: {
          DEFAULT: "#303030",
          "on-light": "#d2d2d2",
          soft: "#ebebeb",
        },
        focus: "#f6e500",
        success: "#03904a",
        warning: "#f13a2c",
      },
      fontFamily: {
        sans: ["InterVariable", "Inter", "-apple-system", "system-ui", "sans-serif"],
      },
      fontSize: {
        // DESIGN.md type ladder
        "display-mega": ["80px", { lineHeight: "1.05", letterSpacing: "-1.6px", fontWeight: "500" }],
        "display-xl": ["56px", { lineHeight: "1.1", letterSpacing: "-1.12px", fontWeight: "500" }],
        "display-lg": ["36px", { lineHeight: "1.2", letterSpacing: "-0.36px", fontWeight: "500" }],
        "display-md": ["26px", { lineHeight: "1.5", letterSpacing: "0.195px", fontWeight: "500" }],
        "title-md": ["18px", { lineHeight: "1.2", fontWeight: "700" }],
        "title-sm": ["16px", { lineHeight: "1.4", letterSpacing: "0.08px", fontWeight: "500" }],
        "body-md": ["14px", { lineHeight: "1.5" }],
        "body-sm": ["13px", { lineHeight: "1.5" }],
        caption: ["12px", { lineHeight: "1.4" }],
        "caption-upper": ["11px", { lineHeight: "1.4", letterSpacing: "1.1px", fontWeight: "600" }],
        button: ["14px", { lineHeight: "1.0", letterSpacing: "1.4px", fontWeight: "700" }],
        "nav-link": ["13px", { lineHeight: "1.4", letterSpacing: "0.65px", fontWeight: "600" }],
        number: ["80px", { lineHeight: "1.0", letterSpacing: "-1.6px", fontWeight: "700" }],
      },
      spacing: {
        // DESIGN.md 8px ladder
        xxxs: "4px",
        xxs: "8px",
        xs: "16px",
        sm: "24px",
        md: "32px",
        lg: "48px",
        xl: "64px",
        xxl: "96px",
        super: "128px",
      },
      transitionTimingFunction: {
        cinema: "cubic-bezier(0.65, 0, 0.35, 1)",
        out: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        "menu-in": {
          from: { opacity: "0", transform: "translateY(-4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "menu-in": "menu-in 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
      },
      zIndex: {
        canvas: "0",
        content: "10",
        nav: "40",
        cursor: "50",
        preloader: "60",
      },
    },
  },
  plugins: [],
};

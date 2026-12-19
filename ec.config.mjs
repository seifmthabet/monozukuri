// @ts-check
import { defineEcConfig } from "@astrojs/starlight/expressive-code";

// MONOZUKURI code surfaces use the charcoal palette in both site themes so
// syntax contrast stays stable. Values mirror src/styles/tokens.css.
export default defineEcConfig({
  themes: ["starlight-dark"],
  useStarlightUiThemeColors: false,
  styleOverrides: {
    borderRadius: "8px",
    borderWidth: "1px",
    borderColor: "#e4e7e5",
    codeBackground: "#202630",
    codeForeground: "#e7f2fd",
    codeFontFamily: "var(--font-code)",
    codeFontSize: "0.875rem",
    codeLineHeight: "1.6",
    uiFontFamily: "var(--font-body)",
    uiFontSize: "0.75rem",
    focusBorder: "#6ab8b4",
    frames: {
      editorBackground: "#202630",
      editorTabBarBackground: "#202630",
      editorActiveTabBackground: "#202630",
      editorActiveTabForeground: "#e7f2fd",
      editorTabBarBorderBottomColor: "#2e3942",
      terminalBackground: "#202630",
      terminalTitlebarBackground: "#202630",
      terminalTitlebarForeground: "#e7f2fd",
      terminalTitlebarBorderBottomColor: "#2e3942",
      inlineButtonBackground: "#28323a",
      inlineButtonForeground: "#e7f2fd",
      inlineButtonBorder: "#2e3942",
      tooltipSuccessBackground: "#202630",
      tooltipSuccessForeground: "#e7f2fd",
      shadowColor: "transparent",
    },
  },
});

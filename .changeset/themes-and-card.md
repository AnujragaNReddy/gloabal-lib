---
'@engen/global-lib': minor
---

Add a theme system: `ThemeProvider` / `useTheme`, `ThemePicker`, `ThemeBackdrop` and 20 built-in themes (`themePresets`) — each sets fonts, corner shape, card surface, colours and an animated background, and every component follows the active theme. Switching spreads the new theme from the click (View Transitions). Also adds `Card`, `buildTheme` / `applyTheme` / `spreadTheme` / `themeInitScript` / `checkThemeContrast` for using themes without React or with your own theme definitions, and new Button tokens (`--engen-button-solid-border`, `--engen-button-shadow`, `--engen-button-shadow-active`, `--engen-button-active-transform`; defaults keep today's look).

// Web fonts the built-in themes use. They load from Google Fonts on demand
// (ThemeProvider `loadFonts`), or self-host them and turn that off.

export interface ThemeFont {
  /** CSS font-family name. */
  family: string;
  /** Google Fonts css2 `family=` value (name + axes), or omit to never load it. */
  google?: string;
  /** Optional font-size-adjust for display faces that run large or small. */
  adjust?: number;
}

export const themeFonts = {
  nunito: { family: 'Nunito', google: 'Nunito:wght@500;600;700;800;900' },
  spaceGrotesk: { family: 'Space Grotesk', google: 'Space+Grotesk:wght@400;500;600;700' },
  righteous: { family: 'Righteous', google: 'Righteous' },
  outfit: { family: 'Outfit', google: 'Outfit:wght@400;500;600;700;800' },
  pressStart: { family: 'Press Start 2P', google: 'Press+Start+2P', adjust: 0.42 },
  spaceMono: { family: 'Space Mono', google: 'Space+Mono:wght@400;700' },
  jetbrains: { family: 'JetBrains Mono', google: 'JetBrains+Mono:wght@400;500;600;700;800' },
  playfair: { family: 'Playfair Display', google: 'Playfair+Display:wght@600;700;800;900' },
  lora: { family: 'Lora', google: 'Lora:wght@400;500;600;700' },
  caveat: { family: 'Caveat', google: 'Caveat:wght@600;700', adjust: 0.44 },
  patrickHand: { family: 'Patrick Hand', google: 'Patrick+Hand' },
  archivoBlack: { family: 'Archivo Black', google: 'Archivo+Black' },
  archivo: { family: 'Archivo', google: 'Archivo:wght@400;500;600;700;800' },
  comfortaa: { family: 'Comfortaa', google: 'Comfortaa:wght@500;600;700' },
  fraunces: { family: 'Fraunces', google: 'Fraunces:opsz,wght@9..144,600;9..144,700;9..144,800' },
  dmSans: { family: 'DM Sans', google: 'DM+Sans:wght@400;500;600;700;800' },
  shrikhand: { family: 'Shrikhand', google: 'Shrikhand' },
  quicksand: { family: 'Quicksand', google: 'Quicksand:wght@500;600;700' },
  orbitron: { family: 'Orbitron', google: 'Orbitron:wght@600;700;800', adjust: 0.5 },
  exo2: { family: 'Exo 2', google: 'Exo+2:wght@400;500;600;700;800' },
  inter: { family: 'Inter', google: 'Inter:wght@400;500;600;700;800' },
  poppins: { family: 'Poppins', google: 'Poppins:wght@400;500;600;700;800' },
  yatra: { family: 'Yatra One', google: 'Yatra+One' },
  mukta: { family: 'Mukta', google: 'Mukta:wght@400;500;600;700;800' },
  dmSerif: { family: 'DM Serif Display', google: 'DM+Serif+Display' },
  sora: { family: 'Sora', google: 'Sora:wght@400;500;600;700;800' },
} as const satisfies Record<string, ThemeFont>;

export type ThemeFontKey = keyof typeof themeFonts;

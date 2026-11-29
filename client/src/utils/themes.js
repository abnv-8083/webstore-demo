const THEME_CACHE_KEY = 'atelier09_theme_cache';

export const DEFAULT_THEME = {
  ivory: '#F7F4EE',
  linen: '#EFEAE0',
  paper: '#FCFBF8',
  charcoal: '#191816',
  muted: '#635E56',
  olive: '#4A5240',
  terracotta: '#8E5B43',
  hairline: '#E2DDD2',
};

export const THEME_PRESETS = [
  {
    id: 'warm-ivory',
    name: 'Warm Ivory Atelier',
    tagline: 'Signature warm ivory, charcoal ink & muted olive',
    theme: { ...DEFAULT_THEME },
  },
  {
    id: 'sandstone-espresso',
    name: 'Sandstone & Espresso',
    tagline: 'Sunlit clay neutrals with deep roasted espresso typography',
    theme: {
      ivory: '#F3ECE2',
      linen: '#E6DBCC',
      paper: '#FAF7F2',
      charcoal: '#261E19',
      muted: '#6E6056',
      olive: '#6B5D4D',
      terracotta: '#9E5338',
      hairline: '#DCD0C0',
    },
  },
  {
    id: 'botanical-sage',
    name: 'Botanical Sage & Bone',
    tagline: 'Mineral bone backgrounds paired with forest moss accents',
    theme: {
      ivory: '#F4F5F0',
      linen: '#E6EAE1',
      paper: '#FAFAF7',
      charcoal: '#1B241E',
      muted: '#5D6860',
      olive: '#3D5A45',
      terracotta: '#9A634E',
      hairline: '#D5DCD0',
    },
  },
  {
    id: 'monochrome-gallery',
    name: 'Monochrome Gallery',
    tagline: 'Crisp minimalist stone, obsidian ink & architectural contrast',
    theme: {
      ivory: '#F5F5F4',
      linen: '#E7E7E5',
      paper: '#FFFFFF',
      charcoal: '#111111',
      muted: '#5C5C5A',
      olive: '#3F3F46',
      terracotta: '#7F1D1D',
      hairline: '#DFDFDC',
    },
  },
  {
    id: 'coastal-indigo',
    name: 'Coastal Indigo & Navy',
    tagline: 'Ice-slate blue surfaces with deep maritime navy & cobalt accents',
    theme: {
      ivory: '#F1F5F9',
      linen: '#E2E9F2',
      paper: '#F9FBFD',
      charcoal: '#102038',
      muted: '#4F627A',
      olive: '#235284',
      terracotta: '#A44B3F',
      hairline: '#CBD6E4',
    },
  },
  {
    id: 'nocturne-obsidian',
    name: 'Nocturne Obsidian',
    tagline: 'Evening runway dark mode with warm alabaster typography',
    theme: {
      ivory: '#131312',
      linen: '#1D1C1A',
      paper: '#242320',
      charcoal: '#F4F0E8',
      muted: '#ABA498',
      olive: '#8B9A7B',
      terracotta: '#D18B6E',
      hairline: '#33312C',
    },
  },
];

export const THEME_TOKEN_META = [
  {
    key: 'ivory',
    label: 'Primary Canvas',
    description: 'Main storefront & page background',
  },
  {
    key: 'linen',
    label: 'Secondary Surface',
    description: 'Hero panels, editorial bands & badges',
  },
  {
    key: 'paper',
    label: 'Card & Drawer Surface',
    description: 'Forms, product cards, modals & sticky nav',
  },
  {
    key: 'charcoal',
    label: 'Primary Ink & Buttons',
    description: 'Headings, body text & primary CTA fills',
  },
  {
    key: 'muted',
    label: 'Secondary Ink',
    description: 'Captions, labels, metadata & placeholders',
  },
  {
    key: 'olive',
    label: 'Brand Accent',
    description: 'Active states, shipping bar & highlights',
  },
  {
    key: 'terracotta',
    label: 'Sale & Alert Accent',
    description: 'Discount tags, low stock & validation states',
  },
  {
    key: 'hairline',
    label: 'Borders & Dividers',
    description: 'Subtle architectural grid rules & outlines',
  },
];

const hexToRgbTuple = (hex) => {
  const clean = String(hex || '').replace('#', '').trim();
  if (!/^[0-9A-Fa-f]{6}$/.test(clean)) return null;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [r, g, b];
};

export const applyThemeToDocument = (theme) => {
  if (typeof document === 'undefined' || !theme) return;
  const root = document.documentElement;
  for (const key of Object.keys(DEFAULT_THEME)) {
    const rgb = hexToRgbTuple(theme[key] || DEFAULT_THEME[key]);
    if (rgb) {
      root.style.setProperty(`--color-${key}`, `${rgb[0]} ${rgb[1]} ${rgb[2]}`);
    }
  }
};

export const cacheTheme = (payload) => {
  try {
    if (!payload?.theme) return;
    localStorage.setItem(THEME_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
};

export const loadCachedTheme = () => {
  try {
    const raw = localStorage.getItem(THEME_CACHE_KEY);
    if (!raw) return { activePresetId: 'warm-ivory', theme: DEFAULT_THEME };
    const parsed = JSON.parse(raw);
    return {
      activePresetId: parsed.activePresetId || 'warm-ivory',
      theme: { ...DEFAULT_THEME, ...(parsed.theme || {}) },
    };
  } catch {
    return { activePresetId: 'warm-ivory', theme: DEFAULT_THEME };
  }
};

const relativeLuminance = (hex) => {
  const rgb = hexToRgbTuple(hex);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const getContrastRatio = (hexA, hexB) => {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
};

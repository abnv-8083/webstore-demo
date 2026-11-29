import StoreSettings, { DEFAULT_THEME } from '../models/StoreSettings.js';

const THEME_KEYS = Object.keys(DEFAULT_THEME);

const formatSettings = (doc) => ({
  activePresetId: doc?.activePresetId || 'warm-ivory',
  theme: {
    ivory: doc?.theme?.ivory || DEFAULT_THEME.ivory,
    linen: doc?.theme?.linen || DEFAULT_THEME.linen,
    paper: doc?.theme?.paper || DEFAULT_THEME.paper,
    charcoal: doc?.theme?.charcoal || DEFAULT_THEME.charcoal,
    muted: doc?.theme?.muted || DEFAULT_THEME.muted,
    olive: doc?.theme?.olive || DEFAULT_THEME.olive,
    terracotta: doc?.theme?.terracotta || DEFAULT_THEME.terracotta,
    hairline: doc?.theme?.hairline || DEFAULT_THEME.hairline,
  },
  updatedAt: doc?.updatedAt || null,
});

export const getThemeSettings = async (req, res, next) => {
  try {
    const doc = await StoreSettings.findOne({ key: 'default' });
    res.json(formatSettings(doc));
  } catch (err) {
    next(err);
  }
};

export const updateThemeSettings = async (req, res, next) => {
  try {
    const { activePresetId = 'custom', theme } = req.body;
    if (!theme || typeof theme !== 'object') {
      return res.status(400).json({ message: 'Theme colour object is required.' });
    }

    const sanitizedTheme = {};
    for (const key of THEME_KEYS) {
      const val = String(theme[key] || '').trim().toUpperCase();
      if (!/^#[0-9A-F]{6}$/.test(val)) {
        return res.status(400).json({
          message: `Invalid hex colour for "${key}". Expected #RRGGBB format.`,
        });
      }
      sanitizedTheme[key] = val;
    }

    const updated = await StoreSettings.findOneAndUpdate(
      { key: 'default' },
      {
        $set: {
          key: 'default',
          activePresetId: String(activePresetId || 'custom').trim(),
          theme: sanitizedTheme,
          updatedBy: req.user?._id || null,
        },
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({
      ...formatSettings(updated),
      message: 'Store colour theme published.',
    });
  } catch (err) {
    next(err);
  }
};

export const resetThemeSettings = async (req, res, next) => {
  try {
    const resetDoc = await StoreSettings.findOneAndUpdate(
      { key: 'default' },
      {
        $set: {
          key: 'default',
          activePresetId: 'warm-ivory',
          theme: { ...DEFAULT_THEME },
          updatedBy: req.user?._id || null,
        },
      },
      { new: true, upsert: true }
    );

    res.json({
      ...formatSettings(resetDoc),
      message: 'Store colour theme restored to Atelier 09 default.',
    });
  } catch (err) {
    next(err);
  }
};

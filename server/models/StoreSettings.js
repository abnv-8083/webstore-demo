import mongoose from 'mongoose';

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

const hexValidator = {
  validator: (v) => /^#[0-9A-Fa-f]{6}$/.test(String(v || '')),
  message: 'Each theme colour must be a valid 6-digit hex value (e.g. #F7F4EE).',
};

const hexField = (fallback) => ({
  type: String,
  required: true,
  uppercase: true,
  trim: true,
  default: fallback,
  validate: hexValidator,
});

const storeSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'default' },
    activePresetId: { type: String, trim: true, default: 'warm-ivory' },
    theme: {
      ivory: hexField(DEFAULT_THEME.ivory),
      linen: hexField(DEFAULT_THEME.linen),
      paper: hexField(DEFAULT_THEME.paper),
      charcoal: hexField(DEFAULT_THEME.charcoal),
      muted: hexField(DEFAULT_THEME.muted),
      olive: hexField(DEFAULT_THEME.olive),
      terracotta: hexField(DEFAULT_THEME.terracotta),
      hairline: hexField(DEFAULT_THEME.hairline),
    },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

const StoreSettings = mongoose.model('StoreSettings', storeSettingsSchema);
export default StoreSettings;

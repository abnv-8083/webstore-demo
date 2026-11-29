import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  Palette,
  RotateCcw,
  Check,
  AlertTriangle,
  ExternalLink,
  Undo2,
} from 'lucide-react';
import { settingsService } from '../../services/settingsService';
import { adminService } from '../../services/adminService';
import AdminSkeleton from '../../components/common/AdminSkeleton';
import Spinner from '../../components/common/Spinner';
import { showToast } from '../../store/uiSlice';
import {
  DEFAULT_THEME,
  THEME_PRESETS,
  THEME_TOKEN_META,
  applyThemeToDocument,
  cacheTheme,
  getContrastRatio,
} from '../../utils/themes';

const AdminSettingsPage = () => {
  const dispatch = useDispatch();

  const [savedState, setSavedState] = useState({
    activePresetId: 'warm-ivory',
    theme: { ...DEFAULT_THEME },
  });
  const [draftPresetId, setDraftPresetId] = useState('warm-ivory');
  const [draftTheme, setDraftTheme] = useState({ ...DEFAULT_THEME });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const savedRef = useRef(savedState);
  const dirtyRef = useRef(false);

  const hasUnsavedChanges =
    draftPresetId !== savedState.activePresetId ||
    JSON.stringify(draftTheme) !== JSON.stringify(savedState.theme);

  useEffect(() => {
    savedRef.current = savedState;
    dirtyRef.current = hasUnsavedChanges;
  }, [savedState, hasUnsavedChanges]);

  useEffect(() => {
    let active = true;
    settingsService
      .getTheme()
      .then((res) => {
        if (!active) return;
        const next = {
          activePresetId: res.activePresetId || 'warm-ivory',
          theme: { ...DEFAULT_THEME, ...(res.theme || {}) },
        };
        setSavedState(next);
        setDraftPresetId(next.activePresetId);
        setDraftTheme(next.theme);
        applyThemeToDocument(next.theme);
      })
      .catch((err) => {
        if (active) dispatch(showToast({ message: err.message, type: 'error' }));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    // If user leaves without publishing, restore the currently published DB theme
    return () => {
      active = false;
      if (dirtyRef.current) {
        applyThemeToDocument(savedRef.current.theme);
      }
    };
  }, [dispatch]);

  const handleSelectPreset = (preset) => {
    setDraftPresetId(preset.id);
    setDraftTheme({ ...preset.theme });
    applyThemeToDocument(preset.theme);
  };

  const handleTokenChange = (key, rawValue) => {
    const val = rawValue.toUpperCase();
    const nextTheme = { ...draftTheme, [key]: val };
    setDraftPresetId('custom');
    setDraftTheme(nextTheme);
    if (/^#[0-9A-F]{6}$/.test(val)) {
      applyThemeToDocument(nextTheme);
    }
  };

  const handleDiscardPreview = () => {
    setDraftPresetId(savedState.activePresetId);
    setDraftTheme({ ...savedState.theme });
    applyThemeToDocument(savedState.theme);
    dispatch(showToast({ message: 'Preview discarded.', type: 'info' }));
  };

  const handleSaveTheme = async () => {
    for (const { key, label } of THEME_TOKEN_META) {
      if (!/^#[0-9A-F]{6}$/i.test(draftTheme[key])) {
        dispatch(
          showToast({
            message: `Invalid hex colour for ${label}. Use #RRGGBB format.`,
            type: 'error',
          })
        );
        return;
      }
    }

    try {
      setSaving(true);
      const res = await adminService.updateThemeSettings({
        activePresetId: draftPresetId,
        theme: draftTheme,
      });
      const published = {
        activePresetId: res.activePresetId,
        theme: res.theme,
      };
      setSavedState(published);
      setDraftPresetId(published.activePresetId);
      setDraftTheme(published.theme);
      applyThemeToDocument(published.theme);
      cacheTheme(published);
      dispatch(
        showToast({
          message: 'Colour theme saved and applied across the webstore.',
          type: 'success',
        })
      );
    } catch (err) {
      dispatch(showToast({ message: err.message, type: 'error' }));
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefault = async () => {
    try {
      setSaving(true);
      const res = await adminService.resetThemeSettings();
      const published = {
        activePresetId: res.activePresetId,
        theme: res.theme,
      };
      setSavedState(published);
      setDraftPresetId(published.activePresetId);
      setDraftTheme(published.theme);
      applyThemeToDocument(published.theme);
      cacheTheme(published);
      dispatch(
        showToast({
          message: 'Restored default ATELIER 09 Warm Ivory theme.',
          type: 'info',
        })
      );
    } catch (err) {
      dispatch(showToast({ message: err.message, type: 'error' }));
    } finally {
      setSaving(false);
    }
  };

  const contrastRatio = getContrastRatio(draftTheme.ivory, draftTheme.charcoal);
  const lowContrast = contrastRatio < 4.5;

  if (loading) {
    return <AdminSkeleton variant="settings" />;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-olive mb-1">
            Storefront Appearance
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-charcoal">
            Theme & Colour Settings
          </h1>
          <p className="text-xs text-muted mt-1">
            Preview changes live and publish to update every page of the ATELIER 09 webstore.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-hairline bg-paper text-xs uppercase tracking-[0.14em] text-charcoal hover:border-charcoal"
          >
            <span>Open Storefront</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            disabled={saving}
            onClick={handleResetDefault}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-hairline bg-paper text-xs uppercase tracking-[0.14em] text-charcoal hover:border-charcoal disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Default</span>
          </button>
          {hasUnsavedChanges && (
            <button
              type="button"
              onClick={handleDiscardPreview}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-terracotta/40 bg-paper text-xs uppercase tracking-[0.14em] text-terracotta hover:bg-terracotta/10"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Discard Preview</span>
            </button>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveTheme}
            className="inline-flex items-center gap-2 bg-charcoal text-paper px-6 py-2.5 text-xs uppercase tracking-[0.16em] hover:bg-olive transition-colors disabled:opacity-50"
          >
            {saving ? <Spinner size="xs" /> : <Check className="w-3.5 h-3.5" />}
            <span>{saving ? 'Publishing...' : 'Save & Publish Theme'}</span>
          </button>
        </div>
      </div>

      {hasUnsavedChanges && (
        <div className="bg-olive/10 border border-olive/35 px-4 py-3 flex items-center justify-between gap-3 text-xs text-charcoal">
          <span>
            <strong>Live Preview Active:</strong> You are previewing unsaved colour changes. Click{' '}
            <strong>Save & Publish Theme</strong> to persist them for all storefront visitors.
          </span>
        </div>
      )}

      {lowContrast && (
        <div className="bg-terracotta/10 border border-terracotta/40 px-4 py-3 flex items-center gap-2.5 text-xs text-terracotta">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            Low readability contrast ({contrastRatio}:1) between Primary Canvas and Primary Ink. Aim
            for at least 4.5:1 for crisp legibility.
          </span>
        </div>
      )}

      {/* Curated Presets */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-olive" />
          <h2 className="font-serif text-2xl text-charcoal">Curated Editorial Presets</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {THEME_PRESETS.map((preset) => {
            const active = draftPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={`text-left p-4 border transition-colors bg-paper flex flex-col justify-between gap-4 ${
                  active
                    ? 'border-charcoal ring-1 ring-charcoal'
                    : 'border-hairline hover:border-charcoal/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-sm font-medium text-charcoal">{preset.name}</span>
                    {active && <Check className="w-4 h-4 text-olive shrink-0" />}
                  </div>
                  <p className="text-[11px] text-muted leading-snug">{preset.tagline}</p>
                </div>

                <div className="flex items-center gap-1.5 pt-2 border-t border-hairline">
                  {['ivory', 'linen', 'charcoal', 'olive', 'terracotta'].map((k) => (
                    <span
                      key={k}
                      title={`${k}: ${preset.theme[k]}`}
                      className="w-5 h-5 rounded-full border border-hairline"
                      style={{ backgroundColor: preset.theme[k] }}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Custom Token Pickers */}
        <section className="xl:col-span-7 bg-paper border border-hairline p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-hairline pb-3">
            <div>
              <h2 className="font-serif text-2xl text-charcoal">Custom Palette Tokens</h2>
              <p className="text-xs text-muted">
                Fine-tune any semantic role across the entire webstore.
              </p>
            </div>
            <span className="text-[11px] uppercase tracking-wider px-2.5 py-1 bg-linen text-charcoal tabular-nums">
              Contrast {contrastRatio}:1
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {THEME_TOKEN_META.map((token) => (
              <div
                key={token.key}
                className="border border-hairline bg-ivory/60 p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-charcoal">{token.label}</p>
                  <p className="text-[11px] text-muted truncate">{token.description}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <input
                    type="text"
                    maxLength={7}
                    aria-label={`${token.label} hex code`}
                    value={draftTheme[token.key]}
                    onChange={(e) => handleTokenChange(token.key, e.target.value)}
                    className="w-20 bg-paper border border-hairline px-2 py-1 text-[11px] font-mono uppercase text-charcoal focus:outline-none focus:border-charcoal"
                  />
                  <input
                    type="color"
                    aria-label={`${token.label} colour picker`}
                    value={
                      /^#[0-9A-F]{6}$/i.test(draftTheme[token.key])
                        ? draftTheme[token.key]
                        : '#000000'
                    }
                    onChange={(e) => handleTokenChange(token.key, e.target.value)}
                    className="w-8 h-8 border border-hairline bg-paper cursor-pointer p-0.5"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Storefront Mini Preview Card */}
        <section className="xl:col-span-5 bg-paper border border-hairline p-6 space-y-4">
          <div className="border-b border-hairline pb-3">
            <h2 className="font-serif text-2xl text-charcoal">Live Storefront Preview</h2>
            <p className="text-xs text-muted">
              Instant rendering using your active theme tokens.
            </p>
          </div>

          <div className="border border-hairline bg-ivory p-5 space-y-4">
            <div className="bg-charcoal text-paper text-[10px] uppercase tracking-[0.2em] text-center py-1.5 px-3">
              Free Shipping Above ₹1,999
            </div>

            <div className="bg-linen border border-hairline p-5">
              <p className="text-[10px] uppercase tracking-[0.2em] text-olive mb-1">
                Atelier 09 · Archive
              </p>
              <h3 className="font-serif text-2xl text-charcoal mb-2">
                WEAR YOUR OWN STORY.
              </h3>
              <p className="text-xs text-muted mb-4">
                Thoughtfully selected essentials designed for everyday expression.
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="bg-charcoal text-paper px-4 py-2 text-[10px] uppercase tracking-[0.16em]">
                  Explore Collection
                </span>
                <span className="border border-charcoal text-charcoal px-4 py-2 text-[10px] uppercase tracking-[0.16em]">
                  New Arrivals
                </span>
              </div>
            </div>

            <div className="bg-paper border border-hairline p-4 flex items-center justify-between gap-4">
              <div>
                <span className="inline-block bg-linen text-terracotta text-[10px] uppercase tracking-widest px-2 py-0.5 mb-1">
                  -18% · Low Stock
                </span>
                <p className="text-sm font-medium text-charcoal">Camp-Collar Linen Shirt</p>
                <p className="text-xs text-muted tabular-nums">
                  <span className="text-charcoal font-medium">₹2,199</span>{' '}
                  <span className="line-through">₹2,699</span>
                </p>
              </div>
              <span className="px-3 py-1.5 bg-olive text-paper text-[10px] uppercase tracking-wider shrink-0">
                Add to Bag
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminSettingsPage;

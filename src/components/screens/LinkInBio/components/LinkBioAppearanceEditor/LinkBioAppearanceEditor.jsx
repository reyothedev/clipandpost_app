'use client';

import React from 'react';
import styles from './LinkBioAppearanceEditor.module.scss';
import {
  THEME_PRESETS,
  BG_COLORS,
  BUTTON_COLORS,
  TEXT_COLORS,
  BUTTON_STYLES,
  BUTTON_SHAPES,
  FONT_OPTIONS,
  PROFILE_PRESENTATIONS,
  DEFAULT_THEME,
} from '@/services/linkInBio/linkInBioThemes';

export default function LinkBioAppearanceEditor({ theme = DEFAULT_THEME, onChangeTheme }) {
  const t = { ...DEFAULT_THEME, ...(theme || {}) };
  const patchTheme = (patch) => onChangeTheme({ ...t, ...patch });

  return (
    <div className={styles.panel}>
      <div className={styles.group}>
        <span className={styles.label}>Preset Themes</span>
        <div className={styles.presetsGrid}>
          {THEME_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onChangeTheme({ ...preset.theme })}
              className={`${styles.presetBtn} ${t.presetId === preset.id ? styles.activeBtn : ''}`}
            >
              <span className={`${styles.presetDot} ${styles[`dot_${preset.theme.backgroundColor}`]}`} />
              <span>{preset.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className={styles.twoCol}>
        <div className={styles.group}>
          <span className={styles.label}>Page Background</span>
          <div className={styles.swatchRow}>
            {BG_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                title={c.label}
                aria-label={`Background ${c.label}`}
                onClick={() => patchTheme({ presetId: 'custom', backgroundColor: c.id })}
                className={`${styles.swatch} ${styles[`swBg_${c.id}`]} ${
                  t.backgroundColor === c.id ? styles.swatchActive : ''
                }`}
              />
            ))}
          </div>
        </div>

        <div className={styles.group}>
          <span className={styles.label}>Text Color</span>
          <div className={styles.swatchRow}>
            {TEXT_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                title={c.label}
                aria-label={`Text color ${c.label}`}
                onClick={() => patchTheme({ presetId: 'custom', textColor: c.id })}
                className={`${styles.swatch} ${styles[`swTxt_${c.id}`]} ${
                  t.textColor === c.id ? styles.swatchActive : ''
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className={styles.twoCol}>
        <div className={styles.group}>
          <span className={styles.label}>Button Color</span>
          <div className={styles.swatchRow}>
            {BUTTON_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                title={c.label}
                aria-label={`Button color ${c.label}`}
                onClick={() => patchTheme({ presetId: 'custom', buttonColor: c.id })}
                className={`${styles.swatch} ${styles[`swBtn_${c.id}`]} ${
                  t.buttonColor === c.id ? styles.swatchActive : ''
                }`}
              />
            ))}
          </div>
        </div>

        <div className={styles.group}>
          <label htmlFor="lib-font-select" className={styles.label}>Font</label>
          <select
            id="lib-font-select"
            className={styles.select}
            value={t.fontFamily}
            onChange={(e) => patchTheme({ presetId: 'custom', fontFamily: e.target.value })}
          >
            {FONT_OPTIONS.map((f) => (
              <option key={f.id} value={f.id}>{f.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.group}>
        <span className={styles.label}>Button Style</span>
        <div className={styles.optionRow}>
          {BUTTON_STYLES.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => patchTheme({ presetId: 'custom', buttonStyle: opt.id })}
              className={`${styles.choiceBtn} ${t.buttonStyle === opt.id ? styles.activeBtn : ''}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.twoCol}>
        <div className={styles.group}>
          <span className={styles.label}>Button Shape</span>
          <div className={styles.optionRow}>
            {BUTTON_SHAPES.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => patchTheme({ presetId: 'custom', buttonShape: opt.id })}
                className={`${styles.choiceBtn} ${t.buttonShape === opt.id ? styles.activeBtn : ''}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.group}>
          <span className={styles.label}>Profile Image Shape</span>
          <div className={styles.optionRow}>
            {PROFILE_PRESENTATIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => patchTheme({ presetId: 'custom', profilePresentation: opt.id })}
                className={`${styles.choiceBtn} ${t.profilePresentation === opt.id ? styles.activeBtn : ''}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

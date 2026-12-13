export const materialButtonStyles = `
  .studio-button {
    font: inherit;
    font-weight: 500;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .studio-button[data-variant] {
    min-block-size: 44px;
    padding-inline: 16px;
    border: 0;
    border-radius: 999px;
    background: var(--md-sys-color-secondary-container, var(--secondary-background-color));
    color: var(--md-sys-color-on-secondary-container, var(--primary-text-color));
  }
  .studio-button[data-variant="filled"] {
    background: var(--md-sys-color-primary, var(--primary-color));
    color: var(--md-sys-color-on-primary, var(--text-primary-color));
  }
  .studio-button[data-variant="surface"] {
    background: var(--studio-control-surface, var(--md-sys-color-surface-container-high, var(--secondary-background-color)));
    color: var(--md-sys-color-on-surface, var(--primary-text-color));
  }
  .studio-button[data-variant="outlined"] {
    border: 1px solid var(--md-sys-color-outline-variant, var(--divider-color));
    background: transparent;
    color: var(--md-sys-color-on-surface, var(--primary-text-color));
  }
  .studio-button:focus-visible {
    outline: 2px solid var(--md-sys-color-primary, var(--primary-color));
    outline-offset: 2px;
  }
  @media (hover: hover) {
    .studio-button:not(:disabled):hover {
      box-shadow: inset 0 0 0 100px color-mix(in srgb, currentColor 8%, transparent);
    }
  }
  .studio-button:not(:disabled):active {
    box-shadow: inset 0 0 0 100px color-mix(in srgb, currentColor 12%, transparent);
  }
  .studio-button:disabled { opacity: .4; cursor: default; }
  @media (prefers-reduced-motion: no-preference) {
    .studio-button { transition: background-color 160ms ease, color 160ms ease, box-shadow 140ms ease; }
  }
`;

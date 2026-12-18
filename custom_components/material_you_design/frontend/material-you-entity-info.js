import { colorTemperatureCurve, curveColorAt, supportsCurve } from "./temperature-curve.js?v=4";

const marker = "data-material-you-entity-info";
const dialogStyle = new CSSStyleSheet();
dialogStyle.replaceSync(`
  :host([${marker}]) :is(ha-adaptive-dialog, ha-dialog) {
    --ha-dialog-surface-background: var(--md-sys-color-surface-container-high, var(--card-background-color));
    --ha-dialog-header-title-color: var(--md-sys-color-on-surface, var(--primary-text-color));
    --ha-dialog-header-subtitle-color: var(--md-sys-color-on-surface-variant, var(--secondary-text-color));
    --mdc-dialog-scrim-color: color-mix(in srgb, var(--md-sys-color-scrim, #000) 54%, transparent);
    --entity-info-panel: var(--ha-dialog-surface-background, var(--card-background-color));
    --entity-info-raised: color-mix(in srgb, var(--entity-info-panel), var(--entity-info-ink) 12%);
    --entity-info-ink: var(--md-sys-color-on-surface, var(--primary-text-color));
    --entity-info-muted: var(--md-sys-color-on-surface-variant, var(--secondary-text-color));
    --entity-info-accent: var(--md-sys-color-primary, var(--primary-color));
    --entity-info-radius: var(--md-sys-shape-corner-extra-large, 28px);
  }

  @media (width > 450px) and (height > 500px) {
    :host([${marker}]) :is(ha-adaptive-dialog, ha-dialog) {
      --ha-dialog-border-radius: var(--md-sys-shape-corner-extra-large, 28px);
      --dialog-box-shadow: var(--md-sys-elevation-level3, var(--wa-shadow-l));
    }
  }

  :host([${marker}]) .title {
    gap: 2px;
    margin-bottom: 0;
  }

  :host([${marker}]) .title .main {
    color: var(--ha-dialog-header-title-color);
    font-family: var(--ha-font-family-heading, inherit);
    font-weight: var(--md-sys-typescale-headline-small-weight, 500);
    font-size: var(--md-sys-typescale-headline-small-size, 24px);
    line-height: var(--md-sys-typescale-headline-small-line-height, 32px);
  }

  :host([${marker}]) .title .breadcrumb {
    color: var(--ha-dialog-header-subtitle-color);
    font-size: var(--md-sys-typescale-label-large-size, 14px);
  }

  :host([${marker}]) ha-icon-button[slot="headerNavigationIcon"] {
    --icon-primary-color: var(--md-sys-color-on-secondary-container, var(--primary-text-color));
  }

  :host([${marker}]) ha-icon-button[slot="headerActionItems"],
  :host([${marker}]) ha-dropdown[slot="headerActionItems"] > ha-icon-button {
    --icon-primary-color: var(--md-sys-color-on-surface-variant, var(--primary-text-color));
  }

  :host([${marker}]) ha-icon-button[slot="headerNavigationIcon"] {
    position: relative;
    isolation: isolate;
  }

  :host([${marker}]) ha-icon-button[slot="headerNavigationIcon"]::before {
    content: "";
    position: absolute;
    inset: 5px;
    z-index: -1;
    border-radius: var(--md-sys-shape-corner-full, 999px);
    pointer-events: none;
    background: var(--md-sys-color-secondary-container, var(--secondary-background-color));
  }

  :host([${marker}]) ha-dropdown[slot="headerActionItems"]::part(menu) {
    background: var(--material-you-menu-popup, var(--entity-info-panel)) !important;
    border-radius: var(--md-sys-shape-corner-large, 16px);
  }
  :host([${marker}]) .content > ha-more-info-history-and-logbook {
    box-sizing: border-box;
    padding: 8px clamp(12px, 3vw, 22px) 20px;
  }
  :host([${marker}]) .content:has(> ha-more-info-history-and-logbook, > ha-more-info-info[data-entity-numeric-summary]) {
    scrollbar-gutter: stable both-edges;
  }
  @media (width > 450px) and (height > 500px) {
    :host([${marker}]) ha-adaptive-dialog {
      --vertical-align-dialog: center;
      --dialog-surface-margin-top: auto;
      --ha-dialog-max-height: calc(100svh - 48px - var(--safe-area-inset-y, 0px));
    }
  }
  :host([${marker}]) ha-icon-button-prev[slot="headerNavigationIcon"] {
    border-radius: 999px;
    background: var(--entity-info-raised);
    color: var(--entity-info-ink);
  }
`);

const scope = `:host([${marker}])`;
const inGoogleSwitch = ":host([data-entity-info-in-google-switch])";
const inLight = ":host([data-entity-info-in-light])";
const inBrightness = ":host([data-entity-info-in-brightness])";
const sheet = rules => {
  const styles = new CSSStyleSheet();
  styles.replaceSync(rules);
  return styles;
};

const infoStyle = sheet(`
  :host([${marker}]:is([data-entity-status-summary], [data-entity-native-control])) .content {
    gap: 10px;
    padding: 8px clamp(12px, 3vw, 22px) 20px;
  }
  :host([${marker}][data-entity-status-summary]) .content > :is(ha-more-info-history, ha-more-info-logbook) {
    box-sizing: border-box;
    background: var(--md-sys-color-surface-container, var(--entity-info-raised));
    border-radius: 22px;
    margin-block-end: 0;
  }
  :host([${marker}]:is([data-entity-status-summary], [data-entity-native-control], [data-entity-numeric-summary])) .content > state-card-content {
    box-sizing: border-box;
    background: var(--md-sys-color-surface-container-highest, var(--entity-info-raised));
    border-radius: 22px;
    margin-block-end: 0;
    padding: 16px;
  }
  :host([${marker}][data-entity-numeric-summary]) .content {
    gap: 10px;
    padding: 8px clamp(12px, 3vw, 22px) 20px;
  }
  :host([${marker}][data-entity-numeric-summary]) .content > ha-more-info-history {
    box-sizing: border-box;
    background: var(--md-sys-color-surface-container-highest, var(--entity-info-raised));
    border-radius: 22px;
    padding: 14px 0;
  }
  ${scope} .content > :is(state-card-content, ha-more-info-history, ha-more-info-logbook) {
    background: transparent;
    color: var(--entity-info-ink);
    border-radius: var(--entity-info-radius);
    margin-inline: 0;
  }
  :host([${marker}]:not([data-entity-update])) .content > state-card-content {
    padding: 16px;
  }
  :host([${marker}][data-entity-update]) .content > state-card-content {
    padding: 8px 12px;
    background: var(--md-sys-color-surface-container, var(--entity-info-raised));
    border-radius: 18px;
  }
  ${scope} .content > :is(ha-more-info-history, ha-more-info-logbook) {
    background: var(--md-sys-color-surface-container, var(--entity-info-raised));
    border-radius: 22px;
    margin-block-end: 0;
    padding-block: 12px;
  }
  ${scope} .content > more-info-content {
    --control-button-border-radius: 999px;
    --control-select-menu-border-radius: 999px;
    --control-slider-border-radius: 999px;
  }
`);

const contentStyle = sheet(`
  ${scope} > :not(:is(more-info-default, more-info-climate, more-info-light, more-info-camera, more-info-image, more-info-update, hui-section)) {
    min-width: 0;
    background: transparent;
    color: var(--entity-info-ink);
    border-radius: var(--entity-info-radius);
    padding: 16px;
  }
  ${scope} > :is(more-info-switch, more-info-input_boolean, more-info-automation, more-info-fan, more-info-cover, more-info-valve, more-info-lock) {
    width: min(100%, 440px);
    box-sizing: border-box;
    align-self: center;
  }
  ${scope} > :is(more-info-switch, more-info-input_boolean)[data-material-you-google-switch] {
    background: transparent;
    padding: 18px 0 24px;
  }
  ${scope} > [data-entity-content-panel] {
    display: block;
    box-sizing: border-box;
    max-inline-size: 100%;
    background: var(--md-sys-color-surface-container, var(--entity-info-raised));
    border-radius: 22px;
    padding: clamp(10px, 3vw, 16px);
  }
  ${scope} > :is(more-info-camera, more-info-image, more-info-person)[data-entity-content-panel] {
    padding: 6px;
  }
  ${scope} > more-info-update[data-entity-content-panel] {
    display: flex;
    padding: 0;
  }
  ${scope} > :is([data-entity-content-empty], more-info-scene:not([data-entity-content-panel])) {
    display: none;
  }
`);

const nativeContentStyle = sheet(`
  ${scope} {
    min-inline-size: 0;
    overflow-wrap: anywhere;
    --ha-button-border-radius: 999px;
    --ha-card-border-radius: 16px;
  }
  ${scope} > :is(ha-camera-player, img, ha-map) {
    display: block;
    max-inline-size: 100%;
    border-radius: 16px;
    overflow: hidden;
  }
  ${scope} hr { border-color: color-mix(in srgb, var(--entity-info-ink) 14%, transparent); }
  ${scope} :is(.header, .actions, .footer) { gap: 8px; }
  :host(more-info-weather[${marker}]) :is(.section, .forecast),
  :host(more-info-calendar[${marker}]) .header {
    border-radius: 16px;
    background: var(--entity-info-raised);
    padding: 8px;
  }
  :host(more-info-update[${marker}]) {
    --entity-update-inset: clamp(12px, 4vw, 20px);
    --entity-update-surface: var(--md-sys-color-surface-container, var(--entity-info-raised));
    flex-direction: column;
    max-block-size: var(--entity-dialog-available, none);
  }
  :host(more-info-update[${marker}]) .content {
    display: flex;
    flex-direction: column;
    min-block-size: 0;
    padding: 14px var(--entity-update-inset) 0;
  }
  :host(more-info-update[${marker}]) .content > :not(ha-markdown) {
    flex: none;
  }
  :host(more-info-update[${marker}]) .summary {
    display: grid;
    gap: 6px;
    margin-bottom: 12px;
  }
  :host(more-info-update[${marker}]) .summary > h3 {
    margin: 0;
  }
  :host(more-info-update[${marker}]) .summary > h3:empty {
    display: none;
  }
  :host(more-info-update[${marker}]) .row {
    gap: 12px;
    align-items: baseline;
  }
  :host(more-info-update[${marker}]) .row > .key {
    color: var(--entity-info-muted);
  }
  :host(more-info-update[${marker}]) .row > .value {
    text-align: end;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
  }
  :host(more-info-update[${marker}]) .summary a {
    --entity-update-link-fill: var(--md-sys-color-primary-container, var(--entity-info-accent));
    --entity-update-link-ink: var(--md-sys-color-on-primary-container, var(--text-primary-color));
    display: inline-flex;
    align-items: center;
    min-height: 36px;
    padding-inline: 12px;
    border-radius: 999px;
    background: var(--entity-update-link-fill);
    color: var(--entity-update-link-ink);
    text-decoration: none;
  }
  :host(more-info-update[${marker}]) .summary a:is(:hover, :focus-visible) {
    background: color-mix(in srgb, var(--entity-update-link-ink) 10%, var(--entity-update-link-fill));
  }
  :host(more-info-update[${marker}]) .content > hr {
    border: 0;
    margin: 0 0 14px;
    height: 1px;
    background: color-mix(in srgb, var(--entity-info-ink) 12%, transparent);
  }
  :host(more-info-update[${marker}]) .content > ha-markdown {
    min-block-size: 0;
    overflow: auto;
    overscroll-behavior: contain;
    scrollbar-gutter: stable;
    padding-block-end: 8px;
  }
  :host(more-info-update[${marker}]) .footer {
    position: static;
    flex: none;
    margin: 0;
    border: 0;
    border-radius: 0 0 22px 22px;
    background: var(--entity-update-surface);
  }
  :host(more-info-update[${marker}]) .actions {
    padding: 10px var(--entity-update-inset) 12px;
    gap: 4px 8px;
  }
  :host(more-info-update[${marker}][data-entity-update-notices]) .content {
    overflow: auto;
    overscroll-behavior: contain;
  }
  :host(more-info-update[${marker}][data-entity-update-notices]) .content > ha-markdown {
    flex: none;
    overflow: visible;
  }
  @media (min-width: 600px) and (max-height: 500px) {
    :host(more-info-update[${marker}]:not([data-entity-update-notices])) .content:has(> ha-markdown:not(.hidden)) {
      display: grid;
      grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
      grid-template-rows: minmax(0, 1fr);
      column-gap: 16px;
      padding-block-start: 10px;
    }
    :host(more-info-update[${marker}]:not([data-entity-update-notices])) .content:has(> ha-markdown:not(.hidden)) > hr {
      display: none;
    }
    :host(more-info-update[${marker}]:not([data-entity-update-notices])) .content:has(> ha-markdown:not(.hidden)) > .summary {
      align-self: start;
      gap: 4px;
      margin-block-end: 0;
    }
  }
`);

const updateNotesStyle = sheet(`
  ${scope} ha-markdown-element {
    line-height: 1.5;
  }
  ${scope} ha-markdown-element :is(h1, h2, h3) {
    line-height: 1.28 !important;
    font-weight: 600 !important;
    letter-spacing: normal !important;
    margin: 16px 0 6px;
  }
  ${scope} ha-markdown-element h1 { font-size: 20px !important; }
  ${scope} ha-markdown-element h2 { font-size: 16px !important; }
  ${scope} ha-markdown-element h3 { font-size: 15px !important; }
  ${scope} ha-markdown-element > :first-child { margin-block-start: 0; }
  ${scope} ha-markdown-element :is(ul, ol) {
    margin: 6px 0 12px;
    padding: 0;
    padding-inline-start: 20px;
  }
  ${scope} ha-markdown-element li + li { margin-block-start: 5px; }
  ${scope} ha-markdown-element > hr:last-of-type:last-child { display: none; }
  ${scope} ha-markdown-element > :last-child { margin-block-end: 0; }
`);

const nativeControlStyle = sheet(`
  ${scope} {
    box-sizing: border-box;
    min-inline-size: 0;
    --ha-button-border-radius: 999px;
    --ha-input-border-radius: 16px;
  }
  ${scope} :is(ha-input, ha-control-select-menu, ha-slider) {
    min-inline-size: 0;
    max-inline-size: 100%;
  }
  ${scope} > .horizontal.layout { gap: 10px; }
  ${scope} .flex { min-inline-size: 0; }
  :host(state-card-scene[${marker}]) > .layout {
    flex-direction: column-reverse;
    align-items: center;
  }
  :host(state-card-scene[${marker}]) ha-button {
    padding-inline: 8px;
    border-radius: 999px;
    background: var(--md-sys-color-primary-container, var(--entity-info-accent));
    color: var(--md-sys-color-on-primary-container, var(--text-primary-color));
    --ha-color-text-primary: currentColor;
  }
`);

const sceneTileStyle = sheet(`
  :host([data-entity-scene-tile]) ha-card {
    --tile-border-radius: 22px;
    border-radius: 22px;
    background: var(--md-sys-color-surface-container, var(--entity-info-raised));
  }
  :host([data-entity-scene-tile]) ha-tile-container:has(ha-tile-icon[data-domain="light"]:is([data-state="off"], [data-state="unavailable"], [data-state="unknown"])) hui-card-features {
    display: none;
  }
`);

const stateStyle = sheet(`
  :host([${marker}]:is([data-entity-numeric-summary], [data-entity-status-summary])) {
    justify-content: center;
    text-align: center;
  }
  :host([${marker}]:is([data-entity-numeric-summary], [data-entity-status-summary])) .info {
    margin-inline: 0;
    text-align: center;
  }
  :host([${marker}]:is([data-entity-numeric-summary], [data-entity-status-summary])) :is(.name, state-badge) {
    display: none;
  }
  :host([${marker}][data-entity-numeric-summary]) .time-ago {
    font-size: var(--ha-font-size-s, 14px);
  }
  ${scope} .state {
    color: var(--entity-info-ink);
    font-weight: 500;
    letter-spacing: -0.02em;
    overflow-wrap: anywhere;
  }
  ${scope} .state.accent { color: var(--entity-info-accent); }
  ${scope} .last-changed, ${scope} .time-ago { color: var(--entity-info-muted); }
  ${scope} .last-changed { font-size: var(--ha-font-size-s, 14px); }
  ${inGoogleSwitch} .state {
    color: var(--entity-info-ink);
    font-size: var(--md-sys-typescale-body-large-size, 16px);
    font-weight: 500;
    letter-spacing: normal;
  }
  ${inGoogleSwitch} .time-row {
    position: absolute;
    clip-path: inset(50%);
    width: 1px;
    height: 1px;
    overflow: hidden;
    margin: 0;
  }
`);

const legacyStateStyle = sheet(`
  :host([${marker}]:is([data-entity-numeric-summary], [data-entity-status-summary])) .layout {
    flex-direction: column-reverse;
    align-items: center;
    gap: 2px;
  }
  :host([${marker}]:is([data-entity-numeric-summary], [data-entity-status-summary])) :is(.state, .container) {
    margin-inline: 0;
  }
  :host([${marker}][data-entity-numeric-summary]) .state {
    margin-inline: 0;
    text-align: center;
    font-size: clamp(24px, 6vw, 34px);
    max-width: 100%;
  }
  ${scope} .zone-count-unit {
    color: var(--entity-info-muted);
    font-size: 0.6em;
  }
  ${scope} .state {
    color: var(--entity-info-ink);
    font-size: clamp(18px, 5vw, 28px);
    font-weight: 500;
    text-align: end;
    overflow-wrap: anywhere;
  }
  :host([${marker}][data-entity-status-summary]) :is(.state, .container) {
    max-width: 100%;
    font-size: clamp(18px, 4vw, 24px);
    text-align: center;
    text-wrap: balance;
  }
  :host([${marker}][data-entity-status-summary]) .event_type {
    color: var(--entity-info-muted);
    font-size: 14px;
  }
  :host([${marker}][data-entity-status-summary]) .container {
    display: flex;
    flex-direction: column-reverse;
    gap: 4px;
    overflow-wrap: anywhere;
  }
  :host(state-card-update[${marker}][data-entity-status-summary]) .state {
    font-size: 16px;
  }
`);

const historyStyle = sheet(`
  :host([${marker}][data-entity-chart-tint]) {
    background-image: var(--studio-background-gradient, linear-gradient(155deg,
      color-mix(in srgb, var(--entity-chart-tint) 14%, var(--md-sys-color-surface-container, var(--entity-info-panel))) 0%,
      var(--md-sys-color-surface-container-low, var(--entity-info-panel)) 66%)) !important;
  }
  ${scope} .header {
    gap: 12px;
    padding-inline: var(--entity-history-inset, 16px);
  }
  ${scope} .header h2 {
    color: var(--entity-info-ink);
    font-size: var(--md-sys-typescale-title-medium-size, 16px);
    font-weight: 500;
  }
  ${scope} .header > a {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 6px 12px;
    border-radius: 999px;
    background: var(--entity-info-raised);
    color: var(--entity-info-ink);
    font-size: var(--ha-font-size-s, 14px);
    font-weight: 500;
    text-decoration: none;
  }
  ${scope} .header > a::after {
    content: "";
    width: 7px;
    height: 7px;
    border-block-start: 1.5px solid currentColor;
    border-inline-end: 1.5px solid currentColor;
    transform: rotate(45deg);
  }
  ${scope} .header > a:hover { text-decoration: underline; }
  ${scope} :is(state-history-charts, statistics-chart, ha-alert) {
    padding-inline: var(--entity-history-inset, 16px);
  }
  ${scope} ha-logbook { --logbook-horizontal-padding: var(--entity-history-inset, 16px); }
`);

const historyPanelStyle = sheet(`
  ${scope} {
    --entity-history-inset: clamp(12px, 3vw, 18px);
    display: block;
  }
  ${scope} > :is(ha-more-info-history, ha-more-info-logbook) {
    padding-block: 14px;
    background: var(--md-sys-color-surface-container-highest, var(--entity-info-raised));
    border-radius: 22px;
  }
  ${scope} > ha-more-info-history + ha-more-info-logbook { margin-block-start: 10px; }
`);

const logbookPreviewStyle = sheet(`
  :host([data-entity-history-preview]) ha-logbook {
    --logbook-max-height: none;
  }
`);

const timelineStyle = sheet(`
  ${scope} .entity-history-legend {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 14px;
    padding-block: 0 2px;
    color: var(--entity-info-muted);
    font-size: var(--ha-font-size-s, 14px);
  }
  ${scope} .entity-history-legend > span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  ${scope} .entity-history-legend > span::before {
    content: "";
    box-sizing: border-box;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--entity-history-swatch);
    border: 1px solid color-mix(in srgb, var(--entity-info-muted) 50%, transparent);
  }
`);

const logbookListStyle = sheet(`
  ${scope} .date {
    color: var(--entity-info-muted);
    font-size: var(--ha-font-size-s, 14px);
    margin-block: 4px 6px;
  }
`);

const logbookEntryStyle = sheet(`
  ${scope} .entry.layout-inline {
    grid-auto-rows: minmax(44px, auto);
    border-radius: 12px;
  }
  ${scope} .entry.layout-inline .body {
    border-bottom: 1px solid color-mix(in srgb, var(--entity-info-ink) 10%, transparent);
  }
  ${scope} .entry.layout-inline .node::before,
  ${scope} .entry.layout-inline .node::after {
    background: color-mix(in srgb, var(--entity-info-muted) 34%, transparent);
  }
  ${scope} .entry.layout-inline .dot {
    box-shadow: 0 0 0 1px color-mix(in srgb, var(--entity-info-muted) 52%, transparent);
  }
  ${scope} .entry.layout-inline .time-chip {
    min-width: 0;
    color: var(--entity-info-muted);
  }
  ${scope} .entry.layout-inline .chevron { opacity: .7; }
`);

const switchLayout = sheet(`
  :host([data-material-you-google-switch]) {
    align-items: center;
    gap: 26px;
  }
  :host([data-material-you-google-switch]) .controls {
    order: -1;
    margin: 0;
  }
`);

const switchSize = sheet(`
  ${inGoogleSwitch} {
    width: auto;
  }
  ${inGoogleSwitch} ha-control-switch {
    --control-switch-thickness: clamp(88px, 17vh, 132px);
    --control-switch-padding: 8px;
    --control-switch-on-color: var(--md-sys-color-primary-container, var(--primary-color)) !important;
    --control-switch-off-color: var(--entity-info-raised) !important;
    --mdc-icon-size: 30px;
    height: clamp(196px, 35vh, 280px);
    min-height: 0;
  }
`);

const switchStyle = sheet(`
  ${inGoogleSwitch} .switch {
    --control-switch-border-radius: 24px;
    transition: border-radius 220ms ease;
  }
  ${inGoogleSwitch} .switch[checked] {
    --control-switch-border-radius: 999px;
  }
  ${inGoogleSwitch} .switch .background {
    opacity: 1;
  }
  ${inGoogleSwitch} .switch[checked] .background {
    background-color: color-mix(in srgb, var(--control-switch-on-color) 45%, var(--entity-info-panel));
  }
  ${inGoogleSwitch} .switch .button {
    position: relative;
    background-color: var(--entity-info-panel);
    color: var(--entity-info-ink);
    transition: transform 220ms ease, background-color 220ms ease, border-radius 220ms ease;
  }
  ${inGoogleSwitch} .switch[checked] .button {
    background-color: var(--control-switch-on-color);
    color: var(--md-sys-color-on-primary-container, var(--primary-text-color));
  }
  @media (prefers-reduced-motion: reduce) {
    ${inGoogleSwitch} .switch,
    ${inGoogleSwitch} .switch :is(.button, .background) {
      transition: none;
    }
  }
`);

const coverStyle = sheet(`
  ${scope} .control {
    border-radius: var(--entity-info-radius);
    width: min(218px, 100%);
    --cover-drawing-frame: var(--entity-info-panel);
    --cover-drawing-sky-top: var(--entity-info-raised);
    --cover-drawing-sky-bottom: var(--entity-info-raised);
    --cover-drawing-sky-warm: transparent;
    --cover-drawing-sky-cool: transparent;
    --cover-drawing-fabric: var(--md-sys-color-primary-container, var(--entity-info-accent));
    --cover-drawing-fabric-edge: color-mix(in srgb, var(--cover-drawing-fabric), var(--entity-info-ink) 22%);
    --cover-drawing-handle: var(--entity-info-ink);
    --cover-drawing-handle-icon: var(--entity-info-panel);
    --cover-drawing-handle-shadow: transparent;
  }
`);

const mediaStyle = sheet(`
  ${scope} .cover-image {
    border-radius: var(--entity-info-radius);
    box-shadow: none;
  }
  ${scope} .cover-container:has(.empty-cover) {
    height: auto;
    padding-block: 16px;
  }
  ${scope} .empty-cover {
    flex-direction: column;
    gap: 12px;
    width: min(100%, 260px);
    height: 128px;
    background: var(--entity-info-raised);
    color: var(--entity-info-ink);
  }
  ${scope} .empty-cover[aria-label]::after {
    content: attr(aria-label);
    font-size: var(--ha-font-size-m);
  }
  ${scope} .media-title { color: var(--entity-info-ink); font-weight: 500; }
  ${scope} :is(.media-artist, .position-time) { color: var(--entity-info-muted); }
  ${scope} .main-controls:not(:has(:is(ha-button, ha-icon-button))) {
    display: none;
  }
  ${scope} .bottom-controls {
    width: min(100%, 320px);
  }
  ${scope} .controls-row {
    gap: 8px;
    flex-wrap: wrap;
  }
  ${scope} .controls-row ha-icon-button {
    background: var(--entity-info-raised);
    color: var(--entity-info-ink);
    border-radius: 999px;
  }
  ${scope} .controls-row ha-icon-button[action="turn_on"] {
    background: var(--md-sys-color-primary-container, var(--entity-info-accent));
    color: var(--md-sys-color-on-primary-container, var(--entity-info-ink));
  }
`);

const menuStyle = sheet(`
  ${scope} .select-anchor {
    --entity-info-select-surface: var(--material-you-menu-surface,
      var(--md-sys-color-surface-container, var(--entity-info-raised)));
    --control-select-menu-border-radius: 999px;
    --control-select-menu-height: 56px;
    --control-select-menu-padding: 7px 16px;
    color: var(--entity-info-ink);
  }
  ${scope} .select-anchor::before {
    background-color: var(--entity-info-select-surface);
    opacity: 1;
    z-index: -1;
  }
  ${scope} .select-anchor:hover::before {
    background-color: color-mix(in srgb, var(--entity-info-select-surface), var(--entity-info-ink) 6%);
  }
  ${scope} .select-anchor:disabled {
    color: var(--disabled-text-color);
  }
`);

const buttonStyle = sheet(`
  ${scope} .button {
    --control-button-border-radius: 999px;
  }
  ${scope} .button::before {
    z-index: -1;
  }
  :host([${marker}]:not([active], [selected])) .button:not(:disabled)::before {
    background-color: var(--entity-info-raised);
    opacity: 1;
  }
`);

const sliderStyle = sheet(`
  ${scope} .slider {
    border-radius: var(--entity-info-brightness-radius, 999px);
  }
  :host([${marker}][data-entity-info-in-light-temperature]) .slider .slider-track-background {
    background: var(--control-slider-background);
  }
  ${inBrightness} .slider::before {
    content: "";
    position: absolute;
    z-index: 1;
    inset-inline-start: calc(50% - 13px);
    inset-block-end: 16%;
    width: 26px;
    height: 26px;
    background-color: var(--entity-info-ink);
    mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='none' stroke='black' stroke-width='2' stroke-linecap='round' d='M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42M6.35 17.65l-1.42 1.42'/%3E%3Ccircle cx='12' cy='12' r='4.5'/%3E%3C/svg%3E") center / contain no-repeat;
    pointer-events: none;
  }
  ${inBrightness} .slider .slider-track-bar {
    border-radius: 0;
  }
  ${inBrightness} .slider .slider-track-bar::after {
    display: none;
  }
  ${inBrightness} .slider > * {
    pointer-events: none;
  }
`);

const lightStyle = new CSSStyleSheet();
lightStyle.replaceSync(`
  ${scope} {
    position: relative;
    width: min(100%, 440px);
    align-self: center;
    gap: 16px;
  }
  ${scope} .controls {
    gap: 16px;
    padding: 0;
    background: transparent;
    margin-bottom: 0;
  }
  ${scope} .controls > * {
    margin-bottom: 0;
    max-width: 100%;
  }
  :host([${marker}][data-entity-info-light-modes]) .controls {
    padding-block-start: 42px;
  }
  ${scope} ha-icon-button-group {
    position: static;
    background: transparent;
    --ha-icon-button-group-thumb-color: var(--md-sys-color-primary-container, var(--primary-color));
  }
  ${scope} ha-icon-button-group .separator {
    display: none;
  }
  ${scope} ha-icon-button-group > ha-icon-button {
    position: absolute;
    z-index: 1;
    inset-block-start: 0;
    inset-inline-end: 0;
    border-radius: 50%;
    background: var(--entity-info-raised);
    --icon-primary-color: var(--entity-info-ink);
  }
  :host([${marker}][data-material-you-light-on])
    ha-icon-button-group > ha-icon-button {
    background: var(--md-sys-color-primary-container, var(--primary-color));
    --icon-primary-color: var(--md-sys-color-on-primary-container, var(--primary-text-color));
  }
  ${scope} ha-icon-button-group > ha-icon-button-toggle[selected] {
    border-radius: 50%;
    background: var(--md-sys-color-primary-container, var(--primary-color));
    color: var(--md-sys-color-on-primary-container, var(--primary-text-color));
  }
  :host([${marker}][data-entity-info-light-brightness]) > ha-more-info-state-header {
    position: absolute;
    clip-path: inset(50%);
    width: 1px;
    height: 1px;
    overflow: hidden;
  }
  ${scope} ha-state-control-light-brightness {
    width: clamp(108px, 34vw, 132px);
    max-width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  ${scope} ha-control-select-menu {
    width: 100%;
    max-width: 100%;
    background: var(--material-you-menu-surface, var(--entity-info-raised));
    border-radius: 999px;
    --control-select-menu-border-radius: 999px;
    --control-select-menu-background-color: transparent;
    --control-select-menu-height: 56px;
    --control-select-menu-padding: 7px 16px;
  }
`);

const brightnessStyle = new CSSStyleSheet();
brightnessStyle.replaceSync(`
  :host([${marker}][data-entity-info-light-off]) {
    --entity-info-brightness-radius: 36px;
  }
  ${scope}::before {
    content: none;
  }
  ${scope}::after {
    content: attr(data-light-level) "\\a" attr(data-brightness-label);
    white-space: pre-line;
    margin-block-start: 18px;
    color: var(--entity-info-ink);
    text-align: center;
    font-size: var(--ha-font-size-m, 16px);
    line-height: 1.4;
  }
  ${scope} ha-control-slider {
    --control-slider-thickness: 132px;
    --control-slider-border-radius: var(--entity-info-brightness-radius, 999px);
    --control-slider-background: var(--entity-info-raised) !important;
    --control-slider-background-opacity: 1;
    --control-slider-tooltip-font-size: var(--ha-font-size-m);
    height: clamp(220px, 35vh, 286px);
    max-height: none;
    min-height: 0;
    width: 100%;
  }
  :host([${marker}][data-light-level]) ha-control-slider {
    --control-slider-color: var(--entity-info-light-color, var(--entity-info-raised)) !important;
  }
`);

const lightModes = sheet(`
  ${inLight} .thumb { display: none; }
`);

const lightTemperatureStyle = sheet(`
  ${scope} ha-control-slider {
    --control-slider-thickness: 132px;
    --control-slider-border-radius: 999px;
    height: clamp(220px, 35vh, 286px);
    max-height: none;
    min-height: 0;
  }
`);

const favoriteStyle = sheet(`
  ${inLight} {
    display: block;
    max-width: 100%;
  }
  ${inLight} .container:not(:has(.delete)) {
    flex-wrap: nowrap;
    justify-content: safe center;
    max-width: none;
    overflow-x: auto;
    padding: 6px;
    gap: 10px;
  }
  ${inLight} .favorite { flex: 0 0 auto; }
`);

function entityDialogFor(element) {
  for (let host = element; host; host = host.getRootNode().host) {
    if (host.localName === "ha-more-info-dialog") return host;
  }
}

function materialTheme(dialog) {
  return Boolean(dialog?.hass);
}

function numericSummary(state) {
  const domain = state?.entity_id?.split(".")[0];
  const numeric = domain === "zone" || (domain === "sensor" &&
    (state.attributes?.state_class || state.attributes?.unit_of_measurement));
  return Boolean(numeric &&
    (Number.isFinite(Number(state.state)) || ["unknown", "unavailable"].includes(state.state)));
}

const statusSummaryDomains = new Set([
  "ai_task", "assist_satellite", "binary_sensor", "calendar", "device_tracker", "event",
  "image", "notify", "person", "scene", "sensor", "stt", "sun", "tag", "timer_list", "todo", "tts", "update",
]);

function updateEntitySummary(element) {
  const state = element.localName === "state-info"
    ? element.getRootNode().host?.stateObj
    : element.stateObj ?? element.hass?.states[element.entityId];
  const numeric = numericSummary(state);
  element.toggleAttribute("data-entity-numeric-summary", numeric);
  element.toggleAttribute("data-entity-status-summary",
    !numeric && statusSummaryDomains.has(state?.entity_id?.split(".")[0]));
}

function updateLegacySummary(element) {
  updateEntitySummary(element);
  const value = element.shadowRoot?.querySelector(".state");
  if (!value) return;
  let unit = value.querySelector(".zone-count-unit");
  const state = element.stateObj;
  if (!element.hasAttribute(marker) || !state?.entity_id.startsWith("zone.") || !/^\d+$/.test(state.state)) {
    unit?.remove();
    return;
  }
  if (!unit) {
    unit = document.createElement("span");
    unit.className = "zone-count-unit";
    value.append(unit);
  }
  const hass = entityDialogFor(element)?.hass;
  const german = (hass?.locale?.language ?? hass?.language ?? "").startsWith("de");
  const singular = Number(state.state) === 1;
  const label = german ? (singular ? "Person" : "Personen") : (singular ? "person" : "people");
  unit.textContent = `\u00a0${label}`;
}

function compactHistory(element) {
  if (dedicatedHistory(element)) return true;
  for (let host = element; host; host = host.getRootNode().host) {
    if (host.matches(`ha-more-info-info[${marker}]`)) return true;
  }
  return false;
}

function dedicatedHistory(element) {
  for (let host = element; host; host = host.getRootNode().host) {
    if (host.localName === "ha-more-info-history-and-logbook") {
      return materialTheme(entityDialogFor(host));
    }
  }
  return false;
}

const timelineLegends = new WeakMap();
const timelineThemes = new WeakMap();

function compactSegment(renderItem, colors, args) {
  const item = renderItem(...args);
  const rectangle = item?.type === "group" ? item.children[0] : item;
  if (rectangle?.type !== "rect") return item;
  const { x, y, width, height } = rectangle.shape;
  const nativeColor = args[1].value(4);
  const axis = args[0].coordSys;
  const shortEvent = axis && width < 3 && nativeColor !== "#484a4e" && nativeColor !== "transparent";
  const markerWidth = shortEvent ? Math.min(3, axis.width) : width;
  const start = shortEvent
    ? Math.max(axis.x, Math.min(x + (width - markerWidth) / 2, axis.x + axis.width - markerWidth))
    : x;
  return {
    ...rectangle,
    z2: shortEvent ? (rectangle.z2 ?? 0) + 1 : rectangle.z2,
    style: { ...rectangle.style, fill: colors.get(args[1].value(3)) ?? rectangle.style.fill },
    shape: {
      x: start,
      y: y + height * 0.2,
      width: markerWidth,
      height: height * 0.6,
      r: Math.min(3, markerWidth / 2),
    },
  };
}

customElements.whenDefined("state-history-chart-timeline").then(Chart => {
  const generate = Chart.prototype._generateData;
  if (typeof generate !== "function") return;
  Chart.prototype._generateData = function (...args) {
    generate.apply(this, args);
    const themed = compactHistory(this);
    timelineThemes.set(this, themed);
    timelineLegends.delete(this);
    const series = this._chartData;
    if (!themed || series?.length !== 1 || typeof series[0].renderItem !== "function") return;
    const { data, renderItem } = series[0];
    if (!Array.isArray(data)) return;
    const palette = getComputedStyle(this);
    const neutral = palette.getPropertyValue("--md-sys-color-outline-variant").trim();
    const states = new Map(data.filter(item => typeof item.value?.[3] === "string")
      .map(({ value }) => {
        const [label, color] = value.slice(3);
        return [label, (color === "#484a4e" && neutral) || color];
      }));
    if (!states.size || states.size > 6) return;
    timelineLegends.set(this, states);
    this._chartData = [{ ...series[0], renderItem: (...params) => compactSegment(renderItem, states, params) }];
  };
});

for (const tag of ["statistics-chart", "state-history-chart-line"]) {
  customElements.whenDefined(tag).then(Chart => {
    const createOptions = Chart.prototype._createOptions;
    if (typeof createOptions !== "function") return;
    Chart.prototype._createOptions = function (...args) {
      const result = createOptions.apply(this, args);
      const dialog = entityDialogFor(this);
      const options = this._chartOptions;
      if (!options || !materialTheme(dialog)) return result;
      const locale = dialog.hass?.locale?.language;
      const changeAxis = (axis, horizontal) => ({
        ...axis,
        name: !horizontal && locale?.startsWith("de") && axis.name?.replace(/[\u2066-\u2069]/g, "") === "compartments"
          ? "Fächer" : axis.name,
        splitLine: horizontal ? { ...axis.splitLine, show: false } : {
          ...axis.splitLine,
          lineStyle: { ...axis.splitLine?.lineStyle, opacity: 0.45, type: "dashed" },
        },
      });
      this._chartOptions = {
        ...options,
        xAxis: Array.isArray(options.xAxis) ? options.xAxis.map(axis => changeAxis(axis, true))
          : options.xAxis && changeAxis(options.xAxis, true),
        yAxis: Array.isArray(options.yAxis) ? options.yAxis.map(axis => changeAxis(axis, false))
          : options.yAxis && changeAxis(options.yAxis, false),
      };
      return result;
    };
  });
}

customElements.whenDefined("ha-chart-base").then(Chart => {
  const setOptions = Chart.prototype._setChartOptions;
  const createOptions = Chart.prototype._createOptions;
  if (typeof setOptions !== "function") return;
  function styleOptions(chart, options, initial = false) {
    const parent = chart.getRootNode().host;
    const dialog = entityDialogFor(chart);
    if (!["statistics-chart", "state-history-chart-line"].includes(parent?.localName)
        || !materialTheme(dialog)) return options;
    let panel = parent;
    while (panel && panel.localName !== "ha-more-info-history") {
      panel = panel.parentElement ?? panel.getRootNode().host;
    }
    if (!panel) return options;
    const series = options.series ?? (initial ? chart._getSeries?.() : undefined);
    if (!series) return options;
    const color = series.find(series =>
      series.type === "line" && series.data?.length && !series.stack && CSS.supports("color", series.color)
    )?.color;
    if (color) {
      panel.style.setProperty("--entity-chart-tint", color);
      panel.setAttribute("data-entity-chart-tint", "");
    }
    const raw = document.documentElement.dataset.materialDesignCurveSettings;
    const axes = chart.options?.yAxis;
    const yAxis = Array.isArray(axes) ? axes[0] : axes;
    const unit = (parent.unit ?? yAxis?.name)?.replace(/[\u2066-\u2069]/g, "").trim();
    if (!raw) return options;
    const { temperature, entities } = JSON.parse(raw);
    const id = dialog.entityId ?? dialog._entityId;
    const state = dialog.hass?.states?.[id];
    const configuredRule = Object.hasOwn(entities ?? {}, id) ? entities[id] : undefined;
    const rule = supportsCurve(state) && state.attributes.unit_of_measurement?.trim() === unit
      && (!configuredRule?.unit || configuredRule.unit === state.attributes.unit_of_measurement)
      ? configuredRule : undefined;
    if (options.visualMap) return options;
    const { visualMap } = colorTemperatureCurve({ ...options, series }, unit, temperature, rule);
    if (!visualMap) return options;
    const colorTooltip = tooltip => {
      if (typeof tooltip?.formatter !== "function") return tooltip;
      const { formatter } = tooltip;
      const statistics = new Set(visualMap.seriesIndex.map(index => series[index].id?.replace(/-mean$/, "")));
      return {
        ...tooltip,
        formatter(params, ...args) {
          if (!Array.isArray(params)) return formatter.call(this, params, ...args);
          const colored = params.map(param => {
            const values = param.value;
            const sibling = typeof param.seriesId === "string" && /-(min|max)$/.test(param.seriesId)
              && statistics.has(param.seriesId.replace(/-(min|max)$/, ""));
            if (!visualMap.seriesIndex.includes(param.seriesIndex) && !sibling) return param;
            // HA plots the maximum as part of a stacked band; the third slot stores the actual maximum.
            const color = curveColorAt(visualMap, values?.[2] ?? values?.[1]);
            return color ? { ...param, color } : param;
          });
          return formatter.call(this, colored, ...args);
        },
      };
    };
    return {
      ...options,
      visualMap,
      ...(options.tooltip && {
        tooltip: Array.isArray(options.tooltip) ? options.tooltip.map(colorTooltip) : colorTooltip(options.tooltip),
      }),
    };
  }
  if (typeof createOptions === "function") {
    Chart.prototype._createOptions = function (...args) {
      return styleOptions(this, createOptions.apply(this, args), true);
    };
  }
  Chart.prototype._setChartOptions = function (options) {
    return setOptions.call(this, styleOptions(this, options));
  };
});

function updateTimeline(chart) {
  const themed = compactHistory(chart);
  if (timelineThemes.get(chart) !== themed && chart._chartData) {
    timelineThemes.set(chart, themed);
    chart.requestUpdate("data");
  }
  const states = themed && timelineLegends.get(chart);
  let legend = chart.shadowRoot?.querySelector(".entity-history-legend");
  if (!states) {
    legend?.remove();
    return;
  }
  const signature = JSON.stringify([...states]);
  if (legend?.dataset.states === signature) return;
  if (!legend) {
    legend = document.createElement("div");
    legend.className = "entity-history-legend";
    chart.shadowRoot.append(legend);
  }
  legend.dataset.states = signature;
  legend.replaceChildren(...Array.from(states, ([label, color]) => {
    const entry = document.createElement("span");
    entry.textContent = label;
    entry.style.setProperty("--entity-history-swatch", color ?? "transparent");
    return entry;
  }));
}

function adoptStyle(shadow, styles) {
  if (shadow && !shadow.adoptedStyleSheets.includes(styles)) {
    shadow.adoptedStyleSheets = [...shadow.adoptedStyleSheets, styles];
  }
}

function updateLogbookPreview(panel) {
  const themed = compactHistory(panel);
  panel.toggleAttribute("data-entity-history-preview", themed);
  const logbook = panel.shadowRoot?.querySelector("ha-logbook");
  if (logbook) logbook.maxEntries = themed ? 6 : 100;
}

function styleBrightness(control) {
  const dialog = entityDialogFor(control);
  if (!dialog) return;
  const slider = control.shadowRoot?.querySelector("ha-control-slider");
  if (!slider) return;
  if (!materialTheme(dialog)) return;
  const state = control.stateObj;
  control.toggleAttribute("data-entity-info-light-off", state?.state === "off");
  // Keep HA's live color, including white temperature and dim-only lights.
  const nativeColor = slider.style.getPropertyValue("--control-slider-color");
  control.style.setProperty("--entity-info-light-color", nativeColor);
  const lightOn = state?.state === "on";
  const hass = dialog.hass;
  const brightness = state?.attributes.brightness;
  const value = lightOn && Number.isFinite(brightness)
    ? new Intl.NumberFormat(hass?.locale?.language, { style: "percent" }).format(brightness / 255)
    : state && hass?.formatEntityState(state);
  control.setAttribute("data-light-level", value ?? "");
  control.setAttribute("data-brightness-label", slider.label ?? "");
  slider.vertical = true;
  // HA maps the gesture against its event target. Use the full, stationary track.
  slider.showHandle = false;
}

function refreshLight(light) {
  const root = light.shadowRoot;
  if (!root || !light.hasAttribute(marker)) return;
  light.toggleAttribute("data-material-you-light-on", light.stateObj?.state === "on");
  light.toggleAttribute("data-entity-info-light-modes", Boolean(root.querySelector("ha-icon-button-group")));
  const brightness = root.querySelector("ha-state-control-light-brightness");
  light.toggleAttribute("data-entity-info-light-brightness", Boolean(brightness));
  if (brightness) styleBrightness(brightness);
  const effects = root.querySelector("ha-control-select-menu");
  if (effects) effects.showArrow = !effects.disabled;
}

const settingsStyle = sheet(`
  :host([${marker}]) {
    display: flex;
    flex-direction: column;
    max-block-size: var(--entity-dialog-available, none);
    --entity-settings-field: var(--md-sys-color-surface-container-highest, var(--entity-info-raised));
    --entity-settings-hover: color-mix(in srgb, var(--entity-settings-field), var(--entity-info-ink) 6%);
    --entity-settings-radius: 20px;
    --entity-settings-focus: var(--md-sys-color-primary, var(--primary-color));
    --entity-settings-outline: color-mix(in srgb, var(--entity-info-ink) 34%, var(--entity-settings-field));
    --entity-settings-row: color-mix(in srgb, var(--entity-info-panel), var(--entity-info-ink) 4%);
  }
  :host([${marker}]) .form {
    min-block-size: 0;
    overflow: auto;
    overscroll-behavior: contain;
  }
  :host([${marker}]) .buttons {
    position: static;
    flex: none;
    background: transparent;
    border-block-start: 0;
    box-shadow: none;
  }
`);

const settingsEditorStyle = sheet(`
  :host([${marker}]) :is(.main-entity, .device-area, .menu-item, ha-list-item-switch) {
    background: var(--entity-settings-row);
    border-radius: var(--entity-settings-radius);
    --ha-row-item-padding-inline: 16px;
  }
  :host([${marker}]) > :is(ha-list-base, ha-list-item-switch, .device-area) {
    margin-block-start: 8px;
  }
  :host([${marker}]) ha-alert {
    margin-block-start: 8px;
  }
  :host([${marker}]) .menu-item {
    margin-block: 0;
  }
  :host([${marker}]) .menu-item + .menu-item {
    margin-block-start: var(--ha-space-2, 8px);
  }
  :host([${marker}]) ha-input.entityId {
    --ha-input-padding-bottom: 0;
  }
  :host([${marker}]) ha-input.entityId::part(wa-hint) {
    min-height: 0;
  }
  :host([${marker}]) :is(.main-entity, .device-area) > [slot="headline"] {
    white-space: normal;
    overflow-wrap: anywhere;
  }
`);

const entityAlertStyle = sheet(`
  :host([${marker}]) {
    display: block;
    min-inline-size: 0;
    --ha-alert-padding: 10px 12px;
  }
  :host([${marker}]) .issue-type::after {
    border-radius: var(--entity-settings-radius, 20px);
  }
`);

const settingsInputStyle = sheet(`
  :host([data-entity-info-in-content]) wa-input::part(base) {
    background: var(--entity-info-raised);
    border-radius: 16px;
  }
  :host([data-entity-info-in-content]) wa-input::part(base)::after {
    content: none;
  }
  :host([data-entity-info-in-content]:focus-within) wa-input:not(.invalid)::part(base) {
    box-shadow: inset 0 0 0 2px var(--entity-info-accent);
  }
  :host([${marker}][appearance="material"]) wa-input::part(base) {
    background: var(--entity-settings-field);
    border-radius: var(--entity-settings-radius);
  }
  :host([${marker}][appearance="material"]) wa-input:is([disabled], [readonly])::part(base) {
    background: var(--entity-settings-row);
  }
  :host([${marker}][appearance="material"]:not([disabled], [readonly])) wa-input:not([disabled], [readonly])::part(base) {
    box-shadow: inset 0 0 0 1px var(--entity-settings-outline);
  }
  :host([${marker}][appearance="material"]) wa-input::part(base)::after {
    content: none;
  }
  :host([${marker}][appearance="material"]:not([disabled], [readonly])) wa-input:not([disabled], [readonly])::part(base):hover {
    background: var(--entity-settings-hover);
  }
  :host([${marker}][appearance="material"]:focus-within:not([disabled], [readonly])) wa-input:not([disabled], [readonly], .invalid)::part(base) {
    box-shadow: inset 0 0 0 2px var(--entity-settings-focus);
  }
  :host([${marker}][appearance="material"]) wa-input.invalid:not([disabled])::part(base) {
    box-shadow: inset 0 0 0 2px var(--ha-color-border-danger-normal);
  }
`);

const settingsPickerStyle = sheet(`
  :host([${marker}]) .field {
    background: var(--entity-settings-field);
    border-radius: var(--entity-settings-radius);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--entity-settings-outline), transparent 35%);
  }
  :host([${marker}]) .field::after {
    content: none;
  }
  :host([${marker}]) .field:hover {
    background: var(--entity-settings-hover);
  }
  :host([${marker}]) .field:focus-within {
    box-shadow: inset 0 0 0 2px var(--entity-settings-focus);
  }
`);

const settingsLabelsStyle = sheet(`
  :host([${marker}]) ha-chip-set {
    background: var(--entity-settings-field);
    border-radius: var(--entity-settings-radius);
    border-bottom: 0;
  }
`);

const componentStyles = new Map();
const dialogScrollObservers = new WeakMap();

function fitDialogScrollRegion(element, regionSelector) {
  const region = element.shadowRoot?.querySelector(regionSelector);
  let viewport = element;
  while (viewport && !viewport.matches(".content.ha-scrollbar")) {
    viewport = viewport.parentElement ?? viewport.getRootNode().host;
  }
  const existing = dialogScrollObservers.get(element);
  if (!element.hasAttribute(marker) || !region || !viewport) {
    existing?.observer.disconnect();
    dialogScrollObservers.delete(element);
    element.style.removeProperty("--entity-dialog-available");
    return;
  }
  if (existing?.region === region && existing.viewport === viewport) return;
  existing?.observer.disconnect();

  const fit = () => {
    const scrollTop = region.scrollTop;
    element.style.removeProperty("--entity-dialog-available");
    const overflow = viewport.scrollHeight - viewport.clientHeight;
    if (overflow <= 1) return;
    const available = element.offsetHeight - overflow;
    const fixedContent = element.offsetHeight - region.offsetHeight;
    // Keep room for at least two lines before falling back to native scrolling.
    if (available - fixedContent < 48) return;
    element.style.setProperty("--entity-dialog-available", `${available}px`);
    region.scrollTop = scrollTop;
  };
  const observer = new ResizeObserver(fit);
  observer.observe(viewport);
  observer.observe(element);
  dialogScrollObservers.set(element, { observer, region, viewport });
  fit();
}

const climateControlStyle = sheet(`
  :host([${marker}]) ha-state-control-climate-temperature {
    max-inline-size: 100%;
  }
`);

function visitDialog(root, visit) {
  for (const element of root?.querySelectorAll("*") ?? []) {
    visit(element);
    if (element.shadowRoot) visitDialog(element.shadowRoot, visit);
  }
}

function styleComponent(tag, sheet, update, ancestor) {
  customElements.whenDefined(tag).then(Component => {
    const applyStyle = element => {
      const dialog = entityDialogFor(element);
      const themed = materialTheme(dialog);
      const parents = new Set();
      if (themed) {
        for (let host = element.getRootNode().host; host && host !== dialog; host = host.getRootNode().host) {
          parents.add(host.localName);
        }
      }
      const styled = themed && (!ancestor || ancestor.some(tagName => parents.has(tagName)));
      element.toggleAttribute(marker, styled);
      if (styled) adoptStyle(element.shadowRoot, sheet);
      element.toggleAttribute("data-entity-info-in-google-switch",
        parents.has("more-info-switch") || parents.has("more-info-input_boolean"));
      element.toggleAttribute("data-entity-info-in-light", parents.has("more-info-light"));
      element.toggleAttribute("data-entity-info-in-brightness", parents.has("ha-state-control-light-brightness"));
      if (tag === "ha-input") {
        element.toggleAttribute("data-entity-info-in-content",
          styled && !parents.has("ha-more-info-settings"));
      }
      if (tag === "ha-control-slider") {
        element.toggleAttribute("data-entity-info-in-light-temperature", parents.has("light-color-temp-picker"));
      }
      update?.(element);
    };
    componentStyles.set(tag, applyStyle);
    const updated = Component.prototype.updated;
    Component.prototype.updated = function (...args) {
      updated?.apply(this, args);
      applyStyle(this);
    };
    const dialog = document.querySelector("home-assistant")?.shadowRoot?.querySelector("ha-more-info-dialog");
    visitDialog(dialog?.shadowRoot, element => {
      if (element.localName === tag) applyStyle(element);
    });
  });
}

const nativeControls = ["button", "input_button", "input_datetime", "input_number", "input_select",
  "input_text", "number", "scene", "select", "text"];
const nativePanels = ["automation", "calendar", "camera", "conversation", "image", "input_datetime",
  "person", "remote", "scene", "script", "siren", "sun", "timer_list", "update", "weather"];
styleComponent("ha-alert", entityAlertStyle);
for (const domain of nativeControls) styleComponent(`state-card-${domain}`, nativeControlStyle);
styleComponent("state-card-toggle", nativeControlStyle);
styleComponent("hui-tile-card", sceneTileStyle, element => {
  const dialog = entityDialogFor(element);
  element.toggleAttribute("data-entity-scene-tile", element.hasAttribute(marker) &&
    dialog?.shadowRoot?.querySelector("ha-more-info-info")?.entityId?.startsWith("scene."));
}, ["more-info-content"]);
for (const domain of nativePanels) {
  styleComponent(`more-info-${domain}`, nativeContentStyle, element => {
    const themed = element.hasAttribute(marker);
    const hasContent = [...(element.shadowRoot?.children ?? [])].some(child => child.localName !== "style");
    element.toggleAttribute("data-entity-content-panel", themed && hasContent);
    element.toggleAttribute("data-entity-content-empty", themed && !hasContent);
    if (domain === "update") {
      const hasNotices = themed && Boolean(element.shadowRoot.querySelector("ha-alert"));
      element.toggleAttribute("data-entity-update-notices", hasNotices);
      fitDialogScrollRegion(element, hasNotices ? ".content" : ".content > ha-markdown:not(.hidden)");
    }
  });
}
for (const tag of ["more-info-update", "entity-registry-settings"]) {
  customElements.whenDefined(tag).then(Component => {
    const disconnect = Component.prototype.disconnectedCallback;
    Component.prototype.disconnectedCallback = function () {
      dialogScrollObservers.get(this)?.observer.disconnect();
      dialogScrollObservers.delete(this);
      disconnect?.call(this);
    };
  });
}
styleComponent("ha-markdown", updateNotesStyle, undefined, ["more-info-update"]);

function styleGoogleSwitch(control) {
  const themed = control.hasAttribute(marker);
  control.toggleAttribute("data-material-you-google-switch", themed);
  if (!themed) return;
  // An open browser can still have the previous module cached.
  control.removeAttribute("data-material-you-switch-row");
  control.removeAttribute("data-material-you-switch-on");
}

function restoreNativeSwitchDirection(control) {
  if (!control.hasAttribute("data-entity-info-in-google-switch")) return;
  const toggle = control.shadowRoot?.querySelector("ha-control-switch");
  if (!toggle) return;
  toggle.vertical = true;
  toggle.reversed = true;
  toggle.removeAttribute("data-entity-info-horizontal");
}

for (const [tag, styles] of [
  ["more-info-content", contentStyle],
  ["ha-more-info-state-header", stateStyle],
  ["ha-more-info-history", historyStyle],
  ["ha-more-info-history-and-logbook", historyPanelStyle],
  ["ha-logbook-renderer", logbookListStyle],
  ["ha-logbook-entry", logbookEntryStyle],
  ["more-info-media_player", mediaStyle],
  ["more-info-climate", climateControlStyle],
  ["ha-state-control-cover", coverStyle],
  ["ha-control-select-menu", menuStyle],
  ["ha-control-button", buttonStyle],
  ["ha-control-slider", sliderStyle],
  ["ha-control-switch", switchStyle],
  ["ha-icon-button-group", lightModes],
  ["light-color-temp-picker", lightTemperatureStyle],
  ["ha-more-info-favorites", favoriteStyle],
]) styleComponent(tag, styles);
styleComponent("entity-registry-settings", settingsStyle,
  element => fitDialogScrollRegion(element, ".form"), ["ha-more-info-settings"]);
for (const [tag, styles] of [
  ["entity-registry-settings-editor", settingsEditorStyle],
  ["ha-picker-field", settingsPickerStyle],
  ["ha-labels-picker", settingsLabelsStyle],
]) styleComponent(tag, styles, undefined, ["ha-more-info-settings"]);
styleComponent("ha-input", settingsInputStyle, undefined,
  ["ha-more-info-settings", "state-card-content", "more-info-content"]);
styleComponent("ha-more-info-info", infoStyle, element => {
  updateEntitySummary(element);
  const domain = element.entityId?.split(".")[0];
  element.toggleAttribute("data-entity-native-control",
    nativeControls.includes(domain) || domain === "automation" || domain === "remote");
  element.toggleAttribute("data-entity-update", element.entityId?.startsWith("update.") ?? false);
});
styleComponent("state-info", stateStyle, updateEntitySummary);
styleComponent("state-card-display", legacyStateStyle, updateLegacySummary);
styleComponent("state-card-event", legacyStateStyle, updateEntitySummary);
styleComponent("state-card-update", legacyStateStyle, updateEntitySummary);
styleComponent("ha-more-info-logbook", historyStyle, panel => {
  adoptStyle(panel.shadowRoot, logbookPreviewStyle);
  updateLogbookPreview(panel);
});
styleComponent("ha-state-control-toggle", switchSize, restoreNativeSwitchDirection);
styleComponent("more-info-switch", switchLayout, styleGoogleSwitch);
styleComponent("more-info-input_boolean", switchLayout, styleGoogleSwitch);
styleComponent("more-info-light", lightStyle, refreshLight);
styleComponent("ha-state-control-light-brightness", brightnessStyle, styleBrightness);
styleComponent("state-history-chart-timeline", timelineStyle, updateTimeline);

function styleDialog(dialog) {
  const themed = materialTheme(dialog);
  const changed = dialog.hasAttribute(marker) !== themed;
  dialog.toggleAttribute(marker, themed);
  adoptStyle(dialog.shadowRoot, dialogStyle);
  if (changed) visitDialog(dialog.shadowRoot, element => componentStyles.get(element.localName)?.(element));
}

// A stale history entry can leave HA waiting for a dialog that no longer exists.
window.addEventListener("hass-more-info", event => {
  const state = history.state;
  if (!event.detail?.entityId || state?.dialog !== "ha-more-info-dialog") return;
  if (new URLSearchParams(location.search).has("more-info-entity-id")) return;
  const app = event.composedPath().find(element => element.localName === "home-assistant");
  if (!app?.shadowRoot || app.shadowRoot.querySelector("ha-more-info-dialog")) return;
  const { dialog: orphanedDialog, ...pageState } = state;
  history.replaceState(pageState, "");
}, { capture: true });

customElements.whenDefined("ha-more-info-dialog").then(Dialog => {
  const updated = Dialog.prototype.updated;
  Dialog.prototype.updated = function (...args) {
    updated?.apply(this, args);
    styleDialog(this);
  };
  const app = document.querySelector("home-assistant");
  const existing = app?.shadowRoot?.querySelector("ha-more-info-dialog");
  if (existing) styleDialog(existing);
});

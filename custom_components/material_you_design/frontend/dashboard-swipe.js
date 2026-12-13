const controls = [
  "input", "select", "textarea", "[contenteditable=true]", "[role=slider]", "[data-studio-no-swipe]",
  "ha-slider", "ha-control-slider", "ha-control-scrubber", "ha-tab-group", "ha-dropdown",
  "hui-map-card", "map-card", "canvas", "video", "remote-touchpad", "remote-dialog",
  "swipe-card", "css-swipe-card", "simple-swipe-card", ".swiper", ".embla__container",
  ".bubble-button-slider-container", "slider-button-card", "slide-confirm-slider",
].join(",");

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const swipeThreshold = 9;
let gesture;
let dashboards;
let listening = false;

async function skipThermostatEntranceOnSwipe() {
  const tag = "better-thermostat-normal-climate-card";
  await customElements.whenDefined(tag);
  const prototype = customElements.get(tag).prototype;
  const updated = prototype.updated;
  const style = new CSSStyleSheet();
  style.replaceSync(":host, ha-card { animation-name: none !important; }");
  prototype.updated = function (...args) {
    updated?.apply(this, args);
    if (!this.shadowRoot || this.shadowRoot.adoptedStyleSheets.includes(style)) return;
    for (let node = this; node; node = node.parentElement ?? node.getRootNode().host) {
      if (node.localName !== "hui-view") continue;
      if (node.hasAttribute("data-studio-swipe-preview")) {
        this.shadowRoot.adoptedStyleSheets.push(style);
      }
      break;
    }
  };
}

function excluded(path, view) {
  for (const element of path) {
    if (element === view) break;
    if (!(element instanceof Element)) continue;
    if (element.matches(controls)) return true;
    if (element.matches(".tile.google-home") &&
        element.shadowRoot?.querySelector("hui-card-features")) return true;
    if (element.scrollWidth > element.clientWidth + 2 &&
        /auto|scroll/.test(getComputedStyle(element).overflowX)) return true;
  }
  return false;
}

function visibleTabs(root, views) {
  return [...root.shadowRoot.querySelectorAll("ha-tab-group-tab[data-path]")]
    .filter(tab => !tab.disabled && !tab.classList.contains("hide-tab"))
    .map(tab => Number(tab.getAttribute("panel")))
    .filter(index => views[index] && !views[index].subview);
}

function adjacentView(root, tabs, index, step) {
  const adjacent = index + step;
  return tabs[root.lovelace.config.swipe_nav?.wrap === false
    ? adjacent : (adjacent + tabs.length) % tabs.length];
}

function start(event) {
  if (gesture?.settling) return;
  if (gesture) clear(gesture);
  if (event.touches.length !== 1) return;

  const path = event.composedPath();
  const live = path.find(element => element.localName === "hui-view");
  const root = path.find(element => element.localName === "hui-root");
  if (!live || !root || root.embedded || root._editMode || !root._viewCache ||
      typeof root._selectView !== "function" || typeof root._navigateToView !== "function") return;
  if (dashboards && !dashboards.has(location.pathname.split("/")[1])) return;
  const container = live.parentElement;
  if (container?.localName !== "hui-view-container" || live.getRootNode().host !== root) return;
  const views = root.lovelace?.config?.views;
  if (!views?.[live.index] || views[live.index].subview || excluded(path, live)) return;
  const tabs = visibleTabs(root, views);
  const index = tabs.indexOf(live.index);
  if (index < 0 || tabs.length < 2) return;

  const touch = event.touches[0];
  const bounds = container.getBoundingClientRect();
  if (touch.clientX < bounds.left + 20 || touch.clientX > bounds.right - 20 || !bounds.width) return;
  gesture = {
    root, live, container, views, tabs, index,
    rtl: getComputedStyle(root).direction === "rtl",
    x: touch.clientX, y: touch.clientY, id: touch.identifier,
    route: location.pathname, offset: 0, renderedOffset: 0,
  };
}

function showNeighbor(state, direction, next) {
  const { root, container, live } = state;
  const cached = root._viewCache?.[next];
  const preview = cached?.localName === "hui-view" && !cached.isConnected
    ? cached : document.createElement("hui-view");
  const layer = preview;
  preview.index = next;
  preview.lovelace = root.lovelace;
  preview.hass = root.hass;
  preview.narrow = root.narrow;
  const parent = container.getBoundingClientRect();
  const page = live.getBoundingClientRect();
  const contentInset = page.top - parent.top;
  const originalStyle = layer.getAttribute("style");
  state.restorePreviewStyle = () => {
    if (originalStyle === null) layer.removeAttribute("style");
    else layer.setAttribute("style", originalStyle);
    layer.inert = false;
    layer.removeAttribute("aria-hidden");
    delete layer.dataset.studioSwipePreview;
  };
  layer.inert = true;
  layer.setAttribute("aria-hidden", "true");
  layer.dataset.studioSwipePreview = "";
  layer.style.cssText += `
    position:absolute; inset-inline:0; z-index:2;
    display:flex; flex-direction:column; box-sizing:border-box;
    pointer-events:none; overflow:visible;
    will-change:transform;
    background:var(--lovelace-background, var(--primary-background-color));
  `;
  layer.style.transform = `translateX(${direction * parent.width}px)`;
  state.previousOverflow = container.style.overflowX;
  state.previousTranslate = live.style.translate;
  state.previousWillChange = live.style.willChange;
  state.contentInset = contentInset;
  state.width = parent.width;
  state.direction = direction;
  state.next = next;
  state.layer = layer;
  state.preview = preview;
  alignPreview();
  container.style.overflowX = "clip";
  container.insertBefore(layer, live);
}

function alignPreview() {
  if (!gesture?.layer) return;
  const top = gesture.container.getBoundingClientRect().top;
  if (gesture.adopted) return;
  const previewTop = Math.max(0, -top) + gesture.contentInset;
  gesture.layer.style.top = `${previewTop}px`;
  gesture.layer.style.height = `${Math.max(0, innerHeight - top - previewTop)}px`;
  // The transformed view is the containing block for docked badges.
  gesture.layer.style.setProperty("--studio-swipe-badge-offset", `${-top - previewTop}px`);
}

function scheduleDraw(state) {
  if (state.frame) return;
  state.drawAt ??= performance.now();
  state.frame = requestAnimationFrame(now => draw(state, now));
}

function draw(state, now) {
  state.frame = 0;
  if (gesture !== state) return;
  // Touch samples can arrive less often than display frames. Ease subpixel
  // movement between samples without rounding to whole pixels.
  const elapsed = Math.min(16, Math.max(0, now - state.drawAt));
  state.drawAt = now;
  const remaining = state.offset - state.renderedOffset;
  const response = Math.abs(remaining) > 24 ? 6 : 13;
  state.renderedOffset = Math.abs(remaining) <= .15
    ? state.offset
    : state.renderedOffset + remaining * (1 - Math.exp(-elapsed / response));
  state.live.style.translate = `${-state.direction * state.renderedOffset}px`;
  state.layer.style.transform = `translateX(${state.direction * (state.width - state.renderedOffset)}px)`;
  if (state.renderedOffset !== state.offset) scheduleDraw(state);
  else state.drawAt = undefined;
}

function move(event) {
  const state = gesture;
  if (!state || state.settling) return;
  const touch = event.touches[0];
  if (!state.live.isConnected || location.pathname !== state.route ||
      event.touches.length !== 1 || touch?.identifier !== state.id) {
    clear(state);
    return;
  }
  const dx = touch.clientX - state.x;
  const dy = touch.clientY - state.y;
  if (!state.layer) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) < swipeThreshold) return;
    if (Math.abs(dx) < Math.abs(dy) * 1.3 || !event.cancelable) {
      clear(state);
      return;
    }
    const direction = dx < 0 ? 1 : -1;
    const next = adjacentView(state.root, state.tabs, state.index, state.rtl ? -direction : direction);
    if (next === undefined) {
      clear(state);
      return;
    }
    showNeighbor(state, direction, next);
    if (!reducedMotion.matches) {
      state.live.style.setProperty("--studio-swipe-badge-offset", `${-state.contentInset}px`);
      state.live.style.willChange = "translate";
    } else {
      state.layer.style.visibility = "hidden";
    }
  }

  // Capture before the legacy dashboard listener; it must not also turn the page.
  if (event.cancelable) event.preventDefault();
  event.stopPropagation();
  const now = performance.now();
  // Don't suddenly apply the distance already used to recognize the swipe.
  const offset = Math.min(state.width, Math.max(0, -state.direction * dx - swipeThreshold));
  if (state.sampleAt !== undefined && now > state.sampleAt) {
    state.velocity = (offset - state.offset) / (now - state.sampleAt);
  }
  state.sampleAt = now;
  state.offset = offset;
  if (!reducedMotion.matches) scheduleDraw(state);
}

function clear(state = gesture) {
  if (!state || gesture !== state) return;
  gesture = undefined;
  if (!state.layer) return;
  state.restoreSelection?.();
  cancelAnimationFrame(state.frame);
  for (const animation of state.animations ?? []) animation.cancel();
  state.container.style.overflowX = state.previousOverflow;
  state.live.style.translate = state.previousTranslate;
  state.live.style.willChange = state.previousWillChange;
  state.live.style.removeProperty("--studio-swipe-badge-offset");
  if (!state.adopted) {
    state.restorePreviewStyle();
    state.layer.remove();
  }
}

function reusePreviewOnSelection(state) {
  const { root, next, preview, container } = state;
  const select = root._selectView;
  if (typeof select !== "function" || !root._viewCache) return;
  const previous = Object.getOwnPropertyDescriptor(root, "_selectView");
  const restore = () => {
    if (previous) Object.defineProperty(root, "_selectView", previous);
    else delete root._selectView;
  };
  state.restoreSelection = () => {
    if (root._selectView === selectWithPreview) restore();
  };
  function selectWithPreview(index) {
    restore();
    if (index !== next || root.lovelace.config.views !== state.views || root._editMode) {
      return select.call(this, index);
    }

    // Let HA update its route, tab and cache as usual, using the view
    // that was already visible during the gesture.
    root._viewCache[next] = preview;
    const append = container.appendChild;
    const previousAppend = Object.getOwnPropertyDescriptor(container, "appendChild");
    container.appendChild = function (node) {
      if (node !== preview || preview.parentElement !== this) return append.call(this, node);
      // The outgoing view has just been removed by HA. If the preview
      // is already the active child, no cards need to be reconnected.
      state.adopted = true;
      state.animations?.[1]?.cancel();
      state.restorePreviewStyle();
      if (window.scrollY) window.scrollTo({ top: 0, behavior: "instant" });
      return this.lastElementChild === preview ? node : append.call(this, node);
    };
    try {
      return select.call(this, index);
    } finally {
      if (previousAppend) Object.defineProperty(container, "appendChild", previousAppend);
      else delete container.appendChild;
    }
  }
  root._selectView = selectWithPreview;
}

function waitForNativeView(state) {
  const { container, next } = state;
  return new Promise(resolve => {
    const observer = new MutationObserver(check);
    const timeout = setTimeout(() => {
      observer.disconnect();
      resolve(null);
    }, 750);
    function check() {
      const view = container.lastElementChild;
      if (view?.localName !== "hui-view" || view.index !== next ||
          view.hasAttribute("data-studio-swipe-preview")) return;
      observer.disconnect();
      clearTimeout(timeout);
      resolve(view);
    }
    observer.observe(container, { childList: true });
    check();
  });
}

function hasPendingMarkdown(root) {
  for (const element of root?.querySelectorAll("*") ?? []) {
    if (element.localName === "hui-markdown-card" && element._config?.content &&
        !element._templateResult && !element._error) {
      const { top, bottom } = element.getBoundingClientRect();
      if (top < innerHeight && bottom >= 0) return true;
    }
    if (element.shadowRoot && hasPendingMarkdown(element.shadowRoot)) return true;
  }
  return false;
}

async function waitForPreview(state) {
  const gracePeriod = 120;
  const deadline = performance.now() + gracePeriod;
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  await Promise.race([
    Promise.resolve(state.preview.initialRenderComplete),
    new Promise(resolve => setTimeout(resolve, gracePeriod)),
  ]);
  // Lovelace can finish mounting before a Markdown template returns its
  // first value. Give on-screen cards the remainder of the same budget.
  while (gesture === state && performance.now() < deadline &&
      hasPendingMarkdown(state.preview._layoutElement?.shadowRoot)) {
    await frame();
  }
}

async function settle(state, commit) {
  state.settling = true;
  if (!reducedMotion.matches) {
    if (commit) await waitForPreview(state);
    if (gesture !== state) return;
    cancelAnimationFrame(state.frame);
    const { direction, renderedOffset: offset, width, live, layer } = state;
    const end = commit ? width : 0;
    const distance = Math.abs(end - offset) / width;
    const timing = { duration: 125 + 115 * distance, easing: "cubic-bezier(.22, .61, .36, 1)", fill: "forwards" };
    state.animations = [
      live.animate([{ translate: `${-direction * offset}px` }, { translate: `${-direction * end}px` }], timing),
      layer.animate([
        { transform: `translateX(${direction * (width - offset)}px)` },
        { transform: `translateX(${direction * (width - end)}px)` },
      ], timing),
    ];
    await Promise.allSettled(state.animations.map(animation => animation.finished));
  }
  if (gesture !== state) return;
  if (!commit || !state.live.isConnected || location.pathname !== state.route) {
    clear(state);
    return;
  }
  const { root, next, views } = state;
  state.committing = true;
  try {
    reusePreviewOnSelection(state);
    root._navigateToView(views[next].path || next);
    const incoming = await waitForNativeView(state);
    if (!incoming) return;
    await Promise.race([
      Promise.resolve(incoming.initialRenderComplete).then(() =>
        new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))),
      new Promise(resolve => setTimeout(resolve, 750)),
    ]);
  } finally {
    clear(state);
  }
}

function end(event) {
  const state = gesture;
  if (!state || state.settling) return;
  if (!state.layer) {
    clear(state);
    return;
  }
  event.stopPropagation();
  const flick = state.offset > 28 && state.velocity > .5 && performance.now() - state.sampleAt < 90;
  void settle(state, event.type === "touchend" && (state.offset >= state.width * .28 || flick))
    .catch(error => {
      clear(state);
      console.warn("Material Studio: swipe navigation", error);
    });
}

export function enableDashboardSwipe(selected) {
  dashboards = Array.isArray(selected) ? new Set(selected) : undefined;
  if (listening) return;
  listening = true;
  void skipThermostatEntranceOnSwipe();
  window.addEventListener("touchstart", start, { passive: true, capture: true });
  window.addEventListener("touchmove", move, { passive: false, capture: true });
  window.addEventListener("touchend", end, { passive: true, capture: true });
  window.addEventListener("touchcancel", end, { passive: true, capture: true });
  window.addEventListener("scroll", alignPreview, { passive: true });
  window.addEventListener("location-changed", () => { if (!gesture?.committing) clear(); });
  for (const event of ["resize", "pageshow", "pagehide", "popstate"]) {
    window.addEventListener(event, () => clear());
  }
  document.addEventListener("visibilitychange", () => clear());
}

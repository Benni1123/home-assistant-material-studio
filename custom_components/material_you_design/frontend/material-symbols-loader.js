const prefixes = ["m3o", "m3of", "m3r", "m3rf", "m3s", "m3sf"];
const emptyIcon = { path: "" };

function cachedRequest(load, fallback) {
  const requests = new Map();
  return key => {
    if (!requests.has(key)) {
      requests.set(key, load(key).catch(() => {
        requests.delete(key);
        return fallback;
      }));
    }
    return requests.get(key);
  };
}

async function fetchResource(url, parse) {
  for (const delay of [0, 250, 1000]) {
    if (delay) await new Promise(resolve => setTimeout(resolve, delay));
    try {
      const response = await fetch(url);
      if (response.status === 404) break;
      if (response.ok) return await parse(response);
    } catch {
      // A temporary connection failure must not be cached as a missing icon.
    }
  }
  throw new Error(`Material Symbols: ${url} is unavailable`);
}

async function parseIcon(response) {
  const svg = new DOMParser().parseFromString(await response.text(), "image/svg+xml").documentElement;
  const path = [...svg.querySelectorAll("path[d]")].map(node => node.getAttribute("d")).join(" ");
  if (svg.localName !== "svg" || !path) throw new Error("Invalid Material Symbols SVG");
  return { path, viewBox: svg.getAttribute("viewBox") || "0 0 24 24" };
}

const providers = new Map(prefixes.map(prefix => {
  const url = `/material_symbols/${prefix}`;
  const icon = cachedRequest(name => fetchResource(`${url}/${encodeURIComponent(name)}.svg`, parseIcon), emptyIcon);
  const list = cachedRequest(() => fetchResource(`${url}/icons.json`, async response => {
    const icons = await response.json();
    if (!Array.isArray(icons) || !icons.length) throw new Error("Missing Material Symbols list");
    return icons.filter(entry => typeof entry?.name === "string").map(({ name }) => ({ name }));
  }), []);
  return [prefix, {
    getIcon: name => /^[\w-]+$/.test(name) ? icon(name) : Promise.resolve(emptyIcon),
    getIconList: () => list(prefix),
  }];
}));

function iconProvider(element) {
  return providers.get(element.icon?.split(":", 1)[0]);
}

function retryMissingIcons(root) {
  for (const element of root.querySelectorAll("*")) {
    if (element.localName === "ha-icon" && iconProvider(element) && !element._path) {
      void element._loadIcon();
    }
    if (element.shadowRoot) retryMissingIcons(element.shadowRoot);
  }
}

const { prototype } = await customElements.whenDefined("ha-icon");
const loadIcon = prototype._loadIcon;
if (typeof loadIcon === "function") {
  const registry = window.customIcons ??= {};
  for (const [prefix, provider] of providers) registry[prefix] = provider;

  prototype._loadIcon = function (...args) {
    const provider = iconProvider(this);
    if (provider) {
      // The upstream loader can still finish after this module and replace its entries.
      window.customIcons[this.icon.split(":", 1)[0]] = provider;
      this._legacy = false;
    }
    return loadIcon.apply(this, args);
  };
  retryMissingIcons(document);
  window.addEventListener("online", () => retryMissingIcons(document));
}

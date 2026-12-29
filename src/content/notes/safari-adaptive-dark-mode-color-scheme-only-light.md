---
title: "Why Safari 27.3 Breaks Manual Light Mode (and the color-scheme: only light Fix)"
description: "Inside WebKit Adaptive Dark Mode paint-time transforms, why plain color-scheme: light is ignored when macOS or iOS is in Dark Mode, and the three-part fix running on secnix.com."
pubDate: "2026-12-26"
cat: "web"
tag: "Web & Edge"
author: "Justin Cook"
readingTime: "5 min read"
archived: false
canonicalUrl: "https://iwritecode.lol/blog/safari-adaptive-dark-mode-and-color-scheme-only-light"
---

If your site supports a manual Light / Dark theme toggle and a visitor opens it in Safari 27.3 while macOS or iOS is set to system Dark Mode, you can hit a subtle rendering bug: clicking **Light** updates your CSS variables, yet Safari still paints inverted dark surfaces, washed-out borders, or unreadable form controls over the page.

This is not a CSS specificity mistake. It is WebKit's **Adaptive Dark Mode** applying a paint-time color transform because the document has not explicitly opted out of automatic darkening.

## 1. Why Plain `color-scheme: light` Fails

Most theme toggles write a `data-theme="light"` attribute onto `<html>` and pair it with:

```css
:root[data-theme="light"] {
  color-scheme: light;
}
```

Under the CSS Color Adjustment specification, `color-scheme: light` tells the browser that the page *supports* a light color scheme -- it does **not** forbid the user agent from overriding colors when the OS is in Dark Mode or when Safari's Adaptive Dark Mode heuristics decide to darken a bright surface.

When the user agent still sees a permissive `<meta name="color-scheme" content="light dark">` (or no `only` keyword on the root `color-scheme` property), Safari 27.3 treats the light palette as eligible for paint-time darkening. The result is a broken hybrid: your custom properties switch to light values while WebKit re-darkens backgrounds, scrollbars, and inputs underneath them.

## 2. The Three-Part Fix

To guarantee that a user's explicit choice of Light mode stays genuinely light on Safari 27.3 (and to stop browser extensions like Dark Reader from double-inverting a site that already ships a first-class dark theme), combine three explicit signals:

### Step 1: Use `color-scheme: only light` in CSS

The `only` keyword is the explicit opt-out from user-agent color overrides. Bind it directly to the light theme state on `:root`:

```css
:root[data-theme="dark"] {
  color-scheme: dark;
}

:root[data-theme="light"] {
  color-scheme: only light;
}
```

### Step 2: Sync `<meta name="color-scheme">` Before First Paint

Declare a dedicated `<meta name="color-scheme" id="metaColorScheme">` alongside `<meta name="darkreader-lock">` in `<head>`, and update it synchronously in an inline pre-paint script before the browser lays out the page:

```html
<meta name="color-scheme" id="metaColorScheme" content="dark" />
<meta name="darkreader-lock" />
<script is:inline>
  (function () {
    function syncTheme(theme) {
      var isLight = theme === 'light';
      document.documentElement.setAttribute('data-theme', theme);
      document.documentElement.style.colorScheme = isLight ? 'only light' : 'dark';
      var meta = document.getElementById('metaColorScheme');
      if (meta) {
        meta.setAttribute('content', isLight ? 'only light' : 'dark');
      }
    }

    var saved = null;
    try {
      saved = localStorage.getItem('secnix_theme');
    } catch (e) {}

    var prefersDark =
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;

    syncTheme(
      saved === 'light' || saved === 'dark'
        ? saved
        : prefersDark
          ? 'dark'
          : 'light'
    );
  })();
</script>
```

Setting both `document.documentElement.style.colorScheme` and the `<meta id="metaColorScheme">` content to `'only light'` before first paint eliminates any flash of dark-mode inversion on initial load.

### Step 3: Re-Sync on `pageshow` for Safari `bfcache`

Safari aggressively restores pages from its Back-Forward Cache (`bfcache`). If a visitor switches themes on one route and swipes back to a cached page, the inline `<head>` script does not re-run. Listening to `window.addEventListener('pageshow', ...)` keeps `data-theme`, `colorScheme`, and `#metaColorScheme` aligned across history navigation:

```js
window.addEventListener('pageshow', function (event) {
  if (!event.persisted) return;
  try {
    var saved = localStorage.getItem('secnix_theme');
    if (saved === 'light' || saved === 'dark') {
      applyTheme(saved);
    }
  } catch (e) {}
});
```

## 3. Verifying the Fix

To verify this on macOS or iOS Safari 27.3:

1. Switch the operating system to **Dark Mode**.
2. Open the site and click the **Light** theme toggle in the navigation bar.
3. Inspect `document.documentElement.style.colorScheme` and `#metaColorScheme` in Web Inspector -- both must report `only light`.
4. Navigate to a second route (such as `/roadmap/`), toggle the theme again, and swipe back to confirm `pageshow` re-syncs the cached document immediately.

This exact three-part implementation is live in `src/layouts/BaseLayout.astro` and `src/styles/global.css` powering `secnix.com`.

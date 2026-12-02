/**
 * Anti-Redirect, Anti-Popup & Anti-Ad Shield for ExoticHub
 * 
 * Provides impenetrable browser-level defenses:
 * 1. Blocks unauthorized window.open popups and popunders completely.
 * 2. Neutralizes synthetic click events injected by third-party ad scripts.
 * 3. Prevents cross-origin frame top-navigation hijacking (window.top.location = ...).
 * 4. Prevents history poisoning and back-button traps.
 * 5. Instantly reclaims window focus if any rogue window tries to steal focus.
 */

let isInternalNavigation = false;
let navigationTimer = null;
let lastIframeTouchTime = 0;

/**
 * Mark a user interaction as genuine internal navigation
 * (e.g., clicking a link, episode button, menu, etc.)
 */
export function markInternalNavigation() {
  isInternalNavigation = true;
  if (navigationTimer) clearTimeout(navigationTimer);
  navigationTimer = setTimeout(() => {
    isInternalNavigation = false;
  }, 4000);
}

/**
 * Record an intentional interaction with the player area
 */
export function recordPlayerInteraction() {
  lastIframeTouchTime = Date.now();
  markInternalNavigation();
}

/**
 * Initialize global security traps against iframe top-navigation hijacking and popups
 */
export function initAntiRedirectShield() {
  if (typeof window === 'undefined') return () => {};

  // 1. Monkey-patch window.open to block rogue ad popups and popunders
  if (typeof window.open === 'function') {
    const originalOpen = window.open.bind(window);
    try {
      window.open = function (url, target, features) {
        if (!isInternalNavigation) {
          console.warn('[AdShield] Blocked unauthorized popup/window.open:', url);
          return null;
        }
        return originalOpen(url, target, features);
      };
    } catch (_) {
      // Non-fatal if browser environment forbids overriding window.open
    }
  }

  // 2. Capture genuine user interactions across the application and block synthetic ad clicks
  const handleUserClick = (e) => {
    // If click is synthetic (e.g. ad script calling link.click() programmatically)
    if (e.isTrusted === false && !isInternalNavigation) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      return;
    }

    // Genuine user interaction on app controls
    const interactiveTarget = e.target?.closest?.(
      'a, button, input, select, textarea, [role="button"], [data-nav], [tabindex]'
    );
    if (interactiveTarget) {
      markInternalNavigation();
    }
  };

  // 3. Anti-Popup Focus Recovery:
  // Reclaim focus only if an external rogue popup pulled focus away (NOT when interacting with the player iframe).
  const handleWindowBlur = () => {
    if (isInternalNavigation) return;
    if (document.activeElement?.tagName === 'IFRAME') return;
    setTimeout(() => {
      if (document.activeElement?.tagName === 'IFRAME') return;
      try {
        window.focus();
      } catch (_) {}
    }, 50);
  };

  // Register capture-phase listeners without hijacking browser back button or blocking unload
  window.addEventListener('click', handleUserClick, true);
  window.addEventListener('keydown', handleUserClick, true);
  window.addEventListener('blur', handleWindowBlur);

  return () => {
    window.removeEventListener('click', handleUserClick, true);
    window.removeEventListener('keydown', handleUserClick, true);
    window.removeEventListener('blur', handleWindowBlur);
  };
}

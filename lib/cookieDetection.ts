/**
 * Utility to detect if cookies are disabled and redirect to 404 page if necessary
 */

/**
 * Tests whether cookies are enabled in the browser
 * @returns {boolean} True if cookies are enabled, false otherwise
 */
const areCookiesEnabled = (): boolean => {
  try {
    // Try to set a test cookie
    document.cookie = "cookieTest=1; SameSite=Strict; path=/";
    const cookiesEnabled = document.cookie.indexOf("cookieTest=") !== -1;
    // Clean up the test cookie
    document.cookie = "cookieTest=1; SameSite=Strict; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    return cookiesEnabled;
  } catch (e) {
    // If an error occurs, cookies are probably disabled
    return false;
  }
};

/**
 * Checks if cookies are enabled and redirects to 404 page if not
 */
export const checkCookiesEnabled = (): void => {
  // Only run in browser environment
  if (typeof window === "undefined") return;

  // Check if cookies are enabled
  if (!areCookiesEnabled()) {
    window.location.href = "/404/index.html";
  }
};

/**
 * Component that checks if cookies are enabled on mount
 */
export function CookieDetector() {
  // Only run in browser environment
  if (typeof window !== "undefined") {
    // Check on component mount
    if (!areCookiesEnabled()) {
      window.location.href = "/404/index.html";
      return null;
    }
  }
  
  return null;
} 
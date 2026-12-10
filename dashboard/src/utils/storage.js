const COOKIE_NAME = "cat-admin-token";
const LEGACY_COOKIE_NAME = "projexpro_token";

// Token expiration is strictly controlled by backend JWT.
// No client-side max-age or expiration is set.
export const saveToken = (token) => {
  if (typeof window !== "undefined" && token) {
    localStorage.setItem("catAdmin", token);
    localStorage.setItem("projexpro_token", token);
    document.cookie = `${COOKIE_NAME}=${encodeURIComponent(token)}; path=/; SameSite=Lax`;
    document.cookie = `${LEGACY_COOKIE_NAME}=${encodeURIComponent(token)}; path=/; SameSite=Lax`;
  }
};

export const getToken = () => {
  if (typeof window !== "undefined") {
    const localToken = localStorage.getItem("catAdmin") || localStorage.getItem("projexpro_token");
    if (localToken) return localToken;
    const match =
      document.cookie.match(/(?:^|;\s*)cat-admin-token=([^;]+)/) ||
      document.cookie.match(/(?:^|;\s*)projexpro_token=([^;]+)/);
    if (match) return decodeURIComponent(match[1]);
  }
  return null;
};

export const removeToken = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("catAdmin");
    localStorage.removeItem("projexpro_token");
    localStorage.removeItem("adminLoginId");

    // Force deletion with past expires date and max-age=0
    document.cookie = `${COOKIE_NAME}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0; SameSite=Lax`;
    document.cookie = `${LEGACY_COOKIE_NAME}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0; SameSite=Lax`;

    try {
      fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    } catch {
      // no-op
    }
  }
};

// Cookie names must be unique per app: browsers share cookies across ports on the same host,
// so a generic name would collide with the user dashboard and other apps on this server.
const COOKIE_NAME = "fashion_admin_token";
const LOCAL_STORAGE_KEY = "fashion_admin_token";

// Token expiration is strictly controlled by backend JWT.
// No client-side max-age or expiration is set.
export const saveToken = (token) => {
  if (typeof window !== "undefined" && token) {
    localStorage.setItem(LOCAL_STORAGE_KEY, token);
    document.cookie = `${COOKIE_NAME}=${encodeURIComponent(token)}; path=/; SameSite=Lax`;
  }
};

export const getToken = () => {
  if (typeof window !== "undefined") {
    const localToken = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (localToken) return localToken;
    const match = document.cookie.match(/(?:^|;\s*)fashion_admin_token=([^;]+)/);
    if (match) return decodeURIComponent(match[1]);
  }
  return null;
};

export const removeToken = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    localStorage.removeItem("adminLoginId");

    // Force deletion with past expires date and max-age=0
    document.cookie = `${COOKIE_NAME}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0; SameSite=Lax`;

    try {
      fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    } catch {
      // no-op
    }
  }
};

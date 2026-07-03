import axios from "axios";

export const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const adminApi = axios.create({ baseURL: `${BACKEND_URL}/api/admin` });

adminApi.interceptors.request.use((config) => {
  const t = localStorage.getItem("sdb_admin_token");
  if (t) config.headers.Authorization = `Bearer ${t}`;
  return config;
});

adminApi.interceptors.response.use(
  (r) => r,
  (err) => {
    const status = err?.response?.status;
    const onLogin = window.location.pathname.endsWith("/admin/login");
    // 401 = invalid/expired token, 403 = not (or no longer) an admin -> force re-login
    if ((status === 401 || status === 403) && !onLogin) {
      localStorage.removeItem("sdb_admin_token");
      window.location.href = "/admin/login";
    }
    return Promise.reject(err);
  }
);

// Resolve a stored relative file URL (/api/files/..) to an absolute, displayable URL.
export const fileUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("http")) return url;
  if (url.startsWith("/api/")) return `${BACKEND_URL}${url}`;
  return url;
};

export default adminApi;

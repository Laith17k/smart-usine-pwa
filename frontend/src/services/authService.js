const API_URL = process.env.API_URL || "http://localhost:3001";

async function request(path, options = {}) {
  const url = `${API_URL}${path}`;
  const config = {
    method: options.method || "GET",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: options.body ? JSON.stringify(options.body) : undefined,
  };
  const response = await fetch(url, config);
  if (!response.ok) {
    const err = await response.text();
    throw new Error(err || `HTTP ${response.status}`);
  }
  return response.json();
}

// --- core auth services ---
export function login(payload) {
  return request("/api/auth/login", { method: "POST", body: payload });
}
export function signup(payload) {
  return request("/api/auth/signup", { method: "POST", body: payload });
}
export function refreshToken() {
  return request("/api/auth/refresh-token", { method: "POST" });
}
export function logout() {
  return request("/api/auth/logout", { method: "POST" });
}

// --- code/verification helpers ---
export function confirmLogin(payload) {
  return request("/api/auth/confirm-login", { method: "POST", body: payload });
}
export function resendCode(payload) {
  return request("/api/auth/resend-code", { method: "POST", body: payload });
}
export function verifySignupCode(payload) {
  return request("/api/auth/verify-code", { method: "POST", body: payload });
}

// --- compatibility aliases expected by AuthContext ---
export const apiLogin = login;
export const apiLogout = logout;
export const apiRefreshToken = refreshToken;

export default {
  login,
  signup,
  refreshToken,
  logout,
  confirmLogin,
  resendCode,
  verifySignupCode,
  apiLogin,
  apiLogout,
  apiRefreshToken,
};

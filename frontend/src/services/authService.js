// frontend/src/services/authService.js

const RAW_API_BASE_URL = process.env.VITE_API_URL || "http://localhost:3001";
const API_BASE_URL = RAW_API_BASE_URL.replace(/\/+$/, "");
const API_URL = `${API_BASE_URL}/api/auth`;

const sanitizePayload = (payload) => {
  if (!payload || typeof payload !== "object") {
    return payload;
  }

  return Object.entries(payload).reduce((acc, [key, value]) => {
    if (value && typeof value === "object" && !(value instanceof Date)) {
      acc[key] = sanitizePayload(value);
    } else if (/(password|code)/i.test(key)) {
      acc[key] = "***";
    } else {
      acc[key] = value;
    }
    return acc;
  }, {});
};

const parseResponse = async (response) => {
  const contentType = response.headers?.get?.("content-type") ?? "";

  if (contentType.includes("application/json")) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }

  if (response.status === 204) {
    return null;
  }

  try {
    return await response.json();
  } catch {
    return null;
  }
};

async function request(path, options = {}) {
  const { method = "GET", payload, headers, ...rest } = options;
  const url = `${API_URL}${path}`;

  const finalHeaders = { ...(headers ?? {}) };
  const shouldStringify = payload !== undefined && !(payload instanceof FormData);

  if (shouldStringify && !finalHeaders["Content-Type"]) {
    finalHeaders["Content-Type"] = "application/json";
  }

  const config = {
    method,
    credentials: "include",
    headers: finalHeaders,
    ...rest,
  };

  if (payload !== undefined) {
    config.body =
      payload instanceof FormData
        ? payload
        : typeof payload === "string"
        ? payload
        : JSON.stringify(payload);
  }

  console.log(
    `[authService] ${method} ${url}`,
    payload ? { payload: sanitizePayload(payload) } : undefined
  );

  let response;
  try {
    response = await fetch(url, config);
  } catch (error) {
    console.error(`[authService] network error on ${method} ${url}`, error);
    throw new Error("Impossible de contacter le serveur d'authentification.");
  }

  const data = await parseResponse(response);

  if (!response.ok) {
    const message = data?.message ?? "Erreur inattendue du serveur.";
    console.warn(`[authService] ${method} ${url} -> ${response.status}`, { message });
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  console.log(`[authService] ${method} ${url} -> OK`, data);
  return data;
}

// ----- INSCRIPTION -----
export const register = async (userData) => {
  const payload = {
    name: userData?.name ?? "",
    email: userData?.email ?? "",
    password: userData?.password ?? ""
  };

  console.log("[authService] register -> start", { email: payload.email });
  const data = await request("/register", { method: "POST", payload });

  return {
    message: data?.message ?? "Inscription reussie.",
    email: data?.email ?? payload.email
  };
};

// ----- VERIFICATION DU CODE D'INSCRIPTION -----
export const verifySignupCode = async ({ email, code }) => {
  console.log("[authService] verifySignupCode -> start", { email });
  const data = await request("/verify-code", {
    method: "POST",
    payload: { email, code }
  });

  return data ?? { message: "Compte verifie." };
};

// ----- CONNEXION -----
export const login = async (credentials) => {
  const payload = {
    email: credentials?.email ?? "",
    password: credentials?.password ?? ""
  };

  console.log("[authService] login -> start", { email: payload.email });
  return request("/login", { method: "POST", payload });
};

export const confirmLogin = async ({ email, code }) => {
  console.log("[authService] confirmLogin -> start", { email });
  return request("/login/verify-code", {
    method: "POST",
    payload: { email, code }
  });
};

export const resendCode = async ({ email, purpose }) => {
  console.log("[authService] resendCode -> start", { email, purpose });
  return request("/resend-code", {
    method: "POST",
    payload: { email, purpose }
  });
};

export const refreshToken = async () => {
  console.log("[authService] refreshToken -> start");
  return request("/refresh-token", { method: "POST" });
};

export const logout = async () => {
  console.log("[authService] logout -> start");
  return request("/logout", { method: "POST" });
};

const authService = {
  register,
  verifySignupCode,
  login,
  confirmLogin,
  resendCode,
  refreshToken,
  logout
};

export default authService;

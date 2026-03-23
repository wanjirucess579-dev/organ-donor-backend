const API_BASE =
  window.API_BASE ||
  localStorage.getItem("API_BASE") ||
  "http://localhost:5000/api";

function getToken() {
  return localStorage.getItem("token");
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

function saveAuth(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "/pages/login.html";
}

function showToast(message, type = "info") {
  let container = document.getElementById("toastContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "toastContainer";
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3200);
}

async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(data?.message || "Request failed");
    error.status = response.status;
    error.payload = data;
    throw error;
  }

  return data;
}

function requireAuth(allowedRoles = []) {
  const token = getToken();
  const user = getUser();
  const roles = Array.isArray(allowedRoles)
    ? allowedRoles
    : allowedRoles
      ? [allowedRoles]
      : [];

  if (!token || !user) {
    window.location.href = "/pages/login.html";
    return null;
  }

  if (roles.length > 0 && !roles.includes(user.role)) {
    window.location.href = "/pages/login.html";
    return null;
  }

  return user;
}

window.getToken = getToken;
window.getUser = getUser;
window.saveAuth = saveAuth;
window.logout = logout;
window.apiFetch = apiFetch;
window.requireAuth = requireAuth;
window.showToast = showToast;

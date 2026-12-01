export function getAuthItem(key) {
  return localStorage.getItem(key) || sessionStorage.getItem(key);
}

export function clearAuth() {
  localStorage.removeItem("token");
  localStorage.removeItem("name");
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("name");
}

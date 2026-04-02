/**
 * Auth store — simple localStorage-based token/brand state.
 * No external library needed for this scope.
 */

const TOKEN_KEY    = 'dm_token';
const BRAND_KEY    = 'dm_brand_id';
const USER_KEY     = 'dm_user';

export function getToken()   { return localStorage.getItem(TOKEN_KEY); }
export function getBrandId() { return localStorage.getItem(BRAND_KEY); }
export function getUser()    {
  try { return JSON.parse(localStorage.getItem(USER_KEY)); }
  catch { return null; }
}

export function isAuthenticated() { return !!getToken(); }

export function setSession({ token, brand_id, user }) {
  localStorage.setItem(TOKEN_KEY, token);
  if (brand_id) localStorage.setItem(BRAND_KEY, brand_id);
  if (user)     localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function setBrandId(brand_id) {
  localStorage.setItem(BRAND_KEY, brand_id);
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(BRAND_KEY);
  localStorage.removeItem(USER_KEY);
}

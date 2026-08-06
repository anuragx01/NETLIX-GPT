import { apiRequest, setAccessToken } from "./apiClient";

export const signup = async ({ name, email, password }) => {
  const data = await apiRequest("/auth/signup", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  }, false);

  setAccessToken(data.accessToken);
  return data.user;
};

export const login = async ({ email, password }) => {
  const data = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  }, false);

  setAccessToken(data.accessToken);
  return data.user;
};

export const logout = async () => {
  try {
    await apiRequest("/auth/logout", { method: "POST" });
  } finally {
    setAccessToken(null);
  }
};

export const getMe = async () => {
  const data = await apiRequest("/profile/me");
  return data.user;
};

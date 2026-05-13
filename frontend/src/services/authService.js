import api from "./api";

const authService = {
  register: async (data) => {
    const res = await api.post("/auth/register", data);
    return res.data;
  },

  login: async (data) => {
    const res = await api.post("/auth/login", data);
    return res.data;
  },

  getMe: async () => {
    const res = await api.get("/auth/me");
    return res.data;
  },

  setup2FA: async () => {
    const res = await api.post("/auth/2fa/setup");
    return res.data;
  },

  verify2FA: async (data) => {
    const res = await api.post("/auth/2fa/verify", data);
    return res.data;
  },

  disable2FA: async () => {
    const res = await api.post("/auth/2fa/disable");
    return res.data;
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },
};

export default authService;

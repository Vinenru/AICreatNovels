import { defineStore } from "pinia";
import TokenManager from "@/utils/tokenManager";
import * as authAPI from "@/api/services/auth";
import apiClient from "@/api/axiosConfig";

export const useUserStore = defineStore("user", {
  state: () => ({
    user: null,
    token: localStorage.getItem("token") || null,
    isAuthenticated: !!localStorage.getItem("token"), // 根据本地存储的token初始化认证状态
    refreshToken: localStorage.getItem("refreshToken") || null, // 存储refresh token
  }),

  getters: {
    getUser: (state) => state.user,
    getToken: (state) => state.token,
    getIsAuthenticated: (state) => state.isAuthenticated,
    getRefreshToken: (state) => state.refreshToken,
  },

  actions: {
    async register(userData) {
      try {
        console.log("Sending register request with data:", userData);
        const result = await authAPI.register(userData);
        console.log("Register response:", result);

        // 后端返回格式: { success: true, data: { userId, username, email, token }, message: "注册成功" }
        const { data } = result;
        const token = data?.token || data?.data?.token;
        const user = data?.user || {
          userId: data?.userId,
          username: data?.username,
          email: data?.email,
        };
        const refreshToken = data?.refreshToken;

        // Store token and user info
        this.token = token;
        this.user = user;
        this.isAuthenticated = true;
        if (refreshToken) {
          this.refreshToken = refreshToken;
          localStorage.setItem("refreshToken", refreshToken);
        }

        if (token) {
          TokenManager.setToken(token);
          localStorage.setItem("token", token);
        }

        return { success: true, data: result.data };
      } catch (error) {
        console.error("Register error:", error);
        return {
          success: false,
          error:
            error.response?.data?.message ||
            error.response?.data?.error ||
            error.message ||
            "注册失败",
        };
      }
    },

    async login(credentials) {
      try {
        console.log("Sending login request with credentials:", credentials);
        const result = await authAPI.login(credentials);
        console.log("Login response:", result);

        // 后端返回格式可能是两种：
        // 1. { success: true, data: { userId, username, email, token }, message: "登录成功" }
        // 2. { userId, username, email, token } (如果axios拦截器已经处理过)
        let token, user, refreshToken;

        if (result.success && result.data) {
          // 格式1: { success: true, data: {...} }
          token = result.data.token;
          user = {
            userId: result.data.userId,
            username: result.data.username,
            email: result.data.email,
          };
          refreshToken = result.data.refreshToken;
        } else if (result.token) {
          // 格式2: { userId, username, email, token }
          token = result.token;
          user = {
            userId: result.userId,
            username: result.username,
            email: result.email,
          };
          refreshToken = result.refreshToken;
        } else {
          // 尝试从result.data获取
          const data = result.data || result;
          token = data?.token;
          user = {
            userId: data?.userId,
            username: data?.username,
            email: data?.email,
          };
          refreshToken = data?.refreshToken;
        }

        // 调试信息
        console.log("Received token from login:", token ? "***" : "No token");
        console.log("Token value:", token);
        if (token) {
          import("@/utils/authDebugger").then(({ default: AuthDebugger }) => {
            AuthDebugger.logTokenInfo(token);
          });
        }

        if (!token) {
          console.error("No token found in login response:", result);
          return {
            success: false,
            error: "登录响应中未找到token",
          };
        }

        // Store token and user info
        this.token = token;
        this.user = user;
        this.isAuthenticated = true;
        if (refreshToken) {
          this.refreshToken = refreshToken;
          localStorage.setItem("refreshToken", refreshToken);
        }

        // 使用token管理器存储token
        TokenManager.setToken(token);
        localStorage.setItem("token", token);
        console.log("Token stored successfully");
        console.log("Stored token:", TokenManager.getToken());

        return { success: true, data: result.data || result };
      } catch (error) {
        console.error("Login error:", error);
        const errorResult = await import("@/utils/errorHandler")
          .then(({ default: ErrorHandler }) => {
            return ErrorHandler.handleAPIError(error, "user.login");
          })
          .catch(() => {
            return {
              success: false,
              message:
                error.response?.data?.message ||
                error.response?.data?.error ||
                error.message ||
                "登录失败",
            };
          });

        return { success: false, error: errorResult.message || "登录失败" };
      }
    },

    async fetchProfile() {
      try {
        const result = await authAPI.getProfile();
        // 后端返回格式: { success: true, data: { userId, username, email, ... }, message: "获取用户信息成功" }
        this.user = result.data || result;
        this.isAuthenticated = true;
        return { success: true, data: result.data || result };
      } catch (error) {
        console.error("获取用户信息失败:", error);
        // 不要立即登出，让axios拦截器处理token刷新
        return {
          success: false,
          error:
            error.response?.data?.message ||
            error.response?.data?.error ||
            "获取用户信息失败",
        };
      }
    },

    async updateProfile(profileData) {
      try {
        const result = await authAPI.updateProfile(profileData);
        // 后端返回格式: { success: true, data: { user: {...} }, message: "用户信息更新成功" }
        this.user = result.data?.user || result.data || result;
        return { success: true, data: result.data || result };
      } catch (error) {
        return {
          success: false,
          error:
            error.response?.data?.message ||
            error.response?.data?.error ||
            "更新个人信息失败",
        };
      }
    },

    async refreshToken() {
      try {
        console.log("Attempting to refresh token...");

        // 如果有refresh token，使用它来获取新的access token
        if (this.refreshToken) {
          const response = await apiClient.post("/api/auth/refresh", {
            refreshToken: this.refreshToken,
          });

          if (response.data && response.data.token) {
            const { token, newRefreshToken } = response.data;

            // 更新store中的token
            this.token = token;
            TokenManager.setToken(token);

            // 如果有新的refresh token，也更新它
            if (newRefreshToken) {
              this.refreshToken = newRefreshToken;
              localStorage.setItem("refreshToken", newRefreshToken);
            }

            console.log("Token refreshed successfully");
            return { success: true, data: response.data };
          } else {
            throw new Error("Invalid refresh response");
          }
        } else {
          // 没有refresh token，尝试使用当前token获取新token
          const response = await apiClient.post("/api/auth/refresh");

          if (response.data && response.data.token) {
            const { token } = response.data;

            // 更新store中的token
            this.token = token;
            TokenManager.setToken(token);

            console.log("Token refreshed successfully");
            return { success: true, data: response.data };
          } else {
            throw new Error("Invalid refresh response");
          }
        }
      } catch (error) {
        console.error("刷新token失败:", error);
        return {
          success: false,
          error: error.response?.data?.message || "刷新token失败",
        };
      }
    },

    logout() {
      this.token = null;
      this.user = null;
      this.isAuthenticated = false;
      this.refreshToken = null;

      // 使用token管理器来移除token
      TokenManager.removeToken();
      localStorage.removeItem("refreshToken");
    },

    initializeAuth() {
      const token = TokenManager.getToken();
      const refreshToken = localStorage.getItem("refreshToken");

      if (token && TokenManager.isValidToken(token)) {
        this.token = token;
        this.refreshToken = refreshToken;
        this.isAuthenticated = true;
        // Token will be added automatically by the axios interceptor
        return true;
      } else if (token && !TokenManager.isValidToken(token)) {
        // Token is invalid but exists, potentially refresh it later via API calls
        // Don't logout immediately, let the API interceptors handle refresh
        this.token = token;
        this.refreshToken = refreshToken;
        this.isAuthenticated = false; // We'll update this after refresh attempt
        return false;
      } else {
        // No token at all
        this.logout();
        return false;
      }
    },
  },
});

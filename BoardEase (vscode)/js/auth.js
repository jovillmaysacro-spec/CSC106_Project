/**
 * BoardEase Authentication & Role Guard
 * -------------------------------------
 * Stores current session in sessionStorage and enforces role-based access
 * on every protected page.
 */
(function (global) {
  "use strict";

  const SESSION_KEY = "boardease_session_v1";

  function getBasePrefix() {
    const path = window.location.pathname.replace(/\\/g, "/");
    if (path.includes("/admin/") || path.includes("/tenant/")) {
      return "../";
    }
    return "./";
  }

  const Auth = {
    getCurrentUser() {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      try {
        return JSON.parse(raw);
      } catch (e) {
        return null;
      }
    },

    login(identifier, password) {
      if (global.DataService.isBackendConnected && global.DataService.isBackendConnected()) {
        try {
          const sessionUser = global.DataService.apiLogin(identifier, password);
          sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
          return { ok: true, user: sessionUser };
        } catch (err) {
          return { ok: false, error: err.message || "Invalid username/email or password." };
        }
      }

      const user = global.DataService.findUserByCredential(identifier);
      if (!user || user.password !== String(password || "")) {
        return { ok: false, error: "Invalid username/email or password." };
      }
      if (user.status !== "Active") {
        return {
          ok: false,
          error: "This account is deactivated. Please contact the administrator."
        };
      }
      const sessionUser = {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId || null,
        fullName: user.fullName || user.username
      };
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
      return { ok: true, user: sessionUser };
    },

    updateSessionUser(partial) {
      const current = this.getCurrentUser();
      if (!current) return null;
      const updated = {
        ...current,
        username: partial.username !== undefined ? partial.username : current.username,
        fullName: partial.fullName !== undefined ? partial.fullName : current.fullName,
        email: partial.email !== undefined ? partial.email : current.email
      };
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(updated));
      return updated;
    },

    logout() {
      sessionStorage.removeItem(SESSION_KEY);
      window.location.href = getBasePrefix() + "index.html";
    },

    redirectByRole(user) {
      const base = getBasePrefix();
      if (user.role === "admin") {
        window.location.href = base + "admin/dashboard.html";
      } else {
        window.location.href = base + "tenant/portal.html";
      }
    },

    requireRole(expectedRole) {
      const user = this.getCurrentUser();
      const base = getBasePrefix();
      if (!user) {
        window.location.href = base + "index.html";
        return null;
      }
      if (expectedRole && user.role !== expectedRole) {
        this.redirectByRole(user);
        return null;
      }
      return user;
    },

    redirectIfAuthenticated() {
      const user = this.getCurrentUser();
      if (user) {
        this.redirectByRole(user);
      }
    }
  };

  global.Auth = Auth;
})(window);

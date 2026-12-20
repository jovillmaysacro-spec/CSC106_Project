/**
 * BoardEase Login Page Controller
 */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    window.Auth.redirectIfAuthenticated();

    const form = document.getElementById("loginForm");
    const identifierInput = document.getElementById("identifier");
    const passwordInput = document.getElementById("password");
    const toggleBtn = document.getElementById("togglePasswordBtn");
    const toggleIcon = document.getElementById("togglePasswordIcon");
    const alertBox = document.getElementById("loginAlert");

    function showError(msg) {
      alertBox.textContent = msg;
      alertBox.classList.remove("d-none");
    }

    function clearError() {
      alertBox.textContent = "";
      alertBox.classList.add("d-none");
    }

    toggleBtn.addEventListener("click", () => {
      const isPassword = passwordInput.type === "password";
      passwordInput.type = isPassword ? "text" : "password";
      toggleIcon.className = isPassword ? "bi bi-eye-slash" : "bi bi-eye";
      toggleBtn.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
    });

    document.querySelectorAll(".demo-fill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        identifierInput.value = btn.getAttribute("data-user") || "";
        passwordInput.value = btn.getAttribute("data-pass") || "";
        clearError();
        form.classList.remove("was-validated");
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      clearError();

      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        return;
      }

      const result = window.Auth.login(identifierInput.value, passwordInput.value);
      if (!result.ok) {
        showError(result.error);
        return;
      }

      window.Auth.redirectByRole(result.user);
    });
  });
})();

/**
 * BoardEase UI Helpers
 * --------------------
 * HTML sanitization, currency/date formatting, toast notifications,
 * confirmation modals, pagination, and shared admin shell layout.
 */
(function (global) {
  "use strict";

  function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatCurrency(amount) {
    const num = Number(amount || 0);
    return (
      "₱" +
      num.toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })
    );
  }

  function formatDate(dateStr) {
    if (!dateStr) return "—";
    const d = new Date(dateStr + "T00:00:00");
    if (isNaN(d.getTime())) return escapeHtml(dateStr);
    return d.toLocaleDateString("en-PH", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  }

  function formatPeriod(periodStr) {
    if (!periodStr) return "—";
    const parts = String(periodStr).split("-");
    if (parts.length === 2) {
      const d = new Date(Number(parts[0]), Number(parts[1]) - 1, 1);
      if (!isNaN(d.getTime())) {
        return d.toLocaleDateString("en-PH", { year: "numeric", month: "long" });
      }
    }
    return escapeHtml(periodStr);
  }

  function getStatusBadge(status) {
    const s = String(status || "");
    const map = {
      Active: "bg-success",
      Available: "bg-success",
      Paid: "bg-success",
      Occupied: "bg-danger",
      Unpaid: "bg-danger",
      Overdue: "bg-danger",
      Inactive: "bg-secondary",
      Unavailable: "bg-secondary",
      Ended: "bg-secondary",
      Partial: "bg-warning text-dark",
      Pending: "bg-warning text-dark",
      Reminder: "bg-info text-dark"
    };
    const cls = map[s] || "bg-secondary";
    return `<span class="badge ${cls}">${escapeHtml(s)}</span>`;
  }

  function ensureToastContainer() {
    let container = document.getElementById("beToastContainer");
    if (!container) {
      container = document.createElement("div");
      container.id = "beToastContainer";
      container.className = "toast-container be-toast-container";
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(message, type = "success") {
    const container = ensureToastContainer();
    const bgMap = {
      success: "text-bg-success",
      danger: "text-bg-danger",
      warning: "text-bg-warning",
      info: "text-bg-primary"
    };
    const toastEl = document.createElement("div");
    toastEl.className = `toast align-items-center ${bgMap[type] || "text-bg-primary"} border-0`;
    toastEl.setAttribute("role", "alert");
    toastEl.setAttribute("aria-live", "assertive");
    toastEl.setAttribute("aria-atomic", "true");
    toastEl.innerHTML = `
      <div class="d-flex">
        <div class="toast-body">${escapeHtml(message)}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
    `;
    container.appendChild(toastEl);
    const toast = new bootstrap.Toast(toastEl, { delay: 3200 });
    toastEl.addEventListener("hidden.bs.toast", () => toastEl.remove());
    toast.show();
  }

  function showConfirmModal({ title = "Confirm Action", message, confirmText = "Confirm", confirmClass = "btn-primary" }) {
    return new Promise((resolve) => {
      let modalEl = document.getElementById("beConfirmModal");
      if (!modalEl) {
        modalEl = document.createElement("div");
        modalEl.id = "beConfirmModal";
        modalEl.className = "modal fade";
        modalEl.tabIndex = -1;
        modalEl.innerHTML = `
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
              <div class="modal-header">
                <h5 class="modal-title" id="beConfirmTitle"></h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>
              <div class="modal-body" id="beConfirmBody"></div>
              <div class="modal-footer">
                <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancel</button>
                <button type="button" class="btn" id="beConfirmOkBtn"></button>
              </div>
            </div>
          </div>
        `;
        document.body.appendChild(modalEl);
      }

      document.getElementById("beConfirmTitle").textContent = title;
      document.getElementById("beConfirmBody").textContent = message;
      const okBtn = document.getElementById("beConfirmOkBtn");
      okBtn.textContent = confirmText;
      okBtn.className = `btn ${confirmClass}`;

      const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
      let resolved = false;

      const onOk = () => {
        resolved = true;
        modal.hide();
        resolve(true);
      };

      const onHide = () => {
        okBtn.removeEventListener("click", onOk);
        modalEl.removeEventListener("hidden.bs.modal", onHide);
        if (!resolved) resolve(false);
      };

      okBtn.addEventListener("click", onOk);
      modalEl.addEventListener("hidden.bs.modal", onHide);
      modal.show();
    });
  }

  function renderAdminLayout({ activePage, pageTitle, user }) {
    const navItems = [
      { key: "dashboard", label: "Dashboard", href: "dashboard.html", icon: "bi-speedometer2" },
      { key: "tenants", label: "Tenants", href: "tenants.html", icon: "bi-people" },
      { key: "rooms", label: "Rooms", href: "rooms.html", icon: "bi-door-open" },
      { key: "bedspaces", label: "Bed Spaces", href: "bedspaces.html", icon: "bi-grid-3x3-gap" },
      { key: "rentals", label: "Rentals", href: "rentals.html", icon: "bi-journal-check" },
      { key: "payments", label: "Payments", href: "payments.html", icon: "bi-cash-stack" },
      { key: "reports", label: "Reports", href: "reports.html", icon: "bi-bar-chart-line" },
      { key: "users", label: "User Accounts", href: "users.html", icon: "bi-person-gear" }
    ];

    const sidebarTarget = document.getElementById("adminSidebar");
    const topbarTarget = document.getElementById("adminTopbar");

    if (sidebarTarget) {
      sidebarTarget.innerHTML = `
        <a href="dashboard.html" class="sidebar-brand">
          <span class="sidebar-brand-icon"><i class="bi bi-building"></i></span>
          <div>
            <div class="lh-1 fs-5 brand-wordmark">Board<span class="brand-script-e">E</span>ase</div>
            <small class="text-white-50" style="font-size: 0.72rem;">Admin Console</small>
          </div>
        </a>
        <nav class="sidebar-nav" aria-label="Main navigation">
          <div class="sidebar-section-label">Management</div>
          ${navItems
            .map(
              (item) => `
              <a href="${item.href}" class="sidebar-link ${activePage === item.key ? "active" : ""}">
                <i class="bi ${item.icon}"></i>
                <span>${escapeHtml(item.label)}</span>
              </a>`
            )
            .join("")}
        </nav>
        <div class="sidebar-footer">
          <div class="d-flex align-items-center justify-content-between gap-2">
            <div class="text-truncate">
              <div class="fw-semibold text-white text-truncate">${escapeHtml(user.fullName || user.username)}</div>
              <small class="text-white-50">Administrator</small>
            </div>
            <button type="button" class="btn btn-sm btn-outline-light" id="sidebarLogoutBtn" title="Logout" aria-label="Logout">
              <i class="bi bi-box-arrow-right"></i>
            </button>
          </div>
        </div>
      `;
    }

    if (topbarTarget) {
      topbarTarget.innerHTML = `
        <div class="d-flex align-items-center gap-2">
          <button type="button" class="btn btn-outline-secondary d-lg-none" id="mobileMenuBtn" aria-label="Toggle navigation menu">
            <i class="bi bi-list"></i>
          </button>
          <h1 class="h5 mb-0 fw-bold">${escapeHtml(pageTitle)}</h1>
        </div>
        <div class="d-flex align-items-center gap-3">
          <span class="d-none sm-inline d-sm-inline text-muted small">
            <i class="bi bi-person-circle me-1"></i>${escapeHtml(user.fullName || user.username)}
          </span>
          <button type="button" class="btn btn-outline-danger btn-sm" id="topbarLogoutBtn">
            <i class="bi bi-box-arrow-right me-1"></i>Logout
          </button>
        </div>
      `;
    }

    // Backdrop for mobile sidebar
    let backdrop = document.getElementById("sidebarBackdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "sidebarBackdrop";
      backdrop.className = "sidebar-backdrop";
      document.body.appendChild(backdrop);
    }

    const menuBtn = document.getElementById("mobileMenuBtn");
    if (menuBtn && sidebarTarget) {
      menuBtn.addEventListener("click", () => {
        sidebarTarget.classList.toggle("show");
        backdrop.classList.toggle("show");
      });
    }
    backdrop.addEventListener("click", () => {
      if (sidebarTarget) sidebarTarget.classList.remove("show");
      backdrop.classList.remove("show");
    });

    const handleLogout = () => global.Auth.logout();
    const sLogout = document.getElementById("sidebarLogoutBtn");
    const tLogout = document.getElementById("topbarLogoutBtn");
    if (sLogout) sLogout.addEventListener("click", handleLogout);
    if (tLogout) tLogout.addEventListener("click", handleLogout);
  }

  function renderPagination(containerEl, totalItems, currentPage, pageSize, onPageChange) {
    if (!containerEl) return;
    const totalPages = Math.ceil(totalItems / pageSize);
    if (totalPages <= 1) {
      containerEl.innerHTML = "";
      return;
    }
    let html = '<ul class="pagination pagination-sm mb-0">';
    html += `<li class="page-item ${currentPage === 1 ? "disabled" : ""}">
      <button class="page-link" data-page="${currentPage - 1}" type="button">Previous</button>
    </li>`;
    for (let i = 1; i <= totalPages; i++) {
      html += `<li class="page-item ${i === currentPage ? "active" : ""}">
        <button class="page-link" data-page="${i}" type="button">${i}</button>
      </li>`;
    }
    html += `<li class="page-item ${currentPage === totalPages ? "disabled" : ""}">
      <button class="page-link" data-page="${currentPage + 1}" type="button">Next</button>
    </li>`;
    html += "</ul>";
    containerEl.innerHTML = html;

    containerEl.querySelectorAll("button[data-page]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const page = Number(btn.getAttribute("data-page"));
        if (page >= 1 && page <= totalPages) {
          onPageChange(page);
        }
      });
    });
  }

  global.UIHelpers = {
    escapeHtml,
    formatCurrency,
    formatDate,
    formatPeriod,
    getStatusBadge,
    showToast,
    showConfirmModal,
    renderAdminLayout,
    renderPagination
  };
})(window);

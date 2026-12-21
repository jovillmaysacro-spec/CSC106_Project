/**
 * BoardEase Tenant Portal Controller
 * Strictly scoped to the authenticated tenant's own records.
 * Allows viewing personal rental, room/bed-space assignment, and payment records,
 * and viewing/updating personal profile information.
 */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    let user = window.Auth.requireRole("tenant");
    if (!user) return;

    const userLabelEl = document.getElementById("tenantPortalUserLabel");
    userLabelEl.textContent = user.fullName || user.username;
    document.getElementById("tenantLogoutBtn").addEventListener("click", () => window.Auth.logout());

    const initialTenant = user.tenantId ? window.DataService.getTenantById(user.tenantId) : null;
    if (!initialTenant) {
      document.getElementById("portalMissingTenantAlert").classList.remove("d-none");
      document.getElementById("portalContent").classList.add("d-none");
      return;
    }

    const editProfileModalEl = document.getElementById("editProfileModal");
    const editProfileModal = new bootstrap.Modal(editProfileModalEl);
    const editProfileForm = document.getElementById("editProfileForm");
    const editProfileAlert = document.getElementById("editProfileAlert");

    const changePasswordModalEl = document.getElementById("changePasswordModal");
    const changePasswordModal = new bootstrap.Modal(changePasswordModalEl);
    const changePasswordForm = document.getElementById("changePasswordForm");
    const changePasswordAlert = document.getElementById("changePasswordAlert");

    function renderProfile() {
      const tenant = window.DataService.getTenantById(user.tenantId);
      if (!tenant) return;
      const account = window.DataService.getUsers().find((u) => u.id === user.id) || user;

      document.getElementById("tpFullName").textContent = `${tenant.firstName} ${tenant.lastName}`;
      document.getElementById("tpAccountInfo").textContent = `Username: ${account.username} • Email: ${account.email || "—"}`;
      document.getElementById("tpContact").textContent = `Contact: ${tenant.contactNumber}`;
      document.getElementById("tpAddress").textContent = `Address: ${tenant.address}`;
      document.getElementById("tpRegDate").textContent = window.UIHelpers.formatDate(tenant.registrationDate);
      document.getElementById("tpStatusBadge").innerHTML = window.UIHelpers.getStatusBadge(tenant.status);
      userLabelEl.textContent = account.fullName || `${tenant.firstName} ${tenant.lastName}`;
    }

    function renderRentalAndPayments() {
      const tenantId = user.tenantId;

      // Balance Summary (own account only)
      const balance = window.DataService.getTenantBalanceSummary(tenantId);
      document.getElementById("tpTotalBilled").textContent = window.UIHelpers.formatCurrency(balance.totalCharge);
      document.getElementById("tpTotalPaid").textContent = window.UIHelpers.formatCurrency(balance.totalPaid);
      document.getElementById("tpBalance").textContent = window.UIHelpers.formatCurrency(balance.balance);
      document.getElementById("tpPayStatusBadge").innerHTML = window.UIHelpers.getStatusBadge(balance.status);

      // Rental Info (own rentals only)
      const rentals = window.DataService.getRentals()
        .filter((r) => r.tenantId === tenantId)
        .sort((a, b) => (b.startDate || "").localeCompare(a.startDate || ""));
      const activeRental = rentals.find((r) => r.status === "Active") || rentals[0];
      const rentalInfoEl = document.getElementById("tpRentalInfo");

      if (!activeRental) {
        rentalInfoEl.innerHTML = `<div class="text-muted">You do not have a bed-space assignment yet.</div>`;
      } else {
        const bed = window.DataService.getBedSpaceById(activeRental.bedSpaceId);
        const room = bed ? window.DataService.getRoomById(bed.roomId) : null;
        rentalInfoEl.innerHTML = `
          <div class="row g-3">
            <div class="col-6 col-md-3">
              <div class="small text-muted">Room</div>
              <div class="fw-bold">${window.UIHelpers.escapeHtml(room ? room.roomNumber : "—")}</div>
              <div class="small text-secondary">${window.UIHelpers.escapeHtml(room ? room.description : "")}</div>
            </div>
            <div class="col-6 col-md-3">
              <div class="small text-muted">Bed Space</div>
              <div class="fw-bold">${window.UIHelpers.escapeHtml(bed ? bed.bedLabel : "—")}</div>
            </div>
            <div class="col-6 col-md-3">
              <div class="small text-muted">Monthly Rate</div>
              <div class="fw-bold">${window.UIHelpers.formatCurrency(activeRental.monthlyRate)}</div>
            </div>
            <div class="col-6 col-md-3">
              <div class="small text-muted">Start Date &amp; Status</div>
              <div class="fw-semibold">${window.UIHelpers.formatDate(activeRental.startDate)}</div>
              <div class="mt-1">${window.UIHelpers.getStatusBadge(activeRental.status)}</div>
            </div>
          </div>
        `;
      }

      // Rental Records Table (own rentals only)
      const rentalsBody = document.getElementById("tpRentalsBody");
      if (rentals.length === 0) {
        rentalsBody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">No rental records found.</td></tr>`;
      } else {
        rentalsBody.innerHTML = rentals
          .map((r) => {
            const bed = window.DataService.getBedSpaceById(r.bedSpaceId);
            const room = bed ? window.DataService.getRoomById(bed.roomId) : null;
            return `
              <tr>
                <td>${window.UIHelpers.escapeHtml(room ? room.roomNumber : "—")}</td>
                <td class="fw-semibold">${window.UIHelpers.escapeHtml(bed ? bed.bedLabel : "—")}</td>
                <td>${window.UIHelpers.formatDate(r.startDate)}</td>
                <td>${window.UIHelpers.formatDate(r.endDate)}</td>
                <td>${window.UIHelpers.formatCurrency(r.monthlyRate)}</td>
                <td>${window.UIHelpers.getStatusBadge(r.status)}</td>
              </tr>`;
          })
          .join("");
      }

      // Payment History (own payments only)
      const payments = window.DataService.getPayments()
        .filter((p) => p.tenantId === tenantId)
        .sort((a, b) => (b.paymentDate || "").localeCompare(a.paymentDate || ""));

      const paymentsBody = document.getElementById("tpPaymentsBody");
      if (payments.length === 0) {
        paymentsBody.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">No payments recorded yet.</td></tr>`;
      } else {
        paymentsBody.innerHTML = payments
          .map(
            (p) => `
            <tr>
              <td>${window.UIHelpers.formatDate(p.paymentDate)}</td>
              <td>${window.UIHelpers.formatPeriod(p.rentalPeriod)}</td>
              <td><code>${window.UIHelpers.escapeHtml(p.reference || "—")}</code></td>
              <td>${window.UIHelpers.escapeHtml(p.remarks || "—")}</td>
              <td class="text-end fw-semibold text-success">${window.UIHelpers.formatCurrency(p.amount)}</td>
            </tr>`
          )
          .join("");
      }
    }

    document.getElementById("openEditProfileBtn").addEventListener("click", () => {
      const tenant = window.DataService.getTenantById(user.tenantId);
      if (!tenant) return;
      const account = window.DataService.getUsers().find((u) => u.id === user.id) || user;

      document.getElementById("tpFirstNameInput").value = tenant.firstName || "";
      document.getElementById("tpLastNameInput").value = tenant.lastName || "";
      document.getElementById("tpUsernameInput").value = account.username || "";
      document.getElementById("tpEmailInput").value = account.email || "";
      document.getElementById("tpContactInput").value = tenant.contactNumber || "";
      document.getElementById("tpAddressInput").value = tenant.address || "";

      editProfileAlert.textContent = "";
      editProfileAlert.classList.add("d-none");
      editProfileForm.classList.remove("was-validated");
      editProfileModal.show();
    });

    editProfileForm.addEventListener("submit", (event) => {
      event.preventDefault();
      editProfileAlert.textContent = "";
      editProfileAlert.classList.add("d-none");

      if (!editProfileForm.checkValidity()) {
        editProfileForm.classList.add("was-validated");
        return;
      }

      const firstName = document.getElementById("tpFirstNameInput").value.trim();
      const lastName = document.getElementById("tpLastNameInput").value.trim();
      const username = document.getElementById("tpUsernameInput").value.trim();
      const email = document.getElementById("tpEmailInput").value.trim();
      const contactNumber = document.getElementById("tpContactInput").value.trim();
      const address = document.getElementById("tpAddressInput").value.trim();
      const fullName = `${firstName} ${lastName}`.trim();

      try {
        const account = window.DataService.getUsers().find((u) => u.id === user.id);
        if (account) {
          window.DataService.updateUser(account.id, { username, email, fullName });
        }
        window.DataService.updateTenant(user.tenantId, {
          firstName,
          lastName,
          contactNumber,
          address
        });
        user = window.Auth.updateSessionUser({ username, fullName, email }) || user;

        editProfileModal.hide();
        renderProfile();
        window.UIHelpers.showToast("Profile updated successfully.");
      } catch (err) {
        editProfileAlert.textContent = err.message || "Failed to update profile.";
        editProfileAlert.classList.remove("d-none");
      }
    });

    document.getElementById("openChangePasswordBtn").addEventListener("click", () => {
      changePasswordForm.reset();
      changePasswordAlert.textContent = "";
      changePasswordAlert.classList.add("d-none");
      changePasswordForm.classList.remove("was-validated");
      changePasswordModal.show();
    });

    changePasswordForm.addEventListener("submit", (event) => {
      event.preventDefault();
      changePasswordAlert.textContent = "";
      changePasswordAlert.classList.add("d-none");

      if (!changePasswordForm.checkValidity()) {
        changePasswordForm.classList.add("was-validated");
        return;
      }

      const currentPassword = document.getElementById("tpCurrentPasswordInput").value;
      const newPassword = document.getElementById("tpNewPasswordInput").value;
      const confirmPassword = document.getElementById("tpConfirmPasswordInput").value;

      const account = window.DataService.getUsers().find((u) => u.id === user.id);
      if (!account) {
        changePasswordAlert.textContent = "User account not found.";
        changePasswordAlert.classList.remove("d-none");
        return;
      }

      if (account.password !== currentPassword) {
        changePasswordAlert.textContent = "Current password is incorrect.";
        changePasswordAlert.classList.remove("d-none");
        return;
      }

      if (newPassword !== confirmPassword) {
        changePasswordAlert.textContent = "New password and confirmation do not match.";
        changePasswordAlert.classList.remove("d-none");
        return;
      }

      try {
        window.DataService.updateUser(account.id, { password: newPassword });
        changePasswordModal.hide();
        changePasswordForm.reset();
        window.UIHelpers.showToast("Password updated successfully.");
      } catch (err) {
        changePasswordAlert.textContent = err.message || "Failed to update password.";
        changePasswordAlert.classList.remove("d-none");
      }
    });

    renderProfile();
    renderRentalAndPayments();
  });
})();

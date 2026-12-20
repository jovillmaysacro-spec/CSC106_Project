/**
 * BoardEase Tenant Portal Controller (Read-Only)
 * Strictly scoped to the authenticated tenant's own records.
 */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const user = window.Auth.requireRole("tenant");
    if (!user) return;

    document.getElementById("tenantPortalUserLabel").textContent = user.fullName || user.username;
    document.getElementById("tenantLogoutBtn").addEventListener("click", () => window.Auth.logout());

    const tenant = user.tenantId ? window.DataService.getTenantById(user.tenantId) : null;
    if (!tenant) {
      document.getElementById("portalMissingTenantAlert").classList.remove("d-none");
      document.getElementById("portalContent").classList.add("d-none");
      return;
    }

    // Profile
    document.getElementById("tpFullName").textContent = `${tenant.firstName} ${tenant.lastName}`;
    document.getElementById("tpContact").textContent = `Contact: ${tenant.contactNumber}`;
    document.getElementById("tpAddress").textContent = `Address: ${tenant.address}`;
    document.getElementById("tpRegDate").textContent = window.UIHelpers.formatDate(tenant.registrationDate);
    document.getElementById("tpStatusBadge").innerHTML = window.UIHelpers.getStatusBadge(tenant.status);

    // Balance Summary
    const balance = window.DataService.getTenantBalanceSummary(tenant.id);
    document.getElementById("tpTotalBilled").textContent = window.UIHelpers.formatCurrency(balance.totalCharge);
    document.getElementById("tpTotalPaid").textContent = window.UIHelpers.formatCurrency(balance.totalPaid);
    document.getElementById("tpBalance").textContent = window.UIHelpers.formatCurrency(balance.balance);
    document.getElementById("tpPayStatusBadge").innerHTML = window.UIHelpers.getStatusBadge(balance.status);

    // Rental Info (own rentals only)
    const rentals = window.DataService.getRentals().filter((r) => r.tenantId === tenant.id);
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

    // Payment History (own payments only)
    const payments = window.DataService.getPayments()
      .filter((p) => p.tenantId === tenant.id)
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
  });
})();

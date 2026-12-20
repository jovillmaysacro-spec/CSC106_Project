/**
 * BoardEase Payment Management Controller
 */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const user = window.Auth.requireRole("admin");
    if (!user) return;

    window.UIHelpers.renderAdminLayout({
      activePage: "payments",
      pageTitle: "Payment Management",
      user
    });

    const form = document.getElementById("recordPaymentForm");
    const payTenantSelect = document.getElementById("payTenantSelect");
    const payRentalSelect = document.getElementById("payRentalSelect");
    const payAmountInput = document.getElementById("payAmountInput");
    const payDateInput = document.getElementById("payDateInput");
    const payPeriodInput = document.getElementById("payPeriodInput");
    const payRefInput = document.getElementById("payRefInput");
    const payRemarksInput = document.getElementById("payRemarksInput");

    const filterTenant = document.getElementById("filterPayTenant");
    const filterDate = document.getElementById("filterPayDate");
    const filterPeriod = document.getElementById("filterPayPeriod");

    const balancesBody = document.getElementById("tenantBalancesBody");
    const historyBody = document.getElementById("paymentHistoryBody");
    const detailModal = new bootstrap.Modal(document.getElementById("paymentDetailModal"));

    function populateTenantSelectors() {
      const tenants = window.DataService.getTenants();
      const rentalTenants = tenants.filter((t) =>
        window.DataService.getRentals().some((r) => r.tenantId === t.id)
      );

      payTenantSelect.innerHTML =
        `<option value="">Select tenant...</option>` +
        rentalTenants
          .map(
            (t) =>
              `<option value="${window.UIHelpers.escapeHtml(t.id)}">${window.UIHelpers.escapeHtml(t.firstName + " " + t.lastName)}</option>`
          )
          .join("");

      const currentFilter = filterTenant.value;
      filterTenant.innerHTML =
        `<option value="All">All Tenants</option>` +
        tenants
          .map(
            (t) =>
              `<option value="${window.UIHelpers.escapeHtml(t.id)}">${window.UIHelpers.escapeHtml(t.firstName + " " + t.lastName)}</option>`
          )
          .join("");
      if (currentFilter) filterTenant.value = currentFilter;
    }

    function populateRentalsForTenant(tenantId) {
      if (!tenantId) {
        payRentalSelect.innerHTML = `<option value="">Select tenant first...</option>`;
        return;
      }
      const rentals = window.DataService.getRentals().filter((r) => r.tenantId === tenantId);
      if (rentals.length === 0) {
        payRentalSelect.innerHTML = `<option value="">No rentals for this tenant</option>`;
        return;
      }
      payRentalSelect.innerHTML = rentals
        .map((r) => {
          const bed = window.DataService.getBedSpaceById(r.bedSpaceId);
          return `<option value="${window.UIHelpers.escapeHtml(r.id)}" data-rate="${r.monthlyRate}">${window.UIHelpers.escapeHtml((bed ? bed.bedLabel : "Bed") + " (" + r.status + ") — " + window.UIHelpers.formatCurrency(r.monthlyRate))}</option>`;
        })
        .join("");

      const selectedOpt = payRentalSelect.options[payRentalSelect.selectedIndex];
      if (selectedOpt && selectedOpt.getAttribute("data-rate")) {
        payAmountInput.value = selectedOpt.getAttribute("data-rate");
      }
    }

    function renderBalances() {
      const tenants = window.DataService.getTenants().filter((t) =>
        window.DataService.getRentals().some((r) => r.tenantId === t.id)
      );

      if (tenants.length === 0) {
        balancesBody.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-3">No tenant rental balances to show.</td></tr>`;
        return;
      }

      balancesBody.innerHTML = tenants
        .map((t) => {
          const s = window.DataService.getTenantBalanceSummary(t.id);
          return `
            <tr>
              <td class="fw-semibold">${window.UIHelpers.escapeHtml(t.firstName + " " + t.lastName)}</td>
              <td class="text-end">${window.UIHelpers.formatCurrency(s.totalCharge)}</td>
              <td class="text-end text-success">${window.UIHelpers.formatCurrency(s.totalPaid)}</td>
              <td class="text-end fw-bold ${s.balance > 0 ? "text-danger" : ""}">${window.UIHelpers.formatCurrency(s.balance)}</td>
              <td>${window.UIHelpers.getStatusBadge(s.status)}</td>
            </tr>`;
        })
        .join("");
    }

    function renderHistory() {
      const tFilter = filterTenant.value;
      const dFilter = filterDate.value;
      const pFilter = filterPeriod.value;

      const payments = window.DataService.getPayments()
        .filter((p) => {
          const matchTenant = tFilter === "All" || p.tenantId === tFilter;
          const matchDate = !dFilter || p.paymentDate === dFilter;
          const matchPeriod = !pFilter || p.rentalPeriod === pFilter;
          return matchTenant && matchDate && matchPeriod;
        })
        .sort((a, b) => (b.paymentDate || "").localeCompare(a.paymentDate || ""));

      if (payments.length === 0) {
        historyBody.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">No payment records found.</td></tr>`;
        return;
      }

      historyBody.innerHTML = payments
        .map((p) => {
          const tenant = window.DataService.getTenantById(p.tenantId);
          return `
            <tr>
              <td>${window.UIHelpers.formatDate(p.paymentDate)}</td>
              <td class="fw-semibold">${window.UIHelpers.escapeHtml(tenant ? tenant.firstName + " " + tenant.lastName : "Unknown")}</td>
              <td>${window.UIHelpers.formatPeriod(p.rentalPeriod)}</td>
              <td class="text-end fw-semibold text-success">${window.UIHelpers.formatCurrency(p.amount)}</td>
              <td class="text-end">
                <button type="button" class="btn btn-sm btn-outline-info view-pay-btn" data-id="${window.UIHelpers.escapeHtml(p.id)}">
                  <i class="bi bi-receipt me-1"></i>Verify
                </button>
              </td>
            </tr>`;
        })
        .join("");

      historyBody.querySelectorAll(".view-pay-btn").forEach((btn) => {
        btn.addEventListener("click", () => openDetailModal(btn.getAttribute("data-id")));
      });
    }

    function openDetailModal(paymentId) {
      const payment = window.DataService.getPayments().find((p) => p.id === paymentId);
      if (!payment) return;
      const tenant = window.DataService.getTenantById(payment.tenantId);
      const rental = window.DataService.getRentals().find((r) => r.id === payment.rentalId);
      const bed = rental ? window.DataService.getBedSpaceById(rental.bedSpaceId) : null;

      document.getElementById("paymentDetailBody").innerHTML = `
        <dl class="row mb-0">
          <dt class="col-sm-4">Payment ID</dt>
          <dd class="col-sm-8"><code>${window.UIHelpers.escapeHtml(payment.id)}</code></dd>
          <dt class="col-sm-4">Tenant</dt>
          <dd class="col-sm-8 fw-semibold">${window.UIHelpers.escapeHtml(tenant ? tenant.firstName + " " + tenant.lastName : "—")}</dd>
          <dt class="col-sm-4">Bed Space</dt>
          <dd class="col-sm-8">${window.UIHelpers.escapeHtml(bed ? bed.bedLabel : "—")}</dd>
          <dt class="col-sm-4">Amount Paid</dt>
          <dd class="col-sm-8 fw-bold text-success">${window.UIHelpers.formatCurrency(payment.amount)}</dd>
          <dt class="col-sm-4">Payment Date</dt>
          <dd class="col-sm-8">${window.UIHelpers.formatDate(payment.paymentDate)}</dd>
          <dt class="col-sm-4">Rental Period</dt>
          <dd class="col-sm-8">${window.UIHelpers.formatPeriod(payment.rentalPeriod)}</dd>
          <dt class="col-sm-4">Reference</dt>
          <dd class="col-sm-8"><code>${window.UIHelpers.escapeHtml(payment.reference || "—")}</code></dd>
          <dt class="col-sm-4">Remarks</dt>
          <dd class="col-sm-8">${window.UIHelpers.escapeHtml(payment.remarks || "—")}</dd>
        </dl>
      `;
      detailModal.show();
    }

    payTenantSelect.addEventListener("change", () => {
      populateRentalsForTenant(payTenantSelect.value);
    });

    payRentalSelect.addEventListener("change", () => {
      const opt = payRentalSelect.options[payRentalSelect.selectedIndex];
      if (opt && opt.getAttribute("data-rate")) {
        payAmountInput.value = opt.getAttribute("data-rate");
      }
    });

    filterTenant.addEventListener("change", renderHistory);
    filterDate.addEventListener("change", renderHistory);
    filterPeriod.addEventListener("change", renderHistory);
    document.getElementById("clearPayFiltersBtn").addEventListener("click", () => {
      filterTenant.value = "All";
      filterDate.value = "";
      filterPeriod.value = "";
      renderHistory();
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        return;
      }

      try {
        window.DataService.recordPayment({
          rentalId: payRentalSelect.value,
          amount: Number(payAmountInput.value),
          paymentDate: payDateInput.value,
          rentalPeriod: payPeriodInput.value,
          reference: payRefInput.value,
          remarks: payRemarksInput.value
        });
        window.UIHelpers.showToast("Payment recorded successfully.");
        form.reset();
        form.classList.remove("was-validated");
        payDateInput.value = new Date().toISOString().slice(0, 10);
        payPeriodInput.value = new Date().toISOString().slice(0, 7);
        populateRentalsForTenant("");
        renderBalances();
        renderHistory();
      } catch (err) {
        window.UIHelpers.showToast(err.message, "danger");
      }
    });

    const today = new Date();
    payDateInput.value = today.toISOString().slice(0, 10);
    payPeriodInput.value = today.toISOString().slice(0, 7);

    populateTenantSelectors();
    populateRentalsForTenant("");
    renderBalances();
    renderHistory();
  });
})();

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
    const payMethodSelect = document.getElementById("payMethodSelect");
    const payRefInput = document.getElementById("payRefInput");
    const payRemarksInput = document.getElementById("payRemarksInput");

    const filterTenant = document.getElementById("filterPayTenant");
    const filterDate = document.getElementById("filterPayDate");
    const filterPeriod = document.getElementById("filterPayPeriod");

    const balancesBody = document.getElementById("tenantBalancesBody");
    const noticesBody = document.getElementById("noticesTableBody");
    const historyBody = document.getElementById("paymentHistoryBody");
    const detailModal = new bootstrap.Modal(document.getElementById("paymentDetailModal"));

    const sendReminderModal = new bootstrap.Modal(document.getElementById("sendReminderModal"));
    const sendReminderForm = document.getElementById("sendReminderForm");
    const remTenantSelect = document.getElementById("remTenantSelect");
    const remRentalSelect = document.getElementById("remRentalSelect");
    const remPeriodInput = document.getElementById("remPeriodInput");
    const remDueDateInput = document.getElementById("remDueDateInput");
    const remAmountInput = document.getElementById("remAmountInput");
    const remMessageInput = document.getElementById("remMessageInput");

    const markOverdueModal = new bootstrap.Modal(document.getElementById("markOverdueModal"));
    const markOverdueForm = document.getElementById("markOverdueForm");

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

      remTenantSelect.innerHTML =
        `<option value="">Select tenant...</option>` +
        `<option value="__ALL_UNPAID__">All Unpaid Tenants (Haven't Paid)</option>` +
        `<option value="__ALL_OVERDUE__">All Overdue Tenants (Past Due Date)</option>` +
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
          <dt class="col-sm-4">Method</dt>
          <dd class="col-sm-8">${window.UIHelpers.escapeHtml(payment.paymentMethod || "Manual")}</dd>
          <dt class="col-sm-4">Reference</dt>
          <dd class="col-sm-8"><code>${window.UIHelpers.escapeHtml(payment.reference || "—")}</code></dd>
          <dt class="col-sm-4">Remarks</dt>
          <dd class="col-sm-8">${window.UIHelpers.escapeHtml(payment.remarks || "—")}</dd>
        </dl>
      `;
      detailModal.show();
    }

    function populateReminderRentals(tenantId) {
      if (tenantId === "__ALL_UNPAID__" || tenantId === "__ALL_OVERDUE__") {
        remRentalSelect.innerHTML = `<option value="__BULK__">${
          tenantId === "__ALL_UNPAID__"
            ? "All active/unpaid rental assignments"
            : "All overdue rental assignments (past due date)"
        }</option>`;
        remRentalSelect.disabled = true;
        remRentalSelect.required = false;
        remAmountInput.value = "";
        remAmountInput.placeholder = "Auto per tenant";
        remAmountInput.disabled = true;
        remAmountInput.required = false;
        return;
      }

      remRentalSelect.disabled = false;
      remRentalSelect.required = true;
      remAmountInput.disabled = false;
      remAmountInput.required = true;
      remAmountInput.placeholder = "";

      if (!tenantId) {
        remRentalSelect.innerHTML = `<option value="">Select tenant first...</option>`;
        return;
      }
      const rentals = window.DataService.getRentals().filter((r) => r.tenantId === tenantId);
      if (rentals.length === 0) {
        remRentalSelect.innerHTML = `<option value="">No rentals for this tenant</option>`;
        return;
      }
      remRentalSelect.innerHTML = rentals
        .map((r) => {
          const bed = window.DataService.getBedSpaceById(r.bedSpaceId);
          return `<option value="${window.UIHelpers.escapeHtml(r.id)}" data-rate="${r.monthlyRate}">${window.UIHelpers.escapeHtml((bed ? bed.bedLabel : "Bed") + " (" + r.status + ") — " + window.UIHelpers.formatCurrency(r.monthlyRate))}</option>`;
        })
        .join("");
      const selectedOpt = remRentalSelect.options[remRentalSelect.selectedIndex];
      if (selectedOpt && selectedOpt.getAttribute("data-rate")) {
        remAmountInput.value = selectedOpt.getAttribute("data-rate");
      }
    }

    function renderNotices() {
      const notices = window.DataService.getNotices()
        .slice()
        .sort((a, b) => (b.updatedAt || b.createdAt || "").localeCompare(a.updatedAt || a.createdAt || ""));

      if (notices.length === 0) {
        noticesBody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-3">No payment reminders sent yet.</td></tr>`;
        return;
      }

      noticesBody.innerHTML = notices
        .map((n) => {
          const tenant = window.DataService.getTenantById(n.tenantId);
          const total = Number(n.amountDue || 0) + Number(n.lateFee || 0);
          const feeNote = Number(n.lateFee || 0) > 0
            ? `<div class="small text-danger">+${window.UIHelpers.formatCurrency(n.lateFee)} late fee</div>`
            : "";
          const actionBtn =
            n.status === "Pending"
              ? `<button type="button" class="btn btn-sm btn-outline-danger mark-overdue-btn" data-id="${window.UIHelpers.escapeHtml(n.id)}">Mark Overdue</button>`
              : `<span class="small text-muted">—</span>`;
          return `
            <tr>
              <td class="fw-semibold">${window.UIHelpers.escapeHtml(tenant ? tenant.firstName + " " + tenant.lastName : "Unknown")}</td>
              <td>${window.UIHelpers.formatPeriod(n.rentalPeriod)}</td>
              <td>${window.UIHelpers.formatDate(n.dueDate)}</td>
              <td class="text-end">${window.UIHelpers.formatCurrency(total)}${feeNote}</td>
              <td>${window.UIHelpers.getStatusBadge(n.status)}</td>
              <td class="text-end">${actionBtn}</td>
            </tr>`;
        })
        .join("");

      noticesBody.querySelectorAll(".mark-overdue-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const notice = window.DataService.getNotices().find((n) => n.id === btn.getAttribute("data-id"));
          if (!notice) return;
          const tenant = window.DataService.getTenantById(notice.tenantId);
          document.getElementById("overdueNoticeIdInput").value = notice.id;
          document.getElementById("overdueNoticeSummary").textContent =
            `Tenant: ${tenant ? tenant.firstName + " " + tenant.lastName : "—"} • Period: ${window.UIHelpers.formatPeriod(notice.rentalPeriod)} • Amount Due: ${window.UIHelpers.formatCurrency(notice.amountDue)}`;
          document.getElementById("overdueLateFeeInput").value = "0";
          document.getElementById("overdueMessageInput").value = "";
          markOverdueForm.classList.remove("was-validated");
          markOverdueModal.show();
        });
      });
    }

    document.getElementById("openSendReminderBtn").addEventListener("click", () => {
      sendReminderForm.reset();
      remPeriodInput.value = new Date().toISOString().slice(0, 7);
      const due = new Date();
      due.setDate(due.getDate() + 5);
      remDueDateInput.value = due.toISOString().slice(0, 10);
      populateReminderRentals("");
      sendReminderForm.classList.remove("was-validated");
      sendReminderModal.show();
    });

    remTenantSelect.addEventListener("change", () => {
      populateReminderRentals(remTenantSelect.value);
    });

    remRentalSelect.addEventListener("change", () => {
      const opt = remRentalSelect.options[remRentalSelect.selectedIndex];
      if (opt && opt.getAttribute("data-rate")) {
        remAmountInput.value = opt.getAttribute("data-rate");
      }
    });

    sendReminderForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!sendReminderForm.checkValidity()) {
        sendReminderForm.classList.add("was-validated");
        return;
      }
      try {
        const selectedTarget = remTenantSelect.value;
        const period = remPeriodInput.value;
        const dueDate = remDueDateInput.value;
        const customMessage = remMessageInput.value;

        if (selectedTarget === "__ALL_UNPAID__") {
          const payments = window.DataService.getPayments();
          const unpaidRentals = window.DataService.getRentals().filter((r) => {
            const summary = window.DataService.getRentalBalanceSummary(r.id);
            const paidForPeriod = payments.some(
              (p) => p.rentalId === r.id && p.rentalPeriod === period
            );
            return (r.status === "Active" && !paidForPeriod) || summary.balance > 0;
          });

          if (unpaidRentals.length === 0) {
            window.UIHelpers.showToast("No unpaid tenants found.", "warning");
            return;
          }

          unpaidRentals.forEach((r) => {
            const summary = window.DataService.getRentalBalanceSummary(r.id);
            const amountDue = summary.balance > 0 ? summary.balance : Number(r.monthlyRate || 0);
            if (amountDue > 0) {
              window.DataService.sendPaymentReminder({
                rentalId: r.id,
                rentalPeriod: period,
                dueDate,
                amountDue,
                message: customMessage
              });
            }
          });

          sendReminderModal.hide();
          renderNotices();
          window.UIHelpers.showToast(`Payment reminder sent to ${unpaidRentals.length} unpaid tenant(s).`);
          return;
        }

        if (selectedTarget === "__ALL_OVERDUE__") {
          const todayStr = new Date().toISOString().slice(0, 10);
          const notices = window.DataService.getNotices();
          const pastDueNotices = notices.filter(
            (n) => n.status === "Pending" && n.dueDate && n.dueDate < todayStr
          );
          let count = 0;

          pastDueNotices.forEach((n) => {
            window.DataService.markNoticeOverdue(n.id, 0, customMessage);
            count += 1;
          });

          if (dueDate < todayStr) {
            const payments = window.DataService.getPayments();
            const coveredRentalIds = new Set(
              notices
                .filter((n) => n.rentalPeriod === period && n.status !== "Paid")
                .map((n) => n.rentalId)
            );

            window.DataService.getRentals().forEach((r) => {
              if (coveredRentalIds.has(r.id)) return;
              const summary = window.DataService.getRentalBalanceSummary(r.id);
              const paidForPeriod = payments.some(
                (p) => p.rentalId === r.id && p.rentalPeriod === period
              );
              if ((r.status === "Active" && !paidForPeriod) || summary.balance > 0) {
                const amountDue = summary.balance > 0 ? summary.balance : Number(r.monthlyRate || 0);
                if (amountDue > 0) {
                  const created = window.DataService.sendPaymentReminder({
                    rentalId: r.id,
                    rentalPeriod: period,
                    dueDate,
                    amountDue,
                    message: customMessage
                  });
                  window.DataService.markNoticeOverdue(created.id, 0, customMessage);
                  count += 1;
                }
              }
            });
          }

          if (count === 0) {
            window.UIHelpers.showToast("No overdue tenants past the due date found.", "warning");
            return;
          }

          sendReminderModal.hide();
          renderNotices();
          renderBalances();
          window.UIHelpers.showToast(`Overdue notice sent to ${count} overdue tenant(s).`);
          return;
        }

        window.DataService.sendPaymentReminder({
          rentalId: remRentalSelect.value,
          rentalPeriod: period,
          dueDate,
          amountDue: Number(remAmountInput.value),
          message: customMessage
        });
        sendReminderModal.hide();
        renderNotices();
        window.UIHelpers.showToast("Payment reminder sent to tenant.");
      } catch (err) {
        window.UIHelpers.showToast(err.message, "danger");
      }
    });

    markOverdueForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!markOverdueForm.checkValidity()) {
        markOverdueForm.classList.add("was-validated");
        return;
      }
      try {
        window.DataService.markNoticeOverdue(
          document.getElementById("overdueNoticeIdInput").value,
          Number(document.getElementById("overdueLateFeeInput").value || 0),
          document.getElementById("overdueMessageInput").value
        );
        markOverdueModal.hide();
        renderNotices();
        renderBalances();
        window.UIHelpers.showToast("Marked as overdue and overdue notice sent.");
      } catch (err) {
        window.UIHelpers.showToast(err.message, "danger");
      }
    });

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
          paymentMethod: payMethodSelect.value,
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
        renderNotices();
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
    renderNotices();
    renderHistory();
  });
})();

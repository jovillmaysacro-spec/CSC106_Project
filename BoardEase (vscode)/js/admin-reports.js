/**
 * BoardEase Reports Controller
 */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const user = window.Auth.requireRole("admin");
    if (!user) return;

    window.UIHelpers.renderAdminLayout({
      activePage: "reports",
      pageTitle: "Reports & Analytics",
      user
    });

    const fromDateInput = document.getElementById("reportFromDate");
    const toDateInput = document.getElementById("reportToDate");
    const statusFilter = document.getElementById("reportStatusFilter");

    const occupancyBody = document.getElementById("occupancyReportBody");
    const paymentSummaryBody = document.getElementById("paymentSummaryBody");
    const filteredTotalEl = document.getElementById("filteredTotalCollected");
    const outstandingBody = document.getElementById("outstandingReportBody");

    function renderOccupancy() {
      const rooms = window.DataService.getRooms();
      const beds = window.DataService.getBedSpaces();

      if (rooms.length === 0) {
        occupancyBody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-3">No rooms found.</td></tr>`;
        return;
      }

      occupancyBody.innerHTML = rooms
        .map((r) => {
          const roomBeds = beds.filter((b) => b.roomId === r.id);
          const occ = roomBeds.filter((b) => b.status === "Occupied").length;
          const avail = roomBeds.filter((b) => b.status === "Available").length;
          const unavail = roomBeds.filter((b) => b.status === "Unavailable").length;
          return `
            <tr>
              <td class="fw-semibold">${window.UIHelpers.escapeHtml(r.roomNumber)}</td>
              <td>${window.UIHelpers.escapeHtml(r.description)}</td>
              <td class="text-center">${roomBeds.length}</td>
              <td class="text-center text-danger fw-semibold">${occ}</td>
              <td class="text-center text-success fw-semibold">${avail}</td>
              <td class="text-center text-secondary">${unavail}</td>
              <td>${window.UIHelpers.getStatusBadge(r.status)}</td>
            </tr>`;
        })
        .join("");
    }

    function getFilteredPayments() {
      const from = fromDateInput.value;
      const to = toDateInput.value;
      return window.DataService.getPayments()
        .filter((p) => {
          const afterFrom = !from || p.paymentDate >= from;
          const beforeTo = !to || p.paymentDate <= to;
          return afterFrom && beforeTo;
        })
        .sort((a, b) => (b.paymentDate || "").localeCompare(a.paymentDate || ""));
    }

    function renderPaymentSummary() {
      const payments = getFilteredPayments();
      const total = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
      filteredTotalEl.textContent = `Total: ${window.UIHelpers.formatCurrency(total)}`;

      if (payments.length === 0) {
        paymentSummaryBody.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-3">No payments in the selected date range.</td></tr>`;
        return;
      }

      paymentSummaryBody.innerHTML = payments
        .map((p) => {
          const tenant = window.DataService.getTenantById(p.tenantId);
          return `
            <tr>
              <td>${window.UIHelpers.formatDate(p.paymentDate)}</td>
              <td class="fw-semibold">${window.UIHelpers.escapeHtml(tenant ? tenant.firstName + " " + tenant.lastName : "Unknown")}</td>
              <td>${window.UIHelpers.formatPeriod(p.rentalPeriod)}</td>
              <td><code>${window.UIHelpers.escapeHtml(p.reference || "—")}</code></td>
              <td class="text-end fw-semibold text-success">${window.UIHelpers.formatCurrency(p.amount)}</td>
            </tr>`;
        })
        .join("");
    }

    function getFilteredBalances() {
      const status = statusFilter.value;
      return window.DataService.getTenants()
        .map((t) => {
          const summary = window.DataService.getTenantBalanceSummary(t.id);
          return { tenant: t, summary };
        })
        .filter((item) => status === "All" || item.summary.status === status);
    }

    function renderOutstanding() {
      const rows = getFilteredBalances();
      if (rows.length === 0) {
        outstandingBody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-3">No matching tenant balance records.</td></tr>`;
        return;
      }

      outstandingBody.innerHTML = rows
        .map(
          ({ tenant, summary }) => `
          <tr>
            <td class="fw-semibold">${window.UIHelpers.escapeHtml(tenant.firstName + " " + tenant.lastName)}</td>
            <td>${window.UIHelpers.escapeHtml(tenant.contactNumber)}</td>
            <td class="text-end">${window.UIHelpers.formatCurrency(summary.totalCharge)}</td>
            <td class="text-end text-success">${window.UIHelpers.formatCurrency(summary.totalPaid)}</td>
            <td class="text-end fw-bold ${summary.balance > 0 ? "text-danger" : ""}">${window.UIHelpers.formatCurrency(summary.balance)}</td>
            <td>${window.UIHelpers.getStatusBadge(summary.status)}</td>
          </tr>`
        )
        .join("");
    }

    function renderAll() {
      renderOccupancy();
      renderPaymentSummary();
      renderOutstanding();
    }

    function exportToCsv() {
      const rows = [["Tenant", "Contact", "Total Charges", "Total Paid", "Outstanding Balance", "Status"]];
      getFilteredBalances().forEach(({ tenant, summary }) => {
        rows.push([
          `${tenant.firstName} ${tenant.lastName}`,
          tenant.contactNumber,
          summary.totalCharge.toFixed(2),
          summary.totalPaid.toFixed(2),
          summary.balance.toFixed(2),
          summary.status
        ]);
      });

      const csv = rows
        .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
        .join("\r\n");

      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `boardease-report-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      window.UIHelpers.showToast("Report exported to CSV.");
    }

    fromDateInput.addEventListener("change", renderPaymentSummary);
    toDateInput.addEventListener("change", renderPaymentSummary);
    statusFilter.addEventListener("change", renderOutstanding);

    document.getElementById("resetReportFiltersBtn").addEventListener("click", () => {
      fromDateInput.value = "";
      toDateInput.value = "";
      statusFilter.value = "All";
      renderAll();
    });

    document.getElementById("exportCsvBtn").addEventListener("click", exportToCsv);
    document.getElementById("printReportBtn").addEventListener("click", () => {
      document.getElementById("printGeneratedAt").textContent =
        "Generated: " + new Date().toLocaleString("en-PH");
      window.print();
    });

    renderAll();
  });
})();

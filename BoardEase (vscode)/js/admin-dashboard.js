/**
 * BoardEase Admin Dashboard Controller
 */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const user = window.Auth.requireRole("admin");
    if (!user) return;

    window.UIHelpers.renderAdminLayout({
      activePage: "dashboard",
      pageTitle: "Administrator Dashboard",
      user
    });

    const stats = window.DataService.getDashboardStats();

    // Render summary stat cards
    const cards = [
      {
        label: "Total Rooms",
        value: stats.totalRooms,
        icon: "bi-door-open",
        bg: "bg-primary-subtle text-primary"
      },
      {
        label: "Total Bed Spaces",
        value: stats.totalBeds,
        icon: "bi-grid-3x3-gap",
        bg: "bg-info-subtle text-info-emphasis"
      },
      {
        label: "Occupied Beds",
        value: stats.occupiedBeds,
        icon: "bi-person-check",
        bg: "bg-danger-subtle text-danger"
      },
      {
        label: "Available Beds",
        value: stats.availableBeds,
        icon: "bi-check-circle",
        bg: "bg-success-subtle text-success"
      },
      {
        label: "Active Tenants",
        value: stats.activeTenants,
        icon: "bi-people",
        bg: "bg-warning-subtle text-warning-emphasis"
      }
    ];

    const summaryRow = document.getElementById("summaryCardsRow");
    summaryRow.innerHTML = cards
      .map(
        (c) => `
      <div class="col-6 col-md-4 col-xl">
        <div class="card stat-card h-100">
          <div class="card-body d-flex align-items-center justify-content-between gap-2">
            <div>
              <div class="text-muted small fw-semibold">${window.UIHelpers.escapeHtml(c.label)}</div>
              <div class="h3 fw-bold mb-0 mt-1">${c.value}</div>
            </div>
            <div class="stat-icon ${c.bg}">
              <i class="bi ${c.icon}"></i>
            </div>
          </div>
        </div>
      </div>`
      )
      .join("");

    const totalCollectedVal = document.getElementById("totalCollectedVal");
if (totalCollectedVal) {
  totalCollectedVal.textContent = window.UIHelpers.formatCurrency(
    stats.totalCollected
  );
}

const totalOutstandingVal = document.getElementById("totalOutstandingVal");
if (totalOutstandingVal) {
  totalOutstandingVal.textContent = window.UIHelpers.formatCurrency(
    stats.totalOutstanding
  );
}
    // Occupancy Donut Chart
    const ctx = document.getElementById("occupancyChart");
    if (ctx && window.Chart) {
      new window.Chart(ctx, {
        type: "doughnut",
        data: {
          labels: ["Occupied", "Available", "Unavailable"],
          datasets: [
            {
              data: [stats.occupiedBeds, stats.availableBeds, stats.unavailableBeds],
              backgroundColor: ["#dc3545", "#198754", "#6c757d"],
              borderWidth: 2,
              borderColor: "#ffffff"
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: "bottom",
              labels: { boxWidth: 12, padding: 14 }
            }
          },
          cutout: "62%"
        }
      });
    }

    // Recent Payments Table
    const payments = window.DataService.getPayments()
      .slice()
      .sort((a, b) => (b.paymentDate || "").localeCompare(a.paymentDate || ""))
      .slice(0, 6);

    const tbody = document.getElementById("recentPaymentsBody");
    if (payments.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">No payments recorded yet.</td></tr>`;
      return;
    }

    tbody.innerHTML = payments
      .map((p) => {
        const tenant = window.DataService.getTenantById(p.tenantId);
        const tenantName = tenant
          ? `${tenant.firstName} ${tenant.lastName}`
          : "Unknown Tenant";
        return `
          <tr>
            <td>${window.UIHelpers.formatDate(p.paymentDate)}</td>
            <td class="fw-semibold">${window.UIHelpers.escapeHtml(tenantName)}</td>
            <td>${window.UIHelpers.formatPeriod(p.rentalPeriod)}</td>
            <td><code>${window.UIHelpers.escapeHtml(p.reference || "—")}</code></td>
            <td class="text-end fw-semibold text-success">${window.UIHelpers.formatCurrency(p.amount)}</td>
          </tr>
        `;
      })
      .join("");
  });
})();

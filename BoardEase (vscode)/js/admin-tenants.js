/**
 * BoardEase Tenant Management Controller
 */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const user = window.Auth.requireRole("admin");
    if (!user) return;

    window.UIHelpers.renderAdminLayout({
      activePage: "tenants",
      pageTitle: "Tenant Management",
      user
    });

    const PAGE_SIZE = 6;
    let currentPage = 1;

    const searchInput = document.getElementById("tenantSearchInput");
    const statusFilter = document.getElementById("tenantStatusFilter");
    const tbody = document.getElementById("tenantsTableBody");
    const countLabel = document.getElementById("tenantCountLabel");
    const paginationEl = document.getElementById("tenantPagination");

    const formModalEl = document.getElementById("tenantFormModal");
    const formModal = new bootstrap.Modal(formModalEl);
    const form = document.getElementById("tenantForm");
    const profileModal = new bootstrap.Modal(document.getElementById("tenantProfileModal"));

    function getFilteredTenants() {
      const q = searchInput.value.trim().toLowerCase();
      const status = statusFilter.value;
      return window.DataService.getTenants().filter((t) => {
        const fullName = `${t.firstName} ${t.lastName}`.toLowerCase();
        const matchesName = !q || fullName.includes(q);
        const matchesStatus = status === "All" || t.status === status;
        return matchesName && matchesStatus;
      });
    }

    function renderTable() {
      const filtered = getFilteredTenants();
      const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
      if (currentPage > totalPages) currentPage = totalPages;

      const start = (currentPage - 1) * PAGE_SIZE;
      const paged = filtered.slice(start, start + PAGE_SIZE);

      countLabel.textContent = `Showing ${paged.length} of ${filtered.length} tenant(s)`;

      if (paged.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">No tenants found.</td></tr>`;
      } else {
        tbody.innerHTML = paged
          .map(
            (t) => `
          <tr>
            <td class="fw-semibold">${window.UIHelpers.escapeHtml(t.firstName + " " + t.lastName)}</td>
            <td>${window.UIHelpers.escapeHtml(t.contactNumber)}</td>
            <td class="text-truncate" style="max-width: 240px;">${window.UIHelpers.escapeHtml(t.address)}</td>
            <td>${window.UIHelpers.formatDate(t.registrationDate)}</td>
            <td>${window.UIHelpers.getStatusBadge(t.status)}</td>
            <td class="text-end text-nowrap">
              <button type="button" class="btn btn-sm btn-outline-info me-1 view-profile-btn" data-id="${window.UIHelpers.escapeHtml(t.id)}" title="View Profile">
                <i class="bi bi-eye"></i> Profile
              </button>
              <button type="button" class="btn btn-sm btn-outline-primary edit-tenant-btn" data-id="${window.UIHelpers.escapeHtml(t.id)}" title="Edit Tenant">
                <i class="bi bi-pencil"></i> Edit
              </button>
            </td>
          </tr>`
          )
          .join("");
      }

      window.UIHelpers.renderPagination(paginationEl, filtered.length, currentPage, PAGE_SIZE, (page) => {
        currentPage = page;
        renderTable();
      });

      tbody.querySelectorAll(".edit-tenant-btn").forEach((btn) => {
        btn.addEventListener("click", () => openEditModal(btn.getAttribute("data-id")));
      });
      tbody.querySelectorAll(".view-profile-btn").forEach((btn) => {
        btn.addEventListener("click", () => openProfileModal(btn.getAttribute("data-id")));
      });
    }

    function openRegisterModal() {
      document.getElementById("tenantFormModalTitle").textContent = "Register Tenant";
      document.getElementById("tenantIdField").value = "";
      form.reset();
      document.getElementById("regDateField").value = new Date().toISOString().slice(0, 10);
      document.getElementById("tenantStatusField").value = "Active";
      form.classList.remove("was-validated");
      formModal.show();
    }

    function openEditModal(id) {
      const tenant = window.DataService.getTenantById(id);
      if (!tenant) return;
      document.getElementById("tenantFormModalTitle").textContent = "Edit Tenant";
      document.getElementById("tenantIdField").value = tenant.id;
      document.getElementById("firstNameField").value = tenant.firstName;
      document.getElementById("lastNameField").value = tenant.lastName;
      document.getElementById("contactField").value = tenant.contactNumber;
      document.getElementById("addressField").value = tenant.address;
      document.getElementById("regDateField").value = tenant.registrationDate;
      document.getElementById("tenantStatusField").value = tenant.status;
      form.classList.remove("was-validated");
      formModal.show();
    }

    function openProfileModal(id) {
      const tenant = window.DataService.getTenantById(id);
      if (!tenant) return;

      const rentals = window.DataService.getRentals().filter((r) => r.tenantId === id);
      const activeRental = rentals.find((r) => r.status === "Active");
      const payments = window.DataService.getPayments()
        .filter((p) => p.tenantId === id)
        .sort((a, b) => (b.paymentDate || "").localeCompare(a.paymentDate || ""));
      const balanceInfo = window.DataService.getTenantBalanceSummary(id);

      let assignmentHtml = `<div class="text-muted">No active bed-space assignment.</div>`;
      if (activeRental) {
        const bed = window.DataService.getBedSpaceById(activeRental.bedSpaceId);
        const room = bed ? window.DataService.getRoomById(bed.roomId) : null;
        assignmentHtml = `
          <div class="row g-2 small">
            <div class="col-sm-4"><strong>Room:</strong> ${window.UIHelpers.escapeHtml(room ? room.roomNumber : "—")}</div>
            <div class="col-sm-4"><strong>Bed Space:</strong> ${window.UIHelpers.escapeHtml(bed ? bed.bedLabel : "—")}</div>
            <div class="col-sm-4"><strong>Monthly Rate:</strong> ${window.UIHelpers.formatCurrency(activeRental.monthlyRate)}</div>
            <div class="col-sm-4"><strong>Start Date:</strong> ${window.UIHelpers.formatDate(activeRental.startDate)}</div>
            <div class="col-sm-4"><strong>Balance:</strong> <span class="fw-bold">${window.UIHelpers.formatCurrency(balanceInfo.balance)}</span></div>
            <div class="col-sm-4"><strong>Payment Status:</strong> ${window.UIHelpers.getStatusBadge(balanceInfo.status)}</div>
          </div>`;
      }

      const rentalsRows = rentals.length
        ? rentals
            .map((r) => {
              const bed = window.DataService.getBedSpaceById(r.bedSpaceId);
              return `<tr>
                <td>${window.UIHelpers.escapeHtml(bed ? bed.bedLabel : "—")}</td>
                <td>${window.UIHelpers.formatDate(r.startDate)}</td>
                <td>${window.UIHelpers.formatDate(r.endDate)}</td>
                <td>${window.UIHelpers.formatCurrency(r.monthlyRate)}</td>
                <td>${window.UIHelpers.getStatusBadge(r.status)}</td>
              </tr>`;
            })
            .join("")
        : `<tr><td colspan="5" class="text-center text-muted">No rental history.</td></tr>`;

      const paymentsRows = payments.length
        ? payments
            .map(
              (p) => `<tr>
              <td>${window.UIHelpers.formatDate(p.paymentDate)}</td>
              <td>${window.UIHelpers.formatPeriod(p.rentalPeriod)}</td>
              <td><code>${window.UIHelpers.escapeHtml(p.reference || "—")}</code></td>
              <td class="text-end fw-semibold text-success">${window.UIHelpers.formatCurrency(p.amount)}</td>
            </tr>`
            )
            .join("")
        : `<tr><td colspan="4" class="text-center text-muted">No payments recorded.</td></tr>`;

      document.getElementById("tenantProfileBody").innerHTML = `
        <div class="mb-4">
          <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
            <div>
              <h6 class="h5 fw-bold mb-1">${window.UIHelpers.escapeHtml(tenant.firstName + " " + tenant.lastName)}</h6>
              <div class="text-muted small">${window.UIHelpers.escapeHtml(tenant.contactNumber)} &bull; ${window.UIHelpers.escapeHtml(tenant.address)}</div>
            </div>
            ${window.UIHelpers.getStatusBadge(tenant.status)}
          </div>
          <div class="small text-muted">Registered: ${window.UIHelpers.formatDate(tenant.registrationDate)}</div>
        </div>

        <div class="p-3 bg-light rounded mb-4">
          <h6 class="fw-bold mb-2">Current Assignment &amp; Balance</h6>
          ${assignmentHtml}
        </div>

        <h6 class="fw-bold">Rental History</h6>
        <div class="table-responsive mb-4">
          <table class="table table-sm table-bordered mb-0">
            <thead class="table-light">
              <tr><th>Bed Space</th><th>Start</th><th>End</th><th>Rate</th><th>Status</th></tr>
            </thead>
            <tbody>${rentalsRows}</tbody>
          </table>
        </div>

        <h6 class="fw-bold">Payment History</h6>
        <div class="table-responsive">
          <table class="table table-sm table-bordered mb-0">
            <thead class="table-light">
              <tr><th>Date</th><th>Period</th><th>Reference</th><th class="text-end">Amount</th></tr>
            </thead>
            <tbody>${paymentsRows}</tbody>
          </table>
        </div>
      `;

      profileModal.show();
    }

    document.getElementById("openRegisterTenantBtn").addEventListener("click", openRegisterModal);

    searchInput.addEventListener("input", () => {
      currentPage = 1;
      renderTable();
    });
    statusFilter.addEventListener("change", () => {
      currentPage = 1;
      renderTable();
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        return;
      }

      const id = document.getElementById("tenantIdField").value;
      const payload = {
        firstName: document.getElementById("firstNameField").value,
        lastName: document.getElementById("lastNameField").value,
        contactNumber: document.getElementById("contactField").value,
        address: document.getElementById("addressField").value,
        registrationDate: document.getElementById("regDateField").value,
        status: document.getElementById("tenantStatusField").value
      };

      try {
        if (id) {
          window.DataService.updateTenant(id, payload);
          window.UIHelpers.showToast("Tenant updated successfully.");
        } else {
          window.DataService.addTenant(payload);
          window.UIHelpers.showToast("Tenant registered successfully.");
        }
        formModal.hide();
        renderTable();
      } catch (err) {
        window.UIHelpers.showToast(err.message, "danger");
      }
    });

    renderTable();
  });
})();

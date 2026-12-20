/**
 * BoardEase Rental Assignment Controller
 */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const user = window.Auth.requireRole("admin");
    if (!user) return;

    window.UIHelpers.renderAdminLayout({
      activePage: "rentals",
      pageTitle: "Rental Assignments",
      user
    });

    const assignForm = document.getElementById("assignRentalForm");
    const tenantSelect = document.getElementById("rentalTenantSelect");
    const bedSelect = document.getElementById("rentalBedSelect");
    const startDateInput = document.getElementById("rentalStartDate");
    const rateInput = document.getElementById("rentalRateInput");
    const assignSubmitBtn = document.getElementById("assignRentalSubmitBtn");

    const activeBody = document.getElementById("activeRentalsBody");
    const pastBody = document.getElementById("pastRentalsBody");

    const moveOutModal = new bootstrap.Modal(document.getElementById("moveOutModal"));
    const moveOutForm = document.getElementById("moveOutForm");
    const moveOutRentalId = document.getElementById("moveOutRentalId");
    const moveOutSummary = document.getElementById("moveOutSummary");
    const moveOutDateInput = document.getElementById("moveOutDateInput");

    function populateFormOptions() {
      const activeTenants = window.DataService.getTenants().filter((t) => t.status === "Active");
      if (activeTenants.length === 0) {
        tenantSelect.innerHTML = `<option value="">No active tenants available</option>`;
      } else {
        tenantSelect.innerHTML =
          `<option value="">Select tenant...</option>` +
          activeTenants
            .map(
              (t) =>
                `<option value="${window.UIHelpers.escapeHtml(t.id)}">${window.UIHelpers.escapeHtml(t.firstName + " " + t.lastName)}</option>`
            )
            .join("");
      }

      const availableBeds = window.DataService.getBedSpaces().filter((b) => b.status === "Available");
      if (availableBeds.length === 0) {
        bedSelect.innerHTML = `<option value="">No available bed spaces</option>`;
        assignSubmitBtn.disabled = true;
      } else {
        assignSubmitBtn.disabled = false;
        bedSelect.innerHTML =
          `<option value="">Select available bed space...</option>` +
          availableBeds
            .map((b) => {
              const room = window.DataService.getRoomById(b.roomId);
              const label = `${b.bedLabel} (${room ? room.roomNumber : ""}) — ${window.UIHelpers.formatCurrency(b.monthlyRate)}/mo`;
              return `<option value="${window.UIHelpers.escapeHtml(b.id)}" data-rate="${b.monthlyRate}">${window.UIHelpers.escapeHtml(label)}</option>`;
            })
            .join("");
      }

      startDateInput.value = new Date().toISOString().slice(0, 10);
    }

    function renderTables() {
      const rentals = window.DataService.getRentals();
      const active = rentals.filter((r) => r.status === "Active");
      const ended = rentals.filter((r) => r.status === "Ended");

      if (active.length === 0) {
        activeBody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">No active rental assignments.</td></tr>`;
      } else {
        activeBody.innerHTML = active
          .map((r) => {
            const tenant = window.DataService.getTenantById(r.tenantId);
            const bed = window.DataService.getBedSpaceById(r.bedSpaceId);
            const room = bed ? window.DataService.getRoomById(bed.roomId) : null;
            return `
              <tr>
                <td class="fw-semibold">${window.UIHelpers.escapeHtml(tenant ? tenant.firstName + " " + tenant.lastName : "Unknown")}</td>
                <td>${window.UIHelpers.escapeHtml(room ? room.roomNumber : "")} / <strong>${window.UIHelpers.escapeHtml(bed ? bed.bedLabel : "—")}</strong></td>
                <td>${window.UIHelpers.formatDate(r.startDate)}</td>
                <td>${window.UIHelpers.formatCurrency(r.monthlyRate)}</td>
                <td>${window.UIHelpers.getStatusBadge(r.status)}</td>
                <td class="text-end">
                  <button type="button" class="btn btn-sm btn-outline-danger move-out-btn" data-id="${window.UIHelpers.escapeHtml(r.id)}">
                    <i class="bi bi-box-arrow-right me-1"></i>Record Move-out
                  </button>
                </td>
              </tr>`;
          })
          .join("");
      }

      if (ended.length === 0) {
        pastBody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">No past rental history.</td></tr>`;
      } else {
        pastBody.innerHTML = ended
          .map((r) => {
            const tenant = window.DataService.getTenantById(r.tenantId);
            const bed = window.DataService.getBedSpaceById(r.bedSpaceId);
            const room = bed ? window.DataService.getRoomById(bed.roomId) : null;
            return `
              <tr>
                <td>${window.UIHelpers.escapeHtml(tenant ? tenant.firstName + " " + tenant.lastName : "Unknown")}</td>
                <td>${window.UIHelpers.escapeHtml(room ? room.roomNumber : "")} / ${window.UIHelpers.escapeHtml(bed ? bed.bedLabel : "—")}</td>
                <td>${window.UIHelpers.formatDate(r.startDate)}</td>
                <td>${window.UIHelpers.formatDate(r.endDate)}</td>
                <td>${window.UIHelpers.formatCurrency(r.monthlyRate)}</td>
                <td>${window.UIHelpers.getStatusBadge(r.status)}</td>
              </tr>`;
          })
          .join("");
      }

      activeBody.querySelectorAll(".move-out-btn").forEach((btn) => {
        btn.addEventListener("click", () => openMoveOutModal(btn.getAttribute("data-id")));
      });
    }

    function openMoveOutModal(rentalId) {
      const rental = window.DataService.getRentals().find((r) => r.id === rentalId);
      if (!rental) return;
      const tenant = window.DataService.getTenantById(rental.tenantId);
      const bed = window.DataService.getBedSpaceById(rental.bedSpaceId);
      moveOutRentalId.value = rental.id;
      moveOutSummary.textContent = `Tenant: ${tenant ? tenant.firstName + " " + tenant.lastName : "—"} | Bed: ${bed ? bed.bedLabel : "—"} | Started: ${window.UIHelpers.formatDate(rental.startDate)}`;
      moveOutDateInput.min = rental.startDate;
      moveOutDateInput.value = new Date().toISOString().slice(0, 10);
      moveOutForm.classList.remove("was-validated");
      moveOutModal.show();
    }

    bedSelect.addEventListener("change", () => {
      const opt = bedSelect.options[bedSelect.selectedIndex];
      const rate = opt ? opt.getAttribute("data-rate") : "";
      if (rate !== null && rate !== "") {
        rateInput.value = rate;
      }
    });

    assignForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!assignForm.checkValidity()) {
        assignForm.classList.add("was-validated");
        return;
      }

      try {
        window.DataService.assignBedSpace({
          tenantId: tenantSelect.value,
          bedSpaceId: bedSelect.value,
          startDate: startDateInput.value,
          monthlyRate: Number(rateInput.value)
        });
        window.UIHelpers.showToast("Bed space assigned successfully.");
        assignForm.reset();
        assignForm.classList.remove("was-validated");
        populateFormOptions();
        renderTables();
      } catch (err) {
        window.UIHelpers.showToast(err.message, "danger");
      }
    });

    moveOutForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!moveOutForm.checkValidity()) {
        moveOutForm.classList.add("was-validated");
        return;
      }

      try {
        window.DataService.endRental(moveOutRentalId.value, moveOutDateInput.value);
        window.UIHelpers.showToast("Move-out recorded. Bed space updated.");
        moveOutModal.hide();
        populateFormOptions();
        renderTables();
      } catch (err) {
        window.UIHelpers.showToast(err.message, "danger");
      }
    });

    populateFormOptions();
    renderTables();
  });
})();

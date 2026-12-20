/**
 * BoardEase Bed-Space Management Controller
 */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const user = window.Auth.requireRole("admin");
    if (!user) return;

    window.UIHelpers.renderAdminLayout({
      activePage: "bedspaces",
      pageTitle: "Bed-Space Management",
      user
    });

    const roomFilter = document.getElementById("bedRoomFilter");
    const statusFilter = document.getElementById("bedStatusFilter");
    const visualLayout = document.getElementById("visualRoomLayout");
    const tbody = document.getElementById("bedsTableBody");

    const modal = new bootstrap.Modal(document.getElementById("bedFormModal"));
    const form = document.getElementById("bedForm");
    const bedIdField = document.getElementById("bedIdField");
    const bedRoomField = document.getElementById("bedRoomField");
    const bedLabelField = document.getElementById("bedLabelField");
    const bedRateField = document.getElementById("bedRateField");
    const bedStatusField = document.getElementById("bedStatusField");

    function populateRoomDropdowns() {
      const rooms = window.DataService.getRooms();
      const currentFilter = roomFilter.value;
      roomFilter.innerHTML =
        `<option value="All">All Rooms</option>` +
        rooms
          .map((r) => `<option value="${window.UIHelpers.escapeHtml(r.id)}">${window.UIHelpers.escapeHtml(r.roomNumber)}</option>`)
          .join("");
      if (currentFilter) roomFilter.value = currentFilter;

      bedRoomField.innerHTML = rooms
        .map(
          (r) =>
            `<option value="${window.UIHelpers.escapeHtml(r.id)}">${window.UIHelpers.escapeHtml(r.roomNumber)} — ${window.UIHelpers.escapeHtml(r.description)}</option>`
        )
        .join("");
    }

    function getFilteredBeds() {
      const rId = roomFilter.value;
      const st = statusFilter.value;
      return window.DataService.getBedSpaces().filter((b) => {
        const matchRoom = rId === "All" || b.roomId === rId;
        const matchStatus = st === "All" || b.status === st;
        return matchRoom && matchStatus;
      });
    }

    function renderVisualLayout() {
      const rooms = window.DataService.getRooms().filter(
        (r) => roomFilter.value === "All" || r.id === roomFilter.value
      );
      const beds = getFilteredBeds();
      const activeRentals = window.DataService.getActiveRentals();

      if (rooms.length === 0) {
        visualLayout.innerHTML = `<div class="text-muted text-center py-3">No rooms available.</div>`;
        return;
      }

      visualLayout.innerHTML = rooms
        .map((room) => {
          const roomBeds = beds.filter((b) => b.roomId === room.id);
          const tilesHtml = roomBeds.length
            ? roomBeds
                .map((bed) => {
                  const tileClass =
                    bed.status === "Available"
                      ? "bed-tile-available"
                      : bed.status === "Occupied"
                      ? "bed-tile-occupied"
                      : "bed-tile-unavailable";
                  const rental = activeRentals.find((r) => r.bedSpaceId === bed.id);
                  const tenant = rental ? window.DataService.getTenantById(rental.tenantId) : null;
                  const occupantLabel = tenant
                    ? `${tenant.firstName} ${tenant.lastName}`
                    : bed.status;
                  return `
                    <div class="col-6 col-sm-4 col-md-3 col-xl-2">
                      <button type="button" class="bed-tile ${tileClass} edit-bed-tile" data-id="${window.UIHelpers.escapeHtml(bed.id)}">
                        <div class="d-flex justify-content-between align-items-center mb-1">
                          <span class="fw-bold small">${window.UIHelpers.escapeHtml(bed.bedLabel)}</span>
                          ${window.UIHelpers.getStatusBadge(bed.status)}
                        </div>
                        <div class="small text-muted text-truncate">${window.UIHelpers.escapeHtml(occupantLabel)}</div>
                        <div class="small fw-semibold mt-1">${window.UIHelpers.formatCurrency(bed.monthlyRate)}/mo</div>
                      </button>
                    </div>`;
                })
                .join("")
            : `<div class="col-12 text-muted small">No bed spaces match the current filter in this room.</div>`;

          return `
            <div class="mb-4 last-mb-0">
              <div class="d-flex align-items-center gap-2 mb-2">
                <span class="fw-bold">${window.UIHelpers.escapeHtml(room.roomNumber)}</span>
                <span class="text-muted small">${window.UIHelpers.escapeHtml(room.description)}</span>
              </div>
              <div class="row g-2">${tilesHtml}</div>
            </div>`;
        })
        .join("");

      visualLayout.querySelectorAll(".edit-bed-tile").forEach((btn) => {
        btn.addEventListener("click", () => openEditModal(btn.getAttribute("data-id")));
      });
    }

    function renderTable() {
      const beds = getFilteredBeds();
      if (beds.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">No bed spaces found.</td></tr>`;
        return;
      }

      tbody.innerHTML = beds
        .map((bed) => {
          const room = window.DataService.getRoomById(bed.roomId);
          return `
            <tr>
              <td class="fw-semibold">${window.UIHelpers.escapeHtml(bed.bedLabel)}</td>
              <td>${window.UIHelpers.escapeHtml(room ? room.roomNumber : "—")}</td>
              <td>${window.UIHelpers.formatCurrency(bed.monthlyRate)}</td>
              <td>${window.UIHelpers.getStatusBadge(bed.status)}</td>
              <td class="text-end">
                <button type="button" class="btn btn-sm btn-outline-primary edit-bed-btn" data-id="${window.UIHelpers.escapeHtml(bed.id)}">
                  <i class="bi bi-pencil me-1"></i>Edit
                </button>
              </td>
            </tr>`;
        })
        .join("");

      tbody.querySelectorAll(".edit-bed-btn").forEach((btn) => {
        btn.addEventListener("click", () => openEditModal(btn.getAttribute("data-id")));
      });
    }

    function renderAll() {
      renderVisualLayout();
      renderTable();
    }

    function openAddModal() {
      document.getElementById("bedFormModalTitle").textContent = "Add Bed Space";
      bedIdField.value = "";
      form.reset();
      if (bedRoomField.options.length > 0) {
        bedRoomField.selectedIndex = 0;
        bedLabelField.value = window.DataService.generateNextBedLabel(bedRoomField.value);
      }
      bedStatusField.value = "Available";
      form.classList.remove("was-validated");
      modal.show();
    }

    function openEditModal(id) {
      const bed = window.DataService.getBedSpaceById(id);
      if (!bed) return;
      document.getElementById("bedFormModalTitle").textContent = "Edit Bed Space";
      bedIdField.value = bed.id;
      bedRoomField.value = bed.roomId;
      bedLabelField.value = bed.bedLabel;
      bedRateField.value = bed.monthlyRate;
      bedStatusField.value = bed.status;
      form.classList.remove("was-validated");
      modal.show();
    }

    bedRoomField.addEventListener("change", () => {
      if (!bedIdField.value) {
        bedLabelField.value = window.DataService.generateNextBedLabel(bedRoomField.value);
      }
    });

    document.getElementById("openAddBedBtn").addEventListener("click", openAddModal);
    roomFilter.addEventListener("change", renderAll);
    statusFilter.addEventListener("change", renderAll);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        return;
      }

      const id = bedIdField.value;
      const payload = {
        roomId: bedRoomField.value,
        bedLabel: bedLabelField.value,
        monthlyRate: Number(bedRateField.value),
        status: bedStatusField.value
      };

      try {
        if (id) {
          window.DataService.updateBedSpace(id, payload);
          window.UIHelpers.showToast("Bed space updated successfully.");
        } else {
          window.DataService.addBedSpace(payload);
          window.UIHelpers.showToast("Bed space added successfully.");
        }
        modal.hide();
        renderAll();
      } catch (err) {
        window.UIHelpers.showToast(err.message, "danger");
      }
    });

    populateRoomDropdowns();
    renderAll();
  });
})();

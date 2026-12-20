/**
 * BoardEase Room Management Controller
 */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const user = window.Auth.requireRole("admin");
    if (!user) return;

    window.UIHelpers.renderAdminLayout({
      activePage: "rooms",
      pageTitle: "Room Management",
      user
    });

    const grid = document.getElementById("roomsGrid");
    const modalEl = document.getElementById("roomFormModal");
    const modal = new bootstrap.Modal(modalEl);
    const form = document.getElementById("roomForm");

    function renderRooms() {
      const rooms = window.DataService.getRooms();
      const beds = window.DataService.getBedSpaces();

      if (rooms.length === 0) {
        grid.innerHTML = `<div class="col-12"><div class="card p-4 text-center text-muted">No rooms found. Click "Add Room" to create one.</div></div>`;
        return;
      }

      grid.innerHTML = rooms
        .map((room) => {
          const roomBeds = beds.filter((b) => b.roomId === room.id);
          const occupied = roomBeds.filter((b) => b.status === "Occupied").length;
          const totalInRoom = roomBeds.length || room.capacity;
          const pct = totalInRoom > 0 ? Math.round((occupied / totalInRoom) * 100) : 0;

          return `
            <div class="col-md-6 col-xl-4">
              <div class="card h-100">
                <div class="card-body d-flex flex-column">
                  <div class="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <h2 class="h5 fw-bold mb-0">${window.UIHelpers.escapeHtml(room.roomNumber)}</h2>
                      <small class="text-muted">Capacity: ${room.capacity} bed(s)</small>
                    </div>
                    ${window.UIHelpers.getStatusBadge(room.status)}
                  </div>
                  <p class="small text-secondary mb-3">${window.UIHelpers.escapeHtml(room.description)}</p>

                  <div class="mt-auto">
                    <div class="d-flex justify-content-between small mb-1">
                      <span class="fw-semibold">Occupancy</span>
                      <span>${occupied}/${roomBeds.length} beds occupied</span>
                    </div>
                    <div class="progress mb-3" style="height: 8px;">
                      <div class="progress-bar ${occupied === roomBeds.length && roomBeds.length > 0 ? "bg-danger" : "bg-success"}" style="width: ${pct}%"></div>
                    </div>

                    <div class="d-flex gap-2">
                      <button type="button" class="btn btn-sm btn-outline-primary flex-fill edit-room-btn" data-id="${window.UIHelpers.escapeHtml(room.id)}">
                        <i class="bi bi-pencil me-1"></i>Edit
                      </button>
                      <button type="button" class="btn btn-sm btn-outline-secondary flex-fill toggle-room-btn" data-id="${window.UIHelpers.escapeHtml(room.id)}">
                        <i class="bi bi-arrow-repeat me-1"></i>${room.status === "Available" ? "Set Unavailable" : "Set Available"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          `;
        })
        .join("");

      grid.querySelectorAll(".edit-room-btn").forEach((btn) => {
        btn.addEventListener("click", () => openEditModal(btn.getAttribute("data-id")));
      });

      grid.querySelectorAll(".toggle-room-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-id");
          const room = window.DataService.getRoomById(id);
          if (!room) return;
          const nextStatus = room.status === "Available" ? "Unavailable" : "Available";
          const confirmed = await window.UIHelpers.showConfirmModal({
            title: "Change Room Status",
            message: `Mark room ${room.roomNumber} as ${nextStatus}?`,
            confirmText: "Update Status",
            confirmClass: "btn-primary"
          });
          if (!confirmed) return;
          window.DataService.updateRoom(id, { status: nextStatus });
          window.UIHelpers.showToast(`Room ${room.roomNumber} marked as ${nextStatus}.`);
          renderRooms();
        });
      });
    }

    function openAddModal() {
      document.getElementById("roomFormModalTitle").textContent = "Add Room";
      document.getElementById("roomIdField").value = "";
      form.reset();
      document.getElementById("roomStatusField").value = "Available";
      form.classList.remove("was-validated");
      modal.show();
    }

    function openEditModal(id) {
      const room = window.DataService.getRoomById(id);
      if (!room) return;
      document.getElementById("roomFormModalTitle").textContent = "Edit Room";
      document.getElementById("roomIdField").value = room.id;
      document.getElementById("roomNumberField").value = room.roomNumber;
      document.getElementById("roomDescField").value = room.description;
      document.getElementById("roomCapacityField").value = room.capacity;
      document.getElementById("roomStatusField").value = room.status;
      form.classList.remove("was-validated");
      modal.show();
    }

    document.getElementById("openAddRoomBtn").addEventListener("click", openAddModal);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        return;
      }

      const id = document.getElementById("roomIdField").value;
      const payload = {
        roomNumber: document.getElementById("roomNumberField").value,
        description: document.getElementById("roomDescField").value,
        capacity: Number(document.getElementById("roomCapacityField").value),
        status: document.getElementById("roomStatusField").value
      };

      try {
        if (id) {
          window.DataService.updateRoom(id, payload);
          window.UIHelpers.showToast("Room updated successfully.");
        } else {
          window.DataService.addRoom(payload);
          window.UIHelpers.showToast("Room added successfully.");
        }
        modal.hide();
        renderRooms();
      } catch (err) {
        window.UIHelpers.showToast(err.message, "danger");
      }
    });

    renderRooms();
  });
})();

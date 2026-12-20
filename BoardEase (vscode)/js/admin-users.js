/**
 * BoardEase User Account Management Controller
 */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const currentUser = window.Auth.requireRole("admin");
    if (!currentUser) return;

    window.UIHelpers.renderAdminLayout({
      activePage: "users",
      pageTitle: "User Account Management",
      user: currentUser
    });

    const tbody = document.getElementById("usersTableBody");
    const modal = new bootstrap.Modal(document.getElementById("userFormModal"));
    const form = document.getElementById("userForm");

    const userIdField = document.getElementById("userIdField");
    const fullNameField = document.getElementById("userFullNameField");
    const usernameField = document.getElementById("userUsernameField");
    const emailField = document.getElementById("userEmailField");
    const roleField = document.getElementById("userRoleField");
    const statusField = document.getElementById("userStatusField");
    const linkedTenantGroup = document.getElementById("linkedTenantGroup");
    const tenantSelect = document.getElementById("userTenantSelect");
    const passwordField = document.getElementById("userPasswordField");
    const passwordHelpText = document.getElementById("passwordHelpText");

    function populateTenantOptions() {
      const tenants = window.DataService.getTenants();
      tenantSelect.innerHTML =
        `<option value="">Select tenant...</option>` +
        tenants
          .map(
            (t) =>
              `<option value="${window.UIHelpers.escapeHtml(t.id)}">${window.UIHelpers.escapeHtml(t.firstName + " " + t.lastName)}</option>`
          )
          .join("");
    }

    function syncRoleFields() {
      const isTenant = roleField.value === "tenant";
      linkedTenantGroup.classList.toggle("d-none", !isTenant);
      tenantSelect.required = isTenant;
    }

    function renderUsers() {
      const users = window.DataService.getUsers();
      if (users.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-4">No user accounts found.</td></tr>`;
        return;
      }

      tbody.innerHTML = users
        .map((u) => {
          const linkedTenant = u.tenantId ? window.DataService.getTenantById(u.tenantId) : null;
          const isSelf = u.id === currentUser.id;
          return `
            <tr>
              <td class="fw-semibold">${window.UIHelpers.escapeHtml(u.fullName || u.username)}</td>
              <td><code>${window.UIHelpers.escapeHtml(u.username)}</code></td>
              <td>${window.UIHelpers.escapeHtml(u.email)}</td>
              <td><span class="badge ${u.role === "admin" ? "bg-primary" : "bg-info text-dark"}">${window.UIHelpers.escapeHtml(u.role)}</span></td>
              <td>${linkedTenant ? window.UIHelpers.escapeHtml(linkedTenant.firstName + " " + linkedTenant.lastName) : "—"}</td>
              <td>${window.UIHelpers.getStatusBadge(u.status)}</td>
              <td class="text-end text-nowrap">
                <button type="button" class="btn btn-sm btn-outline-primary me-1 edit-user-btn" data-id="${window.UIHelpers.escapeHtml(u.id)}">
                  <i class="bi bi-pencil"></i> Edit
                </button>
                <button type="button" class="btn btn-sm ${u.status === "Active" ? "btn-outline-danger" : "btn-outline-success"} toggle-user-btn" data-id="${window.UIHelpers.escapeHtml(u.id)}" ${isSelf ? "disabled title='Cannot deactivate your own account'" : ""}>
                  ${u.status === "Active" ? "Deactivate" : "Activate"}
                </button>
              </td>
            </tr>`;
        })
        .join("");

      tbody.querySelectorAll(".edit-user-btn").forEach((btn) => {
        btn.addEventListener("click", () => openEditModal(btn.getAttribute("data-id")));
      });

      tbody.querySelectorAll(".toggle-user-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-id");
          const target = window.DataService.getUsers().find((u) => u.id === id);
          if (!target) return;
          const nextAction = target.status === "Active" ? "Deactivate" : "Activate";
          const confirmed = await window.UIHelpers.showConfirmModal({
            title: `${nextAction} Account`,
            message: `${nextAction} user account "${target.username}"?`,
            confirmText: nextAction,
            confirmClass: target.status === "Active" ? "btn-danger" : "btn-success"
          });
          if (!confirmed) return;
          window.DataService.toggleUserStatus(id);
          window.UIHelpers.showToast(`Account ${target.username} updated.`);
          renderUsers();
        });
      });
    }

    function openAddModal() {
      document.getElementById("userFormModalTitle").textContent = "Create User Account";
      userIdField.value = "";
      form.reset();
      populateTenantOptions();
      roleField.value = "tenant";
      statusField.value = "Active";
      passwordField.required = true;
      passwordHelpText.textContent = "Minimum 6 characters.";
      syncRoleFields();
      form.classList.remove("was-validated");
      modal.show();
    }

    function openEditModal(id) {
      const target = window.DataService.getUsers().find((u) => u.id === id);
      if (!target) return;
      document.getElementById("userFormModalTitle").textContent = "Edit User Account";
      userIdField.value = target.id;
      populateTenantOptions();
      fullNameField.value = target.fullName || "";
      usernameField.value = target.username;
      emailField.value = target.email;
      roleField.value = target.role;
      statusField.value = target.status;
      tenantSelect.value = target.tenantId || "";
      passwordField.value = "";
      passwordField.required = false;
      passwordHelpText.textContent = "Leave blank to keep existing password.";
      syncRoleFields();
      form.classList.remove("was-validated");
      modal.show();
    }

    roleField.addEventListener("change", syncRoleFields);
    document.getElementById("openAddUserBtn").addEventListener("click", openAddModal);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        return;
      }

      const id = userIdField.value;
      const payload = {
        fullName: fullNameField.value,
        username: usernameField.value,
        email: emailField.value,
        role: roleField.value,
        status: statusField.value,
        tenantId: roleField.value === "tenant" ? tenantSelect.value : null,
        password: passwordField.value || undefined
      };

      try {
        if (id) {
          window.DataService.updateUser(id, payload);
          window.UIHelpers.showToast("User account updated.");
        } else {
          window.DataService.addUser(payload);
          window.UIHelpers.showToast("User account created.");
        }
        modal.hide();
        renderUsers();
      } catch (err) {
        window.UIHelpers.showToast(err.message, "danger");
      }
    });

    renderUsers();
  });
})();

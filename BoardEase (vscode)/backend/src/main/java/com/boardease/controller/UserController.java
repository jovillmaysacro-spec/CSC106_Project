package com.boardease.controller;

import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.boardease.model.Tenant;
import com.boardease.model.User;
import com.boardease.repository.TenantRepository;
import com.boardease.repository.UserRepository;
import com.boardease.service.AuthService;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

    private final UserRepository userRepository;
    private final TenantRepository tenantRepository;
    private final AuthService authService;

    public UserController(UserRepository userRepository,
                          TenantRepository tenantRepository,
                          AuthService authService) {
        this.userRepository = userRepository;
        this.tenantRepository = tenantRepository;
        this.authService = authService;
    }

    @GetMapping
    public List<User> getAll() {
        return userRepository.findAll();
    }

    @PostMapping
    public User create(@RequestBody Map<String, Object> body) {
        String username = String.valueOf(body.getOrDefault("username", "")).trim();
        String email = String.valueOf(body.getOrDefault("email", "")).trim();
        String password = String.valueOf(body.getOrDefault("password", ""));
        String role = String.valueOf(body.getOrDefault("role", "TENANT")).toUpperCase();

        if (userRepository.existsByUsernameIgnoreCase(username) || userRepository.existsByEmailIgnoreCase(email)) {
            throw new IllegalStateException("Username or email already exists.");
        }

        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setPasswordHash(authService.hashPassword(password));
        user.setRole(role);
        user.setAccountStatus("ACTIVE");
        User saved = userRepository.save(user);

        if ("TENANT".equals(role) && body.get("tenantId") != null) {
            Integer tenantId = Integer.valueOf(String.valueOf(body.get("tenantId")));
            Tenant tenant = tenantRepository.findById(tenantId)
                    .orElseThrow(() -> new IllegalArgumentException("Tenant not found."));
            tenant.setUser(saved);
            tenantRepository.save(tenant);
        }

        return saved;
    }

    @PatchMapping("/{id}/toggle-status")
    public User toggleStatus(@PathVariable Integer id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        user.setAccountStatus("ACTIVE".equalsIgnoreCase(user.getAccountStatus()) ? "INACTIVE" : "ACTIVE");
        return userRepository.save(user);
    }

    @PutMapping("/{id}")
    public User update(@PathVariable Integer id, @RequestBody Map<String, Object> body) {
        User existing = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));

        if (body.get("username") != null) {
            String username = String.valueOf(body.get("username")).trim();
            if (!username.equalsIgnoreCase(existing.getUsername()) && userRepository.existsByUsernameIgnoreCase(username)) {
                throw new IllegalStateException("Another account already uses that username.");
            }
            existing.setUsername(username);
        }

        if (body.get("email") != null) {
            String email = String.valueOf(body.get("email")).trim();
            if (!email.equalsIgnoreCase(existing.getEmail()) && userRepository.existsByEmailIgnoreCase(email)) {
                throw new IllegalStateException("Another account already uses that email.");
            }
            existing.setEmail(email);
        }

        if (body.get("password") != null && !String.valueOf(body.get("password")).isBlank()) {
            existing.setPasswordHash(authService.hashPassword(String.valueOf(body.get("password"))));
        }

        if (body.get("role") != null) {
            existing.setRole(String.valueOf(body.get("role")).toUpperCase());
        }

        if (body.get("accountStatus") != null) {
            existing.setAccountStatus(String.valueOf(body.get("accountStatus")).toUpperCase());
        }

        User saved = userRepository.save(existing);

        if ("TENANT".equalsIgnoreCase(saved.getRole()) && body.get("tenantId") != null) {
            Integer tenantId = Integer.valueOf(String.valueOf(body.get("tenantId")));
            Tenant tenant = tenantRepository.findById(tenantId)
                    .orElseThrow(() -> new IllegalArgumentException("Tenant not found."));
            tenant.setUser(saved);
            tenantRepository.save(tenant);
        }

        return saved;
    }
<<<<<<< HEAD
}
=======
<<<<<<< HEAD
}
>>>>>>> e42fb32 (ADDED:)
=======
<<<<<<< HEAD
}
=======
}
>>>>>>> e42fb32 (ADDED:)
>>>>>>> a5a2cf4 (ADDED:)
>>>>>>> fa0cb06 (ADDED:)

package com.boardease.controller;

import com.boardease.model.Tenant;
import com.boardease.model.User;
import com.boardease.repository.TenantRepository;
import com.boardease.repository.UserRepository;
import com.boardease.service.AuthService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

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
}

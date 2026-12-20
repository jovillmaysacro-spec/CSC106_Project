package com.boardease.config;

import com.boardease.repository.UserRepository;
import com.boardease.service.AuthService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/**
 * Automatically replaces placeholder passwords (e.g., HASH_PLACEHOLDER from sample SQL)
 * with real BCrypt hashes on startup so demo accounts can log in immediately.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final AuthService authService;

    public DataInitializer(UserRepository userRepository, AuthService authService) {
        this.userRepository = userRepository;
        this.authService = authService;
    }

    @Override
    public void run(String... args) {
        userRepository.findAll().forEach(user -> {
            if ("HASH_PLACEHOLDER".equals(user.getPasswordHash())) {
                String defaultPassword = "LANDLORD".equalsIgnoreCase(user.getRole())
                        ? "admin123"
                        : "tenant123";
                user.setPasswordHash(authService.hashPassword(defaultPassword));
                userRepository.save(user);
            }
        });
    }
}

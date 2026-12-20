package com.boardease.service;

import com.boardease.dto.LoginRequest;
import com.boardease.dto.LoginResponse;
import com.boardease.model.Tenant;
import com.boardease.model.User;
import com.boardease.repository.TenantRepository;
import com.boardease.repository.UserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final TenantRepository tenantRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AuthService(UserRepository userRepository, TenantRepository tenantRepository) {
        this.userRepository = userRepository;
        this.tenantRepository = tenantRepository;
    }

    public LoginResponse login(LoginRequest request) {
        String key = request.getIdentifier().trim();
        User user = userRepository.findByUsernameIgnoreCase(key)
                .or(() -> userRepository.findByEmailIgnoreCase(key))
                .orElseThrow(() -> new IllegalArgumentException("Invalid username/email or password."));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid username/email or password.");
        }

        if (!"ACTIVE".equalsIgnoreCase(user.getAccountStatus())) {
            throw new IllegalStateException("This account is " + user.getAccountStatus().toLowerCase() + ". Contact the landlord.");
        }

        Integer tenantId = tenantRepository.findByUserUserId(user.getUserId())
                .map(Tenant::getTenantId)
                .orElse(null);

        return new LoginResponse(
                user.getUserId(),
                user.getUsername(),
                user.getEmail(),
                user.getRole(),
                tenantId
        );
    }

    public String hashPassword(String rawPassword) {
        return passwordEncoder.encode(rawPassword);
    }
}

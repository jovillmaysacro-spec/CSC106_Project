package com.boardease.dto;

public class LoginResponse {
    private Integer userId;
    private String username;
    private String email;
    private String role;
    private Integer tenantId;

    public LoginResponse(Integer userId, String username, String email, String role, Integer tenantId) {
        this.userId = userId;
        this.username = username;
        this.email = email;
        this.role = role;
        this.tenantId = tenantId;
    }

    public Integer getUserId() { return userId; }
    public String getUsername() { return username; }
    public String getEmail() { return email; }
    public String getRole() { return role; }
    public Integer getTenantId() { return tenantId; }
}

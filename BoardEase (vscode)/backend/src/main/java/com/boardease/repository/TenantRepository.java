package com.boardease.repository;

import com.boardease.model.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TenantRepository extends JpaRepository<Tenant, Integer> {
    Optional<Tenant> findByUserUserId(Integer userId);
    long countByTenantStatus(String tenantStatus);
}

package com.boardease.controller;

import com.boardease.model.Tenant;
import com.boardease.repository.TenantRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tenants")
@CrossOrigin(origins = "*")
public class TenantController {

    private final TenantRepository tenantRepository;

    public TenantController(TenantRepository tenantRepository) {
        this.tenantRepository = tenantRepository;
    }

    @GetMapping
    public List<Tenant> getAll() {
        return tenantRepository.findAll();
    }

    @GetMapping("/{id}")
    public Tenant getById(@PathVariable Integer id) {
        return tenantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Tenant not found."));
    }

    @PostMapping
    public Tenant create(@RequestBody Tenant tenant) {
        return tenantRepository.save(tenant);
    }

    @PutMapping("/{id}")
    public Tenant update(@PathVariable Integer id, @RequestBody Tenant updated) {
        Tenant existing = tenantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Tenant not found."));
        existing.setFirstName(updated.getFirstName());
        existing.setLastName(updated.getLastName());
        existing.setContactNumber(updated.getContactNumber());
        existing.setAddress(updated.getAddress());
        if (updated.getRegistrationDate() != null) {
            existing.setRegistrationDate(updated.getRegistrationDate());
        }
        if (updated.getTenantStatus() != null) {
            existing.setTenantStatus(updated.getTenantStatus());
        }
        return tenantRepository.save(existing);
    }
}

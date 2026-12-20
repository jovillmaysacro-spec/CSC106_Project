package com.boardease.repository;

import com.boardease.model.Rental;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RentalRepository extends JpaRepository<Rental, Integer> {
    List<Rental> findByTenantTenantId(Integer tenantId);
    List<Rental> findByRentalStatus(String rentalStatus);
    boolean existsByBedspaceBedspaceIdAndRentalStatus(Integer bedspaceId, String rentalStatus);
}

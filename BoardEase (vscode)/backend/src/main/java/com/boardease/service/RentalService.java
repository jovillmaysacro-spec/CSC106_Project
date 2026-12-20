package com.boardease.service;

import com.boardease.dto.AssignRentalRequest;
import com.boardease.dto.MoveOutRequest;
import com.boardease.model.BedSpace;
import com.boardease.model.Rental;
import com.boardease.model.Tenant;
import com.boardease.repository.BedSpaceRepository;
import com.boardease.repository.RentalRepository;
import com.boardease.repository.TenantRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class RentalService {

    private final RentalRepository rentalRepository;
    private final TenantRepository tenantRepository;
    private final BedSpaceRepository bedSpaceRepository;

    public RentalService(RentalRepository rentalRepository,
                         TenantRepository tenantRepository,
                         BedSpaceRepository bedSpaceRepository) {
        this.rentalRepository = rentalRepository;
        this.tenantRepository = tenantRepository;
        this.bedSpaceRepository = bedSpaceRepository;
    }

    public List<Rental> getAllRentals() {
        return rentalRepository.findAll();
    }

    public List<Rental> getRentalsByTenant(Integer tenantId) {
        return rentalRepository.findByTenantTenantId(tenantId);
    }

    @Transactional
    public Rental assignBedSpace(AssignRentalRequest req) {
        Tenant tenant = tenantRepository.findById(req.getTenantId())
                .orElseThrow(() -> new IllegalArgumentException("Tenant not found."));

        if (!"ACTIVE".equalsIgnoreCase(tenant.getTenantStatus())) {
            throw new IllegalStateException("Only ACTIVE tenants can be assigned a bed space.");
        }

        BedSpace bed = bedSpaceRepository.findById(req.getBedspaceId())
                .orElseThrow(() -> new IllegalArgumentException("Bed space not found."));

        if (!"AVAILABLE".equalsIgnoreCase(bed.getAvailabilityStatus())) {
            throw new IllegalStateException("Only AVAILABLE bed spaces can be assigned.");
        }

        if (rentalRepository.existsByBedspaceBedspaceIdAndRentalStatus(bed.getBedspaceId(), "ACTIVE")) {
            throw new IllegalStateException("This bed space already has an active rental.");
        }

        Rental rental = new Rental();
        rental.setTenant(tenant);
        rental.setBedspace(bed);
        rental.setRentalStartDate(req.getRentalStartDate());
        rental.setRentalRate(req.getRentalRate());
        rental.setRentalStatus("ACTIVE");

        bed.setAvailabilityStatus("OCCUPIED");
        bedSpaceRepository.save(bed);

        return rentalRepository.save(rental);
    }

    @Transactional
    public Rental recordMoveOut(Integer rentalId, MoveOutRequest req) {
        Rental rental = rentalRepository.findById(rentalId)
                .orElseThrow(() -> new IllegalArgumentException("Rental assignment not found."));

        if (!"ACTIVE".equalsIgnoreCase(rental.getRentalStatus())) {
            throw new IllegalStateException("Only ACTIVE rentals can be ended.");
        }

        if (req.getRentalEndDate().isBefore(rental.getRentalStartDate())) {
            throw new IllegalArgumentException("Move-out date cannot be earlier than the rental start date.");
        }

        rental.setRentalEndDate(req.getRentalEndDate());
        rental.setRentalStatus("TERMINATED");

        BedSpace bed = rental.getBedspace();
        if (!"RESERVED".equalsIgnoreCase(bed.getAvailabilityStatus())) {
            bed.setAvailabilityStatus("AVAILABLE");
            bedSpaceRepository.save(bed);
        }

        return rentalRepository.save(rental);
    }
}

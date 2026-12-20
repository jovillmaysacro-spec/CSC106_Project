package com.boardease.service;

import com.boardease.model.Rental;
import com.boardease.repository.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Map;

@Service
public class DashboardService {

    private final RoomRepository roomRepository;
    private final BedSpaceRepository bedSpaceRepository;
    private final TenantRepository tenantRepository;
    private final RentalRepository rentalRepository;
    private final PaymentRepository paymentRepository;
    private final PaymentService paymentService;

    public DashboardService(RoomRepository roomRepository,
                            BedSpaceRepository bedSpaceRepository,
                            TenantRepository tenantRepository,
                            RentalRepository rentalRepository,
                            PaymentRepository paymentRepository,
                            PaymentService paymentService) {
        this.roomRepository = roomRepository;
        this.bedSpaceRepository = bedSpaceRepository;
        this.tenantRepository = tenantRepository;
        this.rentalRepository = rentalRepository;
        this.paymentRepository = paymentRepository;
        this.paymentService = paymentService;
    }

    public Map<String, Object> getSummary() {
        long totalRooms = roomRepository.count();
        long totalBeds = bedSpaceRepository.count();
        long occupiedBeds = bedSpaceRepository.countByAvailabilityStatus("OCCUPIED");
        long availableBeds = bedSpaceRepository.countByAvailabilityStatus("AVAILABLE");
        long reservedBeds = bedSpaceRepository.countByAvailabilityStatus("RESERVED");
        long activeTenants = tenantRepository.countByTenantStatus("ACTIVE");
        BigDecimal totalCollected = paymentRepository.sumTotalCollected();

        BigDecimal totalOutstanding = BigDecimal.ZERO;
        for (Rental rental : rentalRepository.findAll()) {
            Map<String, Object> bal = paymentService.getRentalBalance(rental.getRentalId());
            totalOutstanding = totalOutstanding.add((BigDecimal) bal.get("balance"));
        }

        return Map.of(
                "totalRooms", totalRooms,
                "totalBeds", totalBeds,
                "occupiedBeds", occupiedBeds,
                "availableBeds", availableBeds,
                "reservedBeds", reservedBeds,
                "activeTenants", activeTenants,
                "totalCollected", totalCollected,
                "totalOutstanding", totalOutstanding
        );
    }
}

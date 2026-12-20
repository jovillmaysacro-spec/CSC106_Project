package com.boardease.controller;

import com.boardease.dto.AssignRentalRequest;
import com.boardease.dto.MoveOutRequest;
import com.boardease.model.Rental;
import com.boardease.service.RentalService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rentals")
@CrossOrigin(origins = "*")
public class RentalController {

    private final RentalService rentalService;

    public RentalController(RentalService rentalService) {
        this.rentalService = rentalService;
    }

    @GetMapping
    public List<Rental> getAll(@RequestParam(required = false) Integer tenantId) {
        if (tenantId != null) {
            return rentalService.getRentalsByTenant(tenantId);
        }
        return rentalService.getAllRentals();
    }

    @PostMapping("/assign")
    public Rental assign(@Valid @RequestBody AssignRentalRequest request) {
        return rentalService.assignBedSpace(request);
    }

    @PutMapping("/{id}/move-out")
    public Rental moveOut(@PathVariable Integer id, @Valid @RequestBody MoveOutRequest request) {
        return rentalService.recordMoveOut(id, request);
    }
}

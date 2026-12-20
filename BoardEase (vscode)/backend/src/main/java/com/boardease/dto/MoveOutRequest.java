package com.boardease.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class MoveOutRequest {
    @NotNull(message = "Move-out date is required")
    private LocalDate rentalEndDate;

    public LocalDate getRentalEndDate() { return rentalEndDate; }
    public void setRentalEndDate(LocalDate rentalEndDate) { this.rentalEndDate = rentalEndDate; }
}

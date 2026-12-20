package com.boardease.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;

public class AssignRentalRequest {
    @NotNull(message = "Tenant ID is required")
    private Integer tenantId;

    @NotNull(message = "BedSpace ID is required")
    private Integer bedspaceId;

    @NotNull(message = "Start date is required")
    private LocalDate rentalStartDate;

    @NotNull(message = "Monthly rate is required")
    @DecimalMin(value = "0.00", message = "Rate must be non-negative")
    private BigDecimal rentalRate;

    public Integer getTenantId() { return tenantId; }
    public void setTenantId(Integer tenantId) { this.tenantId = tenantId; }

    public Integer getBedspaceId() { return bedspaceId; }
    public void setBedspaceId(Integer bedspaceId) { this.bedspaceId = bedspaceId; }

    public LocalDate getRentalStartDate() { return rentalStartDate; }
    public void setRentalStartDate(LocalDate rentalStartDate) { this.rentalStartDate = rentalStartDate; }

    public BigDecimal getRentalRate() { return rentalRate; }
    public void setRentalRate(BigDecimal rentalRate) { this.rentalRate = rentalRate; }
}

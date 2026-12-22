package com.boardease.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class RecordPaymentRequest {
    @NotNull(message = "Rental ID is required")
    private Integer rentalId;

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01", message = "Payment amount must be greater than 0")
    private BigDecimal amountPaid;

    @NotNull(message = "Payment date is required")
    private LocalDate paymentDate;

    @NotBlank(message = "Rental period is required")
    private String rentalPeriod;

    private String paymentRemarks;
    private String paymentMethod;
    private String reference;

    public Integer getRentalId() { return rentalId; }
    public void setRentalId(Integer rentalId) { this.rentalId = rentalId; }

    public BigDecimal getAmountPaid() { return amountPaid; }
    public void setAmountPaid(BigDecimal amountPaid) { this.amountPaid = amountPaid; }

    public LocalDate getPaymentDate() { return paymentDate; }
    public void setPaymentDate(LocalDate paymentDate) { this.paymentDate = paymentDate; }

    public String getRentalPeriod() { return rentalPeriod; }
    public void setRentalPeriod(String rentalPeriod) { this.rentalPeriod = rentalPeriod; }

    public String getPaymentRemarks() { return paymentRemarks; }
    public void setPaymentRemarks(String paymentRemarks) { this.paymentRemarks = paymentRemarks; }

<<<<<<< HEAD
<<<<<<< HEAD
    public String getPaymentMethod() { return paymentMethod; }
=======
     public String getPaymentMethod() { return paymentMethod; }
>>>>>>> e42fb32 (ADDED:)
=======
     public String getPaymentMethod() { return paymentMethod; }
=======
<<<<<<< HEAD
    public String getPaymentMethod() { return paymentMethod; }
=======
     public String getPaymentMethod() { return paymentMethod; }
>>>>>>> e42fb32 (ADDED:)
>>>>>>> a5a2cf4 (ADDED:)
>>>>>>> fa0cb06 (ADDED:)
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }

    public String getReference() { return reference; }
    public void setReference(String reference) { this.reference = reference; }
<<<<<<< HEAD
<<<<<<< HEAD
=======


>>>>>>> e42fb32 (ADDED:)
=======


=======
<<<<<<< HEAD
=======


>>>>>>> e42fb32 (ADDED:)
>>>>>>> a5a2cf4 (ADDED:)
>>>>>>> fa0cb06 (ADDED:)
}

   
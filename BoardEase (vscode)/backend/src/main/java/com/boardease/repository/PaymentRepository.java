package com.boardease.repository;

import com.boardease.model.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;

public interface PaymentRepository extends JpaRepository<Payment, Integer> {
    List<Payment> findByRentalRentalId(Integer rentalId);
    List<Payment> findByRentalTenantTenantId(Integer tenantId);

    @Query("SELECT COALESCE(SUM(p.amountPaid), 0) FROM Payment p")
    BigDecimal sumTotalCollected();
}

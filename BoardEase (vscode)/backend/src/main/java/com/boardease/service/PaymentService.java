package com.boardease.service;

<<<<<<< HEAD
<<<<<<< HEAD
import com.boardease.dto.RecordPaymentRequest;
import com.boardease.model.Notice;
import com.boardease.model.Payment;
import com.boardease.model.Rental;
import com.boardease.repository.NoticeRepository;
import com.boardease.repository.PaymentRepository;
import com.boardease.repository.RentalRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

=======
>>>>>>> e42fb32 (ADDED:)
=======
>>>>>>> fa0cb06 (ADDED:)
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

=======
<<<<<<< HEAD
>>>>>>> a5a2cf4 (ADDED:)
import com.boardease.dto.RecordPaymentRequest;
import com.boardease.model.Notice;
import com.boardease.model.Payment;
import com.boardease.model.Rental;
import com.boardease.repository.NoticeRepository;
import com.boardease.repository.PaymentRepository;
import com.boardease.repository.RentalRepository;
<<<<<<< HEAD
=======
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

=======
>>>>>>> e42fb32 (ADDED:)
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
>>>>>>> a5a2cf4 (ADDED:)

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.boardease.dto.RecordPaymentRequest;
import com.boardease.model.Notice;
import com.boardease.model.Payment;
import com.boardease.model.Rental;
import com.boardease.repository.NoticeRepository;
import com.boardease.repository.PaymentRepository;
import com.boardease.repository.RentalRepository;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final RentalRepository rentalRepository;
    private final NoticeRepository noticeRepository;

    public PaymentService(PaymentRepository paymentRepository,
                          RentalRepository rentalRepository,
                          NoticeRepository noticeRepository) {
        this.paymentRepository = paymentRepository;
        this.rentalRepository = rentalRepository;
        this.noticeRepository = noticeRepository;
    }

    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    public List<Payment> getPaymentsByTenant(Integer tenantId) {
        return paymentRepository.findByRentalTenantTenantId(tenantId);
    }

    @Transactional
    public Payment recordPayment(RecordPaymentRequest req) {
        Rental rental = rentalRepository.findById(req.getRentalId())
                .orElseThrow(() -> new IllegalArgumentException("Rental assignment not found."));

        if (req.getAmountPaid().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Payment amount must be greater than 0.");
        }

        Payment payment = new Payment();
        payment.setRental(rental);
        payment.setAmountPaid(req.getAmountPaid());
        payment.setPaymentDate(req.getPaymentDate());
        payment.setRentalPeriod(req.getRentalPeriod().trim());
        payment.setPaymentMethod(req.getPaymentMethod() != null && req.getPaymentMethod().equalsIgnoreCase("Digital") ? "Digital" : "Manual");
        payment.setReference(req.getReference());
        payment.setPaymentRemarks(req.getPaymentRemarks());

        Payment saved = paymentRepository.save(payment);

        List<Notice> notices = noticeRepository.findByRentalRentalId(rental.getRentalId());
        for (Notice notice : notices) {
            if (!"Paid".equalsIgnoreCase(notice.getNoticeStatus())
                    && payment.getRentalPeriod().equalsIgnoreCase(notice.getRentalPeriod())) {
                notice.setNoticeStatus("Paid");
                notice.setUpdatedAt(LocalDate.now());
                noticeRepository.save(notice);
            }
        }

        return saved;
    }

    public Map<String, Object> getRentalBalance(Integer rentalId) {
        Rental rental = rentalRepository.findById(rentalId)
                .orElseThrow(() -> new IllegalArgumentException("Rental assignment not found."));

        LocalDate end = rental.getRentalEndDate() != null ? rental.getRentalEndDate() : LocalDate.now();
        long months = Math.max(1, ChronoUnit.MONTHS.between(
                rental.getRentalStartDate().withDayOfMonth(1),
                end.withDayOfMonth(1)) + 1);

        BigDecimal lateFees = noticeRepository.findByRentalRentalId(rentalId).stream()
                .map(Notice::getLateFee)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalCharge = rental.getRentalRate().multiply(BigDecimal.valueOf(months)).add(lateFees);
        BigDecimal totalPaid = paymentRepository.findByRentalRentalId(rentalId).stream()
                .map(Payment::getAmountPaid)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal balance = totalCharge.subtract(totalPaid).max(BigDecimal.ZERO);
        String status = balance.compareTo(BigDecimal.ZERO) == 0 ? "Paid"
                : (totalPaid.compareTo(BigDecimal.ZERO) > 0 ? "Partial" : "Unpaid");

        return Map.of(
                "rentalId", rentalId,
                "months", months,
                "totalCharge", totalCharge,
                "totalPaid", totalPaid,
                "balance", balance,
                "status", status
        );
    }
}
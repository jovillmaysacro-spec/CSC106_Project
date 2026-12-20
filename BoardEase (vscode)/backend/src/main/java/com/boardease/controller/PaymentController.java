package com.boardease.controller;

import com.boardease.dto.RecordPaymentRequest;
import com.boardease.model.Payment;
import com.boardease.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "*")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @GetMapping
    public List<Payment> getAll(@RequestParam(required = false) Integer tenantId) {
        if (tenantId != null) {
            return paymentService.getPaymentsByTenant(tenantId);
        }
        return paymentService.getAllPayments();
    }

    @PostMapping
    public Payment record(@Valid @RequestBody RecordPaymentRequest request) {
        return paymentService.recordPayment(request);
    }

    @GetMapping("/rental/{rentalId}/balance")
    public Map<String, Object> getRentalBalance(@PathVariable Integer rentalId) {
        return paymentService.getRentalBalance(rentalId);
    }
}

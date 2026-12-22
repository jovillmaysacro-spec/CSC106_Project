package com.boardease.controller;

<<<<<<< HEAD
<<<<<<< HEAD
=======
=======
<<<<<<< HEAD
>>>>>>> fa0cb06 (ADDED:)
import com.boardease.model.Notice;
import com.boardease.model.Rental;
import com.boardease.repository.NoticeRepository;
import com.boardease.repository.RentalRepository;
import org.springframework.web.bind.annotation.*;

=======
>>>>>>> e42fb32 (ADDED:)
<<<<<<< HEAD
=======
>>>>>>> a5a2cf4 (ADDED:)
>>>>>>> fa0cb06 (ADDED:)
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
>>>>>>> a5a2cf4 (ADDED:)
>>>>>>> fa0cb06 (ADDED:)
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.boardease.model.Notice;
import com.boardease.model.Rental;
import com.boardease.repository.NoticeRepository;
import com.boardease.repository.RentalRepository;

<<<<<<< HEAD
>>>>>>> e42fb32 (ADDED:)
=======
<<<<<<< HEAD
=======
>>>>>>> e42fb32 (ADDED:)
>>>>>>> a5a2cf4 (ADDED:)
>>>>>>> fa0cb06 (ADDED:)
@RestController
@RequestMapping("/api/notices")
@CrossOrigin(origins = "*")
public class NoticeController {

    private final NoticeRepository noticeRepository;
    private final RentalRepository rentalRepository;

    public NoticeController(NoticeRepository noticeRepository, RentalRepository rentalRepository) {
        this.noticeRepository = noticeRepository;
        this.rentalRepository = rentalRepository;
    }

    @GetMapping
    public List<Notice> getAll(@RequestParam(required = false) Integer tenantId) {
        if (tenantId != null) {
            return noticeRepository.findByTenantTenantId(tenantId);
        }
        return noticeRepository.findAll();
    }

    @PostMapping("/reminder")
    public Notice sendReminder(@RequestBody Map<String, Object> body) {
        Integer rentalId = Integer.valueOf(String.valueOf(body.get("rentalId")));
        Rental rental = rentalRepository.findById(rentalId)
                .orElseThrow(() -> new IllegalArgumentException("Rental assignment not found."));

        BigDecimal amountDue = new BigDecimal(String.valueOf(body.get("amountDue")));
        if (amountDue.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Amount due must be greater than 0.");
        }

        String rentalPeriod = String.valueOf(body.getOrDefault("rentalPeriod", "")).trim();
        LocalDate dueDate = LocalDate.parse(String.valueOf(body.get("dueDate")));
        String customMsg = body.get("message") != null ? String.valueOf(body.get("message")).trim() : "";
        String message = customMsg.isEmpty()
                ? "Payment reminder for " + rentalPeriod + ": Please pay on or before " + dueDate + "."
                : customMsg;

        Notice notice = new Notice();
        notice.setTenant(rental.getTenant());
        notice.setRental(rental);
        notice.setNoticeType("Reminder");
        notice.setRentalPeriod(rentalPeriod);
        notice.setDueDate(dueDate);
        notice.setAmountDue(amountDue);
        notice.setLateFee(BigDecimal.ZERO);
        notice.setMessage(message);
        notice.setNoticeStatus("Pending");
        notice.setCreatedAt(LocalDate.now());
        notice.setUpdatedAt(LocalDate.now());
        return noticeRepository.save(notice);
    }

    @PutMapping("/{id}/overdue")
    public Notice markOverdue(@PathVariable Integer id, @RequestBody Map<String, Object> body) {
        Notice notice = noticeRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Notice not found."));
        if ("Paid".equalsIgnoreCase(notice.getNoticeStatus())) {
            throw new IllegalStateException("This notice has already been paid.");
        }

        BigDecimal lateFee = body.get("lateFee") != null
                ? new BigDecimal(String.valueOf(body.get("lateFee")))
                : BigDecimal.ZERO;
        if (lateFee.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Late fee must be 0 or greater.");
        }

        String customMsg = body.get("message") != null ? String.valueOf(body.get("message")).trim() : "";
        String message = customMsg.isEmpty()
                ? "Overdue notice: Your payment for " + notice.getRentalPeriod() + " (due " + notice.getDueDate() + ") is past due."
                    + (lateFee.compareTo(BigDecimal.ZERO) > 0 ? " A late fee of ₱" + lateFee + " has been applied." : "")
                : customMsg;

        notice.setNoticeType("Overdue");
        notice.setNoticeStatus("Overdue");
        notice.setLateFee(lateFee);
        notice.setMessage(message);
        notice.setUpdatedAt(LocalDate.now());
        return noticeRepository.save(notice);
    }
<<<<<<< HEAD
}
=======
<<<<<<< HEAD
}
>>>>>>> e42fb32 (ADDED:)
=======
<<<<<<< HEAD
}
=======
}
>>>>>>> e42fb32 (ADDED:)
>>>>>>> a5a2cf4 (ADDED:)
>>>>>>> fa0cb06 (ADDED:)

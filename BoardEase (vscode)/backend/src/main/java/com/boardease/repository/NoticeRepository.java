package com.boardease.repository;

import com.boardease.model.Notice;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NoticeRepository extends JpaRepository<Notice, Integer> {
    List<Notice> findByTenantTenantId(Integer tenantId);
    List<Notice> findByRentalRentalId(Integer rentalId);
}

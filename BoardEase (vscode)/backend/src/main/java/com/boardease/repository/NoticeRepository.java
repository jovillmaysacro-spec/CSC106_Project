package com.boardease.repository;

<<<<<<< HEAD
import com.boardease.model.Notice;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NoticeRepository extends JpaRepository<Notice, Integer> {
    List<Notice> findByTenantTenantId(Integer tenantId);
    List<Notice> findByRentalRentalId(Integer rentalId);
}
=======
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.boardease.model.Notice;

public interface NoticeRepository extends JpaRepository<Notice, Integer> {
    List<Notice> findByTenantTenantId(Integer tenantId);
    List<Notice> findByRentalRentalId(Integer rentalId);
}
>>>>>>> e42fb32 (ADDED:)

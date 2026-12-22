package com.boardease.repository;

<<<<<<< HEAD
<<<<<<< HEAD
import com.boardease.model.Notice;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NoticeRepository extends JpaRepository<Notice, Integer> {
    List<Notice> findByTenantTenantId(Integer tenantId);
    List<Notice> findByRentalRentalId(Integer rentalId);
}
=======
=======
=======
<<<<<<< HEAD
import com.boardease.model.Notice;
import org.springframework.data.jpa.repository.JpaRepository;
>>>>>>> a5a2cf4 (ADDED:)
>>>>>>> fa0cb06 (ADDED:)
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.boardease.model.Notice;

public interface NoticeRepository extends JpaRepository<Notice, Integer> {
    List<Notice> findByTenantTenantId(Integer tenantId);
    List<Notice> findByRentalRentalId(Integer rentalId);
<<<<<<< HEAD
}
>>>>>>> e42fb32 (ADDED:)
=======
<<<<<<< HEAD
}
=======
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
>>>>>>> a5a2cf4 (ADDED:)
>>>>>>> fa0cb06 (ADDED:)

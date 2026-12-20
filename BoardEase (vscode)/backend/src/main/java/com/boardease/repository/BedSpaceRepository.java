package com.boardease.repository;

import com.boardease.model.BedSpace;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BedSpaceRepository extends JpaRepository<BedSpace, Integer> {
    List<BedSpace> findByRoomRoomId(Integer roomId);
    List<BedSpace> findByAvailabilityStatus(String status);
    boolean existsByRoomRoomIdAndBedspaceLabelIgnoreCase(Integer roomId, String bedspaceLabel);
    long countByAvailabilityStatus(String status);
}

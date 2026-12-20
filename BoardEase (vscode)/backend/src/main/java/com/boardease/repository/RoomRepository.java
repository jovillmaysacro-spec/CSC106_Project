package com.boardease.repository;

import com.boardease.model.Room;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoomRepository extends JpaRepository<Room, Integer> {
    boolean existsByRoomNumberIgnoreCase(String roomNumber);
}

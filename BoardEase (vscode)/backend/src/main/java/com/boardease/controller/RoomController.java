package com.boardease.controller;

import com.boardease.model.Room;
import com.boardease.repository.RoomRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rooms")
@CrossOrigin(origins = "*")
public class RoomController {

    private final RoomRepository roomRepository;

    public RoomController(RoomRepository roomRepository) {
        this.roomRepository = roomRepository;
    }

    @GetMapping
    public List<Room> getAll() {
        return roomRepository.findAll();
    }

    @PostMapping
    public Room create(@RequestBody Room room) {
        if (roomRepository.existsByRoomNumberIgnoreCase(room.getRoomNumber())) {
            throw new IllegalStateException("Room number already exists.");
        }
        return roomRepository.save(room);
    }

    @PutMapping("/{id}")
    public Room update(@PathVariable Integer id, @RequestBody Room updated) {
        Room existing = roomRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Room not found."));
        existing.setRoomNumber(updated.getRoomNumber());
        existing.setRoomDescription(updated.getRoomDescription());
        existing.setRoomCapacity(updated.getRoomCapacity());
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
        if (updated.getRoomType() != null) {
            existing.setRoomType(updated.getRoomType());
        }
        if (updated.getMonthlyRate() != null) {
            existing.setMonthlyRate(updated.getMonthlyRate());
        }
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
        if (updated.getRoomStatus() != null) {
            existing.setRoomStatus(updated.getRoomStatus());
        }
        return roomRepository.save(existing);
    }
}

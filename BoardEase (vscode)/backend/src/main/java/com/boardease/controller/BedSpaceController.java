package com.boardease.controller;

import com.boardease.model.BedSpace;
import com.boardease.model.Room;
import com.boardease.repository.BedSpaceRepository;
import com.boardease.repository.RoomRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bedspaces")
@CrossOrigin(origins = "*")
public class BedSpaceController {

    private final BedSpaceRepository bedSpaceRepository;
    private final RoomRepository roomRepository;

    public BedSpaceController(BedSpaceRepository bedSpaceRepository, RoomRepository roomRepository) {
        this.bedSpaceRepository = bedSpaceRepository;
        this.roomRepository = roomRepository;
    }

    @GetMapping
    public List<BedSpace> getAll(@RequestParam(required = false) Integer roomId) {
        if (roomId != null) {
            return bedSpaceRepository.findByRoomRoomId(roomId);
        }
        return bedSpaceRepository.findAll();
    }

    @GetMapping("/available")
    public List<BedSpace> getAvailable() {
        return bedSpaceRepository.findByAvailabilityStatus("AVAILABLE");
    }

    @PostMapping
    public BedSpace create(@RequestBody BedSpace bedSpace, @RequestParam Integer roomId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new IllegalArgumentException("Room not found."));
        if (bedSpaceRepository.existsByRoomRoomIdAndBedspaceLabelIgnoreCase(roomId, bedSpace.getBedspaceLabel())) {
            throw new IllegalStateException("Bed label already exists in this room.");
        }
        bedSpace.setRoom(room);
        return bedSpaceRepository.save(bedSpace);
    }

    @PutMapping("/{id}")
    public BedSpace update(@PathVariable Integer id, @RequestBody BedSpace updated) {
        BedSpace existing = bedSpaceRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Bed space not found."));
        existing.setBedspaceLabel(updated.getBedspaceLabel());
        existing.setRentalRate(updated.getRentalRate());
        if (updated.getAvailabilityStatus() != null) {
            existing.setAvailabilityStatus(updated.getAvailabilityStatus());
        }
        return bedSpaceRepository.save(existing);
    }
}

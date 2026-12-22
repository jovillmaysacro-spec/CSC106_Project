package com.boardease.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "rooms")
public class Room {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "room_id")
    private Integer roomId;

    @Column(name = "room_number", nullable = false, unique = true, length = 20)
    private String roomNumber;

    @Column(name = "room_description", length = 255)
    private String roomDescription;

    @Column(name = "room_capacity", nullable = false)
    private Integer roomCapacity;

    @Column(name = "room_status", nullable = false, length = 12)
    private String roomStatus = "AVAILABLE"; // 'AVAILABLE', 'FULL', 'MAINTENANCE'

<<<<<<< HEAD
<<<<<<< HEAD
    @Column(name = "room_type", length = 20)
=======
      @Column(name = "room_type", length = 20)
>>>>>>> e42fb32 (ADDED:)
=======
      @Column(name = "room_type", length = 20)
=======
<<<<<<< HEAD
    @Column(name = "room_type", length = 20)
=======
      @Column(name = "room_type", length = 20)
>>>>>>> e42fb32 (ADDED:)
>>>>>>> a5a2cf4 (ADDED:)
>>>>>>> fa0cb06 (ADDED:)
    private String roomType;

    @Column(name = "monthly_rate", precision = 10, scale = 2)
    private java.math.BigDecimal monthlyRate;

    public Integer getRoomId() { return roomId; }
    public void setRoomId(Integer roomId) { this.roomId = roomId; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public String getRoomDescription() { return roomDescription; }
    public void setRoomDescription(String roomDescription) { this.roomDescription = roomDescription; }

    public Integer getRoomCapacity() { return roomCapacity; }
    public void setRoomCapacity(Integer roomCapacity) { this.roomCapacity = roomCapacity; }

    public String getRoomStatus() { return roomStatus; }
    public void setRoomStatus(String roomStatus) { this.roomStatus = roomStatus; }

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
    public String getRoomType() { return roomType; }
    public void setRoomType(String roomType) { this.roomType = roomType; }

    public java.math.BigDecimal getMonthlyRate() { return monthlyRate; }
    public void setMonthlyRate(java.math.BigDecimal monthlyRate) { this.monthlyRate = monthlyRate; }
}



package com.boardease.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "bedspaces", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"room_id", "bedspace_label"})
})
public class BedSpace {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "bedspace_id")
    private Integer bedspaceId;

    @ManyToOne(optional = false)
    @JoinColumn(name = "room_id", nullable = false)
    private Room room;

    @Column(name = "bedspace_label", nullable = false, length = 20)
    private String bedspaceLabel;

    @Column(name = "rental_rate", nullable = false, precision = 10, scale = 2)
    private BigDecimal rentalRate;

    @Column(name = "availability_status", nullable = false, length = 10)
    private String availabilityStatus = "AVAILABLE"; // 'AVAILABLE', 'OCCUPIED', 'RESERVED'

    public Integer getBedspaceId() { return bedspaceId; }
    public void setBedspaceId(Integer bedspaceId) { this.bedspaceId = bedspaceId; }

    public Room getRoom() { return room; }
    public void setRoom(Room room) { this.room = room; }

    public String getBedspaceLabel() { return bedspaceLabel; }
    public void setBedspaceLabel(String bedspaceLabel) { this.bedspaceLabel = bedspaceLabel; }

    public BigDecimal getRentalRate() { return rentalRate; }
    public void setRentalRate(BigDecimal rentalRate) { this.rentalRate = rentalRate; }

    public String getAvailabilityStatus() { return availabilityStatus; }
    public void setAvailabilityStatus(String availabilityStatus) { this.availabilityStatus = availabilityStatus; }
}

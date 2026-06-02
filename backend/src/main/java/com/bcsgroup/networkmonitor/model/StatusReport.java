package com.bcsgroup.networkmonitor.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity
@Table(name = "status_reports")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class StatusReport {

    @Id
    @Column(length = 36)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "device_id", nullable = false)
    private Device device;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private DeviceStatus status;

    @Column(length = 1000)
    private String message;

    @Column(name = "reported_at", nullable = false)
    private Instant reportedAt;
}

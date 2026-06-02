package com.bcsgroup.networkmonitor.repository;

import com.bcsgroup.networkmonitor.model.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.context.ActiveProfiles;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("test")
class RepositoryIntegrationTest {

    @Autowired
    private DeviceRepository deviceRepository;

    @Autowired
    private StatusReportRepository statusReportRepository;

    private Device savedDevice;

    @BeforeEach
    void setUp() {
        statusReportRepository.deleteAll();
        deviceRepository.deleteAll();

        savedDevice = deviceRepository.save(Device.builder()
                .id(UUID.randomUUID().toString())
                .name("Test Router")
                .deviceType(DeviceType.ROUTER)
                .hostname("10.0.0.1")
                .location("Site A")
                .registeredAt(Instant.now())
                .build());
    }

    @Test
    @DisplayName("existsByHostname should return true for existing hostname")
    void existsByHostname_existingHostname() {
        assertThat(deviceRepository.existsByHostname("10.0.0.1")).isTrue();
    }

    @Test
    @DisplayName("existsByHostname should return false for unknown hostname")
    void existsByHostname_unknownHostname() {
        assertThat(deviceRepository.existsByHostname("192.168.99.99")).isFalse();
    }

    @Test
    @DisplayName("findMostRecentByDeviceId returns latest report")
    void findMostRecentByDeviceId_returnsLatest() {
        Instant older = Instant.now().minus(10, ChronoUnit.MINUTES);
        Instant newer = Instant.now().minus(2, ChronoUnit.MINUTES);

        saveReport(DeviceStatus.OFFLINE, older);
        saveReport(DeviceStatus.ONLINE, newer);

        Optional<StatusReport> result = statusReportRepository.findMostRecentByDeviceId(savedDevice.getId());

        assertThat(result).isPresent();
        assertThat(result.get().getStatus()).isEqualTo(DeviceStatus.ONLINE);
    }

    @Test
    @DisplayName("findMostRecentByDeviceId returns empty for device with no reports")
    void findMostRecentByDeviceId_noReports() {
        Optional<StatusReport> result = statusReportRepository.findMostRecentByDeviceId(savedDevice.getId());
        assertThat(result).isEmpty();
    }

    @Test
    @DisplayName("findLatestByDeviceId returns up to 20 reports ordered by date desc")
    void findLatestByDeviceId_limitsTo20() {
        // Insert 25 reports
        for (int i = 0; i < 25; i++) {
            saveReport(DeviceStatus.ONLINE, Instant.now().minus(i, ChronoUnit.MINUTES));
        }

        List<StatusReport> result = statusReportRepository.findLatestByDeviceId(
                savedDevice.getId(), PageRequest.of(0, 20));

        assertThat(result).hasSize(20);
        // Verify descending order
        for (int i = 0; i < result.size() - 1; i++) {
            assertThat(result.get(i).getReportedAt())
                    .isAfterOrEqualTo(result.get(i + 1).getReportedAt());
        }
    }

    @Test
    @DisplayName("cascade delete removes reports when device is deleted")
    void cascadeDelete_removesReports() {
        saveReport(DeviceStatus.ONLINE, Instant.now());
        assertThat(statusReportRepository.findAll()).isNotEmpty();

        deviceRepository.delete(savedDevice);

        assertThat(statusReportRepository.findAll()).isEmpty();
    }

    private StatusReport saveReport(DeviceStatus status, Instant at) {
        return statusReportRepository.save(StatusReport.builder()
                .id(UUID.randomUUID().toString())
                .device(savedDevice)
                .status(status)
                .reportedAt(at)
                .build());
    }
}

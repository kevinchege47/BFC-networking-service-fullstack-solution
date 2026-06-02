package com.bcsgroup.networkmonitor.service;

import com.bcsgroup.networkmonitor.dto.*;
import com.bcsgroup.networkmonitor.exception.DeviceNotFoundException;
import com.bcsgroup.networkmonitor.exception.DuplicateHostnameException;
import com.bcsgroup.networkmonitor.model.*;
import com.bcsgroup.networkmonitor.repository.DeviceRepository;
import com.bcsgroup.networkmonitor.repository.StatusReportRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DeviceServiceTest {

    @Mock
    private DeviceRepository deviceRepository;

    @Mock
    private StatusReportRepository statusReportRepository;

    @InjectMocks
    private DeviceService deviceService;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(deviceService, "staleThresholdMinutes", 15);
    }

    private Device buildDevice() {
        return Device.builder()
                .id("device-1")
                .name("Core Router A")
                .deviceType(DeviceType.ROUTER)
                .hostname("192.168.1.1")
                .location("Data Center 1")
                .registeredAt(Instant.now())
                .build();
    }

    private StatusReport buildReport(Device device, DeviceStatus status, Instant at) {
        return StatusReport.builder()
                .id("report-1")
                .device(device)
                .status(status)
                .message("All good")
                .reportedAt(at)
                .build();
    }

    @Nested
    @DisplayName("registerDevice")
    class RegisterDevice {

        @Test
        @DisplayName("should register device successfully")
        void shouldRegisterDevice() {
            RegisterDeviceRequest req = new RegisterDeviceRequest();
            req.setName("Core Router A");
            req.setDeviceType(DeviceType.ROUTER);
            req.setHostname("192.168.1.1");
            req.setLocation("DC-1");

            when(deviceRepository.existsByHostname("192.168.1.1")).thenReturn(false);
            when(deviceRepository.save(any(Device.class))).thenAnswer(inv -> inv.getArgument(0));

            DeviceSummaryResponse result = deviceService.registerDevice(req);

            assertThat(result.getName()).isEqualTo("Core Router A");
            assertThat(result.getDeviceType()).isEqualTo(DeviceType.ROUTER);
            assertThat(result.getHostname()).isEqualTo("192.168.1.1");
            assertThat(result.isStale()).isTrue(); // No reports yet = stale
            verify(deviceRepository).save(any(Device.class));
        }

        @Test
        @DisplayName("should throw DuplicateHostnameException when hostname already registered")
        void shouldThrowOnDuplicateHostname() {
            RegisterDeviceRequest req = new RegisterDeviceRequest();
            req.setHostname("192.168.1.1");
            req.setName("Test");
            req.setDeviceType(DeviceType.CPE);
            req.setLocation("Site A");

            when(deviceRepository.existsByHostname("192.168.1.1")).thenReturn(true);

            assertThatThrownBy(() -> deviceService.registerDevice(req))
                    .isInstanceOf(DuplicateHostnameException.class)
                    .hasMessageContaining("192.168.1.1");

            verify(deviceRepository, never()).save(any());
        }
    }

    @Nested
    @DisplayName("submitStatusReport")
    class SubmitStatusReport {

        @Test
        @DisplayName("should submit status report successfully")
        void shouldSubmitReport() {
            Device device = buildDevice();
            SubmitStatusReportRequest req = new SubmitStatusReportRequest();
            req.setStatus(DeviceStatus.ONLINE);
            req.setMessage("CPU normal");

            when(deviceRepository.findById("device-1")).thenReturn(Optional.of(device));
            when(statusReportRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            StatusReportResponse result = deviceService.submitStatusReport("device-1", req);

            assertThat(result.getStatus()).isEqualTo(DeviceStatus.ONLINE);
            assertThat(result.getMessage()).isEqualTo("CPU normal");
            assertThat(result.getReportedAt()).isNotNull();
        }

        @Test
        @DisplayName("should throw DeviceNotFoundException for unknown device")
        void shouldThrowWhenDeviceNotFound() {
            when(deviceRepository.findById("unknown")).thenReturn(Optional.empty());

            SubmitStatusReportRequest req = new SubmitStatusReportRequest();
            req.setStatus(DeviceStatus.ONLINE);

            assertThatThrownBy(() -> deviceService.submitStatusReport("unknown", req))
                    .isInstanceOf(DeviceNotFoundException.class)
                    .hasMessageContaining("unknown");
        }

        @Test
        @DisplayName("should submit report without optional message")
        void shouldSubmitReportWithoutMessage() {
            Device device = buildDevice();
            SubmitStatusReportRequest req = new SubmitStatusReportRequest();
            req.setStatus(DeviceStatus.OFFLINE);

            when(deviceRepository.findById("device-1")).thenReturn(Optional.of(device));
            when(statusReportRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            StatusReportResponse result = deviceService.submitStatusReport("device-1", req);

            assertThat(result.getStatus()).isEqualTo(DeviceStatus.OFFLINE);
            assertThat(result.getMessage()).isNull();
        }
    }

    @Nested
    @DisplayName("listAllDevices")
    class ListAllDevices {

        @Test
        @DisplayName("should return all devices with status")
        void shouldReturnAllDevices() {
            Device d1 = buildDevice();
            Device d2 = Device.builder().id("device-2").name("Switch B")
                    .deviceType(DeviceType.SWITCH).hostname("10.0.0.1")
                    .location("Site B").registeredAt(Instant.now()).build();

            StatusReport r1 = buildReport(d1, DeviceStatus.ONLINE, Instant.now());

            when(deviceRepository.findAll()).thenReturn(List.of(d1, d2));
            when(statusReportRepository.findMostRecentByDeviceId("device-1"))
                    .thenReturn(Optional.of(r1));
            when(statusReportRepository.findMostRecentByDeviceId("device-2"))
                    .thenReturn(Optional.empty());

            List<DeviceSummaryResponse> result = deviceService.listAllDevices();

            assertThat(result).hasSize(2);
            assertThat(result.get(0).getCurrentStatus()).isEqualTo(DeviceStatus.ONLINE);
            assertThat(result.get(0).isStale()).isFalse();
            assertThat(result.get(1).getCurrentStatus()).isNull();
            assertThat(result.get(1).isStale()).isTrue(); // No report = stale
        }

        @Test
        @DisplayName("should return empty list when no devices")
        void shouldReturnEmptyList() {
            when(deviceRepository.findAll()).thenReturn(List.of());

            List<DeviceSummaryResponse> result = deviceService.listAllDevices();

            assertThat(result).isEmpty();
        }
    }

    @Nested
    @DisplayName("getDeviceDetail")
    class GetDeviceDetail {

        @Test
        @DisplayName("should return device with recent reports")
        void shouldReturnDeviceDetail() {
            Device device = buildDevice();
            StatusReport report = buildReport(device, DeviceStatus.DEGRADED, Instant.now());

            when(deviceRepository.findById("device-1")).thenReturn(Optional.of(device));
            when(statusReportRepository.findLatestByDeviceId(eq("device-1"), any(PageRequest.class)))
                    .thenReturn(List.of(report));

            DeviceDetailResponse result = deviceService.getDeviceDetail("device-1");

            assertThat(result.getId()).isEqualTo("device-1");
            assertThat(result.getCurrentStatus()).isEqualTo(DeviceStatus.DEGRADED);
            assertThat(result.getRecentReports()).hasSize(1);
            assertThat(result.isStale()).isFalse();
        }

        @Test
        @DisplayName("should mark device as stale when no reports")
        void shouldMarkStaleWhenNoReports() {
            Device device = buildDevice();

            when(deviceRepository.findById("device-1")).thenReturn(Optional.of(device));
            when(statusReportRepository.findLatestByDeviceId(eq("device-1"), any(PageRequest.class)))
                    .thenReturn(List.of());

            DeviceDetailResponse result = deviceService.getDeviceDetail("device-1");

            assertThat(result.isStale()).isTrue();
            assertThat(result.getCurrentStatus()).isNull();
        }

        @Test
        @DisplayName("should throw DeviceNotFoundException for unknown device")
        void shouldThrowWhenNotFound() {
            when(deviceRepository.findById("unknown")).thenReturn(Optional.empty());

            assertThatThrownBy(() -> deviceService.getDeviceDetail("unknown"))
                    .isInstanceOf(DeviceNotFoundException.class);
        }
    }

    @Nested
    @DisplayName("isStale")
    class IsStale {

        @Test
        @DisplayName("should be stale when no report exists")
        void staleWhenNoReport() {
            assertThat(deviceService.isStale(null)).isTrue();
        }

        @Test
        @DisplayName("should not be stale for recent report")
        void notStaleForRecentReport() {
            Device d = buildDevice();
            StatusReport report = buildReport(d, DeviceStatus.ONLINE, Instant.now().minus(5, ChronoUnit.MINUTES));
            assertThat(deviceService.isStale(report)).isFalse();
        }

        @Test
        @DisplayName("should be stale for old report beyond threshold")
        void staleForOldReport() {
            Device d = buildDevice();
            StatusReport report = buildReport(d, DeviceStatus.ONLINE, Instant.now().minus(16, ChronoUnit.MINUTES));
            assertThat(deviceService.isStale(report)).isTrue();
        }

        @Test
        @DisplayName("should be stale for report exactly at threshold")
        void staleAtThreshold() {
            Device d = buildDevice();
            StatusReport report = buildReport(d, DeviceStatus.ONLINE,
                    Instant.now().minus(15, ChronoUnit.MINUTES).minusSeconds(1));
            assertThat(deviceService.isStale(report)).isTrue();
        }
    }
}

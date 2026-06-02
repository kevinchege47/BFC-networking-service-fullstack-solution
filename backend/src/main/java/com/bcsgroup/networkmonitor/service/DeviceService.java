package com.bcsgroup.networkmonitor.service;

import com.bcsgroup.networkmonitor.dto.*;
import com.bcsgroup.networkmonitor.exception.DeviceNotFoundException;
import com.bcsgroup.networkmonitor.exception.DuplicateHostnameException;
import com.bcsgroup.networkmonitor.model.Device;
import com.bcsgroup.networkmonitor.model.StatusReport;
import com.bcsgroup.networkmonitor.repository.DeviceRepository;
import com.bcsgroup.networkmonitor.repository.StatusReportRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DeviceService {

    private final DeviceRepository deviceRepository;
    private final StatusReportRepository statusReportRepository;

    @Value("${app.stale-threshold-minutes:15}")
    private int staleThresholdMinutes;

    @Transactional
    public DeviceSummaryResponse registerDevice(RegisterDeviceRequest request) {
        if (deviceRepository.existsByHostname(request.getHostname())) {
            throw new DuplicateHostnameException(request.getHostname());
        }

        Device device = Device.builder()
                .id(UUID.randomUUID().toString())
                .name(request.getName())
                .deviceType(request.getDeviceType())
                .hostname(request.getHostname())
                .location(request.getLocation())
                .registeredAt(Instant.now())
                .build();

        device = deviceRepository.save(device);
        return toSummary(device, null);
    }

    @Transactional
    public StatusReportResponse submitStatusReport(String deviceId, SubmitStatusReportRequest request) {
        Device device = deviceRepository.findById(deviceId)
                .orElseThrow(() -> new DeviceNotFoundException(deviceId));

        StatusReport report = StatusReport.builder()
                .id(UUID.randomUUID().toString())
                .device(device)
                .status(request.getStatus())
                .message(request.getMessage())
                .reportedAt(Instant.now())
                .build();

        report = statusReportRepository.save(report);
        return toStatusReportResponse(report);
    }

    @Transactional(readOnly = true)
    public List<DeviceSummaryResponse> listAllDevices() {
        return deviceRepository.findAll().stream()
                .map(device -> {
                    Optional<StatusReport> latest = statusReportRepository.findMostRecentByDeviceId(device.getId());
                    return toSummary(device, latest.orElse(null));
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public DeviceDetailResponse getDeviceDetail(String deviceId) {
        Device device = deviceRepository.findById(deviceId)
                .orElseThrow(() -> new DeviceNotFoundException(deviceId));

        List<StatusReport> recent = statusReportRepository.findLatestByDeviceId(
                deviceId, PageRequest.of(0, 20));

        StatusReport latest = recent.isEmpty() ? null : recent.get(0);

        List<StatusReportResponse> reportResponses = recent.stream()
                .map(this::toStatusReportResponse)
                .collect(Collectors.toList());

        return DeviceDetailResponse.builder()
                .id(device.getId())
                .name(device.getName())
                .deviceType(device.getDeviceType())
                .hostname(device.getHostname())
                .location(device.getLocation())
                .registeredAt(device.getRegisteredAt())
                .currentStatus(latest != null ? latest.getStatus() : null)
                .lastReportAt(latest != null ? latest.getReportedAt() : null)
                .stale(isStale(latest))
                .recentReports(reportResponses)
                .build();
    }

    private DeviceSummaryResponse toSummary(Device device, StatusReport latestReport) {
        return DeviceSummaryResponse.builder()
                .id(device.getId())
                .name(device.getName())
                .deviceType(device.getDeviceType())
                .hostname(device.getHostname())
                .location(device.getLocation())
                .registeredAt(device.getRegisteredAt())
                .currentStatus(latestReport != null ? latestReport.getStatus() : null)
                .lastReportAt(latestReport != null ? latestReport.getReportedAt() : null)
                .stale(isStale(latestReport))
                .build();
    }

    private StatusReportResponse toStatusReportResponse(StatusReport report) {
        return StatusReportResponse.builder()
                .id(report.getId())
                .status(report.getStatus())
                .message(report.getMessage())
                .reportedAt(report.getReportedAt())
                .build();
    }

    boolean isStale(StatusReport latestReport) {
        if (latestReport == null) {
            return true; // Never reported = stale
        }
        return latestReport.getReportedAt()
                .isBefore(Instant.now().minus(staleThresholdMinutes, ChronoUnit.MINUTES));
    }
}

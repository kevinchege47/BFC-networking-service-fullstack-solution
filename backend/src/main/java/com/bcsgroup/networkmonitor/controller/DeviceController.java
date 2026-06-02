package com.bcsgroup.networkmonitor.controller;

import com.bcsgroup.networkmonitor.dto.*;
import com.bcsgroup.networkmonitor.service.DeviceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/devices")
@RequiredArgsConstructor
@Tag(name = "Devices", description = "Network device management and monitoring")
public class DeviceController {

    private final DeviceService deviceService;

    @PostMapping
    @Operation(summary = "Register a new network device")
    public ResponseEntity<DeviceSummaryResponse> registerDevice(
            @Valid @RequestBody RegisterDeviceRequest request) {
        DeviceSummaryResponse response = deviceService.registerDevice(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/{deviceId}/status")
    @Operation(summary = "Submit a status report for a device")
    public ResponseEntity<StatusReportResponse> submitStatusReport(
            @PathVariable String deviceId,
            @Valid @RequestBody SubmitStatusReportRequest request) {
        StatusReportResponse response = deviceService.submitStatusReport(deviceId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    @Operation(summary = "List all devices with current status and stale indicator")
    public ResponseEntity<List<DeviceSummaryResponse>> listDevices() {
        return ResponseEntity.ok(deviceService.listAllDevices());
    }

    @GetMapping("/{deviceId}")
    @Operation(summary = "Get device detail with 20 most recent status reports")
    public ResponseEntity<DeviceDetailResponse> getDevice(@PathVariable String deviceId) {
        return ResponseEntity.ok(deviceService.getDeviceDetail(deviceId));
    }
}

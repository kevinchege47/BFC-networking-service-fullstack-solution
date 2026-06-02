package com.bcsgroup.networkmonitor.controller;

import com.bcsgroup.networkmonitor.dto.*;
import com.bcsgroup.networkmonitor.exception.DeviceNotFoundException;
import com.bcsgroup.networkmonitor.exception.DuplicateHostnameException;
import com.bcsgroup.networkmonitor.model.DeviceStatus;
import com.bcsgroup.networkmonitor.model.DeviceType;
import com.bcsgroup.networkmonitor.service.DeviceService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(DeviceController.class)
class DeviceControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private DeviceService deviceService;

    private DeviceSummaryResponse buildSummary() {
        return DeviceSummaryResponse.builder()
                .id("device-1")
                .name("Core Router A")
                .deviceType(DeviceType.ROUTER)
                .hostname("192.168.1.1")
                .location("DC-1")
                .registeredAt(Instant.now())
                .currentStatus(DeviceStatus.ONLINE)
                .lastReportAt(Instant.now())
                .stale(false)
                .build();
    }

    @Nested
    @DisplayName("POST /api/devices")
    class RegisterDevice {

        @Test
        @DisplayName("should return 201 on successful registration")
        void shouldReturn201() throws Exception {
            RegisterDeviceRequest req = new RegisterDeviceRequest();
            req.setName("Core Router A");
            req.setDeviceType(DeviceType.ROUTER);
            req.setHostname("192.168.1.1");
            req.setLocation("DC-1");

            when(deviceService.registerDevice(any())).thenReturn(buildSummary());

            mockMvc.perform(post("/api/devices")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(req)))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.id").value("device-1"))
                    .andExpect(jsonPath("$.name").value("Core Router A"))
                    .andExpect(jsonPath("$.deviceType").value("ROUTER"))
                    .andExpect(jsonPath("$.stale").value(false));
        }

        @Test
        @DisplayName("should return 409 on duplicate hostname")
        void shouldReturn409OnDuplicate() throws Exception {
            RegisterDeviceRequest req = new RegisterDeviceRequest();
            req.setName("Router");
            req.setDeviceType(DeviceType.ROUTER);
            req.setHostname("192.168.1.1");
            req.setLocation("DC-1");

            when(deviceService.registerDevice(any()))
                    .thenThrow(new DuplicateHostnameException("192.168.1.1"));

            mockMvc.perform(post("/api/devices")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(req)))
                    .andExpect(status().isConflict());
        }

        @Test
        @DisplayName("should return 400 on missing required fields")
        void shouldReturn400OnValidationError() throws Exception {
            RegisterDeviceRequest req = new RegisterDeviceRequest();
            // Missing all required fields

            mockMvc.perform(post("/api/devices")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(req)))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.errors").exists());
        }

        @Test
        @DisplayName("should return 400 when name is blank")
        void shouldReturn400WhenNameBlank() throws Exception {
            RegisterDeviceRequest req = new RegisterDeviceRequest();
            req.setName("   ");
            req.setDeviceType(DeviceType.CPE);
            req.setHostname("10.0.0.1");
            req.setLocation("Site A");

            mockMvc.perform(post("/api/devices")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(req)))
                    .andExpect(status().isBadRequest());
        }
    }

    @Nested
    @DisplayName("POST /api/devices/{id}/status")
    class SubmitStatus {

        @Test
        @DisplayName("should return 201 on successful submission")
        void shouldReturn201() throws Exception {
            SubmitStatusReportRequest req = new SubmitStatusReportRequest();
            req.setStatus(DeviceStatus.ONLINE);
            req.setMessage("All systems nominal");

            StatusReportResponse response = StatusReportResponse.builder()
                    .id("report-1")
                    .status(DeviceStatus.ONLINE)
                    .message("All systems nominal")
                    .reportedAt(Instant.now())
                    .build();

            when(deviceService.submitStatusReport(eq("device-1"), any())).thenReturn(response);

            mockMvc.perform(post("/api/devices/device-1/status")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(req)))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.status").value("ONLINE"))
                    .andExpect(jsonPath("$.message").value("All systems nominal"));
        }

        @Test
        @DisplayName("should return 404 for unknown device")
        void shouldReturn404() throws Exception {
            SubmitStatusReportRequest req = new SubmitStatusReportRequest();
            req.setStatus(DeviceStatus.OFFLINE);

            when(deviceService.submitStatusReport(eq("unknown"), any()))
                    .thenThrow(new DeviceNotFoundException("unknown"));

            mockMvc.perform(post("/api/devices/unknown/status")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(req)))
                    .andExpect(status().isNotFound());
        }

        @Test
        @DisplayName("should return 400 when status is missing")
        void shouldReturn400WhenStatusMissing() throws Exception {
            SubmitStatusReportRequest req = new SubmitStatusReportRequest();
            // No status set

            mockMvc.perform(post("/api/devices/device-1/status")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(req)))
                    .andExpect(status().isBadRequest());
        }
    }

    @Nested
    @DisplayName("GET /api/devices")
    class ListDevices {

        @Test
        @DisplayName("should return all devices")
        void shouldReturnDevices() throws Exception {
            when(deviceService.listAllDevices()).thenReturn(List.of(buildSummary()));

            mockMvc.perform(get("/api/devices"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$").isArray())
                    .andExpect(jsonPath("$[0].id").value("device-1"));
        }

        @Test
        @DisplayName("should return empty array when no devices")
        void shouldReturnEmpty() throws Exception {
            when(deviceService.listAllDevices()).thenReturn(List.of());

            mockMvc.perform(get("/api/devices"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$").isArray())
                    .andExpect(jsonPath("$").isEmpty());
        }
    }

    @Nested
    @DisplayName("GET /api/devices/{id}")
    class GetDevice {

        @Test
        @DisplayName("should return device detail with reports")
        void shouldReturnDetail() throws Exception {
            DeviceDetailResponse detail = DeviceDetailResponse.builder()
                    .id("device-1")
                    .name("Core Router A")
                    .deviceType(DeviceType.ROUTER)
                    .hostname("192.168.1.1")
                    .location("DC-1")
                    .registeredAt(Instant.now())
                    .currentStatus(DeviceStatus.ONLINE)
                    .lastReportAt(Instant.now())
                    .stale(false)
                    .recentReports(List.of(
                            StatusReportResponse.builder()
                                    .id("r1").status(DeviceStatus.ONLINE)
                                    .message("OK").reportedAt(Instant.now()).build()
                    ))
                    .build();

            when(deviceService.getDeviceDetail("device-1")).thenReturn(detail);

            mockMvc.perform(get("/api/devices/device-1"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.id").value("device-1"))
                    .andExpect(jsonPath("$.recentReports").isArray())
                    .andExpect(jsonPath("$.recentReports[0].status").value("ONLINE"));
        }

        @Test
        @DisplayName("should return 404 for unknown device")
        void shouldReturn404() throws Exception {
            when(deviceService.getDeviceDetail("unknown"))
                    .thenThrow(new DeviceNotFoundException("unknown"));

            mockMvc.perform(get("/api/devices/unknown"))
                    .andExpect(status().isNotFound());
        }
    }
}

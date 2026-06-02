package com.bcsgroup.networkmonitor.controller;

import com.bcsgroup.networkmonitor.dto.RegisterDeviceRequest;
import com.bcsgroup.networkmonitor.dto.SubmitStatusReportRequest;
import com.bcsgroup.networkmonitor.model.DeviceStatus;
import com.bcsgroup.networkmonitor.model.DeviceType;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
class DeviceEndToEndTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String registerDevice(String name, String hostname) throws Exception {
        RegisterDeviceRequest req = new RegisterDeviceRequest();
        req.setName(name);
        req.setDeviceType(DeviceType.ROUTER);
        req.setHostname(hostname);
        req.setLocation("Site A");

        MvcResult result = mockMvc.perform(post("/api/devices")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andReturn();

        return objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asText();
    }

    @Test
    @DisplayName("full lifecycle: register, submit report, list, view detail")
    void fullLifecycle() throws Exception {
        // Register device
        String deviceId = registerDevice("Edge Router", "10.0.0.1");

        // Submit status report
        SubmitStatusReportRequest reportReq = new SubmitStatusReportRequest();
        reportReq.setStatus(DeviceStatus.ONLINE);
        reportReq.setMessage("Uptime normal");

        mockMvc.perform(post("/api/devices/" + deviceId + "/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reportReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("ONLINE"));

        // List devices shows device with current status
        mockMvc.perform(get("/api/devices"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].currentStatus").value("ONLINE"))
                .andExpect(jsonPath("$[0].stale").value(false));

        // Get device detail
        mockMvc.perform(get("/api/devices/" + deviceId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(deviceId))
                .andExpect(jsonPath("$.currentStatus").value("ONLINE"))
                .andExpect(jsonPath("$.recentReports", hasSize(1)))
                .andExpect(jsonPath("$.recentReports[0].message").value("Uptime normal"));
    }

    @Test
    @DisplayName("device is stale when no reports submitted")
    void deviceIsStaleWithNoReports() throws Exception {
        registerDevice("Stale Device", "10.0.1.1");

        mockMvc.perform(get("/api/devices"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].stale").value(true))
                .andExpect(jsonPath("$[0].currentStatus").doesNotExist());
    }

    @Test
    @DisplayName("cannot register two devices with same hostname")
    void duplicateHostnamePrevented() throws Exception {
        registerDevice("Router A", "10.0.2.1");

        RegisterDeviceRequest duplicate = new RegisterDeviceRequest();
        duplicate.setName("Router B");
        duplicate.setDeviceType(DeviceType.SWITCH);
        duplicate.setHostname("10.0.2.1");
        duplicate.setLocation("Site B");

        mockMvc.perform(post("/api/devices")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(duplicate)))
                .andExpect(status().isConflict());
    }

    @Test
    @DisplayName("view detail returns at most 20 recent reports")
    void detailReturnsAtMost20Reports() throws Exception {
        String deviceId = registerDevice("Multi Report Device", "10.0.3.1");

        for (int i = 0; i < 25; i++) {
            SubmitStatusReportRequest req = new SubmitStatusReportRequest();
            req.setStatus(DeviceStatus.ONLINE);
            req.setMessage("Report " + i);
            mockMvc.perform(post("/api/devices/" + deviceId + "/status")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(req)))
                    .andExpect(status().isCreated());
        }

        mockMvc.perform(get("/api/devices/" + deviceId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.recentReports", hasSize(20)));
    }

    @Test
    @DisplayName("submitting report for nonexistent device returns 404")
    void submitReportUnknownDevice() throws Exception {
        SubmitStatusReportRequest req = new SubmitStatusReportRequest();
        req.setStatus(DeviceStatus.ONLINE);

        mockMvc.perform(post("/api/devices/nonexistent/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("multiple status reports update current status correctly")
    void currentStatusReflectsLatestReport() throws Exception {
        String deviceId = registerDevice("Flapping Device", "10.0.4.1");

        SubmitStatusReportRequest online = new SubmitStatusReportRequest();
        online.setStatus(DeviceStatus.ONLINE);

        SubmitStatusReportRequest degraded = new SubmitStatusReportRequest();
        degraded.setStatus(DeviceStatus.DEGRADED);

        mockMvc.perform(post("/api/devices/" + deviceId + "/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(online)))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/devices/" + deviceId + "/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(degraded)))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/devices/" + deviceId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentStatus").value("DEGRADED"));
    }
}

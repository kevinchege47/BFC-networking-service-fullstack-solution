package com.bcsgroup.networkmonitor.dto;

import com.bcsgroup.networkmonitor.model.DeviceStatus;
import com.bcsgroup.networkmonitor.model.DeviceType;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.util.List;

@Data
@Builder
public class DeviceDetailResponse {
    private String id;
    private String name;
    private DeviceType deviceType;
    private String hostname;
    private String location;
    private Instant registeredAt;
    private DeviceStatus currentStatus;
    private Instant lastReportAt;
    private boolean stale;
    private List<StatusReportResponse> recentReports;
}

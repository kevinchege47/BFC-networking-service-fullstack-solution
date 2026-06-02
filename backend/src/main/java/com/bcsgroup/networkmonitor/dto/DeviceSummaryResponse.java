package com.bcsgroup.networkmonitor.dto;

import com.bcsgroup.networkmonitor.model.DeviceStatus;
import com.bcsgroup.networkmonitor.model.DeviceType;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
public class DeviceSummaryResponse {
    private String id;
    private String name;
    private DeviceType deviceType;
    private String hostname;
    private String location;
    private Instant registeredAt;
    private DeviceStatus currentStatus;
    private Instant lastReportAt;
    private boolean stale;
}

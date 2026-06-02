package com.bcsgroup.networkmonitor.dto;

import com.bcsgroup.networkmonitor.model.DeviceStatus;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
public class StatusReportResponse {
    private String id;
    private DeviceStatus status;
    private String message;
    private Instant reportedAt;
}

package com.bcsgroup.networkmonitor.dto;

import com.bcsgroup.networkmonitor.model.DeviceStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class SubmitStatusReportRequest {

    @NotNull(message = "Status is required")
    private DeviceStatus status;

    @Size(max = 1000, message = "Message must not exceed 1000 characters")
    private String message;
}

package com.bcsgroup.networkmonitor.dto;

import com.bcsgroup.networkmonitor.model.DeviceType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterDeviceRequest {

    @NotBlank(message = "Device name is required")
    @Size(max = 255, message = "Device name must not exceed 255 characters")
    private String name;

    @NotNull(message = "Device type is required")
    private DeviceType deviceType;

    @NotBlank(message = "Hostname or IP address is required")
    @Size(max = 255, message = "Hostname must not exceed 255 characters")
    private String hostname;

    @NotBlank(message = "Location is required")
    @Size(max = 255, message = "Location must not exceed 255 characters")
    private String location;
}

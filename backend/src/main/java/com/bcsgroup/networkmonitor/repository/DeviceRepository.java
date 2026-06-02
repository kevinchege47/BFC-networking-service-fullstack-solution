package com.bcsgroup.networkmonitor.repository;

import com.bcsgroup.networkmonitor.model.Device;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DeviceRepository extends JpaRepository<Device, String> {
    boolean existsByHostname(String hostname);
}

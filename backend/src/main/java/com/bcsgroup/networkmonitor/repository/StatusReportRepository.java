package com.bcsgroup.networkmonitor.repository;

import com.bcsgroup.networkmonitor.model.StatusReport;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StatusReportRepository extends JpaRepository<StatusReport, String> {

    List<StatusReport> findByDeviceIdOrderByReportedAtDesc(String deviceId, Pageable pageable);

    @Query("SELECT sr FROM StatusReport sr WHERE sr.device.id = :deviceId ORDER BY sr.reportedAt DESC")
    List<StatusReport> findLatestByDeviceId(@Param("deviceId") String deviceId, Pageable pageable);

    @Query("SELECT sr FROM StatusReport sr WHERE sr.device.id = :deviceId ORDER BY sr.reportedAt DESC LIMIT 1")
    Optional<StatusReport> findMostRecentByDeviceId(@Param("deviceId") String deviceId);
}

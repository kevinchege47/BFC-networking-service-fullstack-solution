-- V2: Create status_reports table
CREATE TABLE status_reports (
    id          VARCHAR(36)  NOT NULL PRIMARY KEY,
    device_id   VARCHAR(36)  NOT NULL,
    status      VARCHAR(20)  NOT NULL,
    message     VARCHAR(1000),
    reported_at TIMESTAMP    NOT NULL,
    CONSTRAINT fk_device FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE
);

CREATE INDEX idx_status_reports_device_id ON status_reports(device_id);
CREATE INDEX idx_status_reports_reported_at ON status_reports(reported_at DESC);

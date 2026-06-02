-- V1: Create devices table
CREATE TABLE devices (
    id          VARCHAR(36)  NOT NULL PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    device_type VARCHAR(50)  NOT NULL,
    hostname    VARCHAR(255) NOT NULL,
    location    VARCHAR(255) NOT NULL,
    registered_at TIMESTAMP  NOT NULL
);

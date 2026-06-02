package com.bcsgroup.networkmonitor.exception;

public class DuplicateHostnameException extends RuntimeException {
    public DuplicateHostnameException(String hostname) {
        super("A device with hostname '" + hostname + "' is already registered");
    }
}

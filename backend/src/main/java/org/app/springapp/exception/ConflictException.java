package org.app.springapp.exception;

public class ConflictException extends ApiException {
    public ConflictException(String message) {
        super(message);
    }
}

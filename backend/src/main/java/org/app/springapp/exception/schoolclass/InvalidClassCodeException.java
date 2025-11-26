package org.app.springapp.exception.schoolclass;

public class InvalidClassCodeException extends RuntimeException {
    public InvalidClassCodeException(String message) {
        super(message);
    }
}

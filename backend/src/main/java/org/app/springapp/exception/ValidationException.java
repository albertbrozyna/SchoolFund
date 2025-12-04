package org.app.springapp.exception;

public class ValidationException extends ApiException {
    public ValidationException(String message) {
        super(message);
    }
}

package org.app.springapp.exception;

public class ChildAlreadyExistsException extends RuntimeException {
    public ChildAlreadyExistsException(String message) {
        super(message);
    }
}

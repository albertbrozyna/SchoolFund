package org.app.springapp.exception.child;

public class ChildAlreadyExistsException extends RuntimeException {
    public ChildAlreadyExistsException(String message) {
        super(message);
    }
}

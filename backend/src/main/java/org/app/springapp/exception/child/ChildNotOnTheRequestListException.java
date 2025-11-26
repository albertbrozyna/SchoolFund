package org.app.springapp.exception.child;

public class ChildNotOnTheRequestListException extends RuntimeException {
    public ChildNotOnTheRequestListException(String message) {
        super(message);
    }
}

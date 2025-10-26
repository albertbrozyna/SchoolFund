package org.app.springapp.exception;

public class UserIsNotClient extends RuntimeException {
    public UserIsNotClient(String message) {
        super(message);
    }
}

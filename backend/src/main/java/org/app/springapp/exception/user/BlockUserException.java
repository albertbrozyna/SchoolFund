package org.app.springapp.exception.user;

public class BlockUserException extends RuntimeException {
    public BlockUserException(String message) {
        super(message);
    }
}

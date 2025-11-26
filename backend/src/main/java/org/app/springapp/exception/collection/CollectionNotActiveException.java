package org.app.springapp.exception.collection;

public class CollectionNotActiveException extends RuntimeException {
    public CollectionNotActiveException(String message) {
        super(message);
    }
}

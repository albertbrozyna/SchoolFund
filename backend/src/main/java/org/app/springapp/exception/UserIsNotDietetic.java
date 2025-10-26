package org.app.springapp.exception;

public class UserIsNotDietetic extends RuntimeException {
    public UserIsNotDietetic(String message) {
        super(message);
    }
}

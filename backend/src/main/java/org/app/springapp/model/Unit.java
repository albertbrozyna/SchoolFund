package org.app.springapp.model;

import lombok.Getter;

@Getter
public enum Unit {
    GRAM("g"),
    KILOGRAM("kg"),
    MILLILITERS("ml"),
    LITERS("l");

    private final String label;

    Unit(String label) {
        this.label = label;
    }

}
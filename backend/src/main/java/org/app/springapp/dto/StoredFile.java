package org.app.springapp.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class StoredFile {
    private final String storedName;
    private final String url;
    private final long size;
    private final String contentType;
    private final String originalName;
}
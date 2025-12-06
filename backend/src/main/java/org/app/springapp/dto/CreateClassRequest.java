package org.app.springapp.dto;

import lombok.Data;

@Data
public class CreateClassRequest {
    private String name;
    private String treasurerId;
}
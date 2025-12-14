package org.app.springapp.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class ParentUpdateRequest {
    private String name;
    private String email;
    private String phone;
    private LocalDate dateOfBirth;
    private String avatar;
}
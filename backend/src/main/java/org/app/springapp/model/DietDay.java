package org.app.springapp.model;

import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

@Builder
@RequiredArgsConstructor
@AllArgsConstructor
@Data
public class DietDay {
    // String key represents hour here
    private Map<String, Recipe> recipes;
}

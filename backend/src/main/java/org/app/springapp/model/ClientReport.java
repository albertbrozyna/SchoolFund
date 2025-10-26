package org.app.springapp.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import javax.annotation.processing.Generated;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data
@Document(collection = "reports")
public class ClientReport {
    @Id
    private String id;
    private String clientId;
    private LocalDateTime date;
    private double weightKg;
    private double waistCm;
    private double hipsCm;
    private double thighCm;
    private double armCm;
    private double bellyCm;
    // Description how client feels on diet
    private String dietMood;
    private List<String> photoUrls;
}

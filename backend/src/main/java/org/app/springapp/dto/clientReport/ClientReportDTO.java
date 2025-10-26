package org.app.springapp.dto.clientReport;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record ClientReportDTO(
        String id,
        String clientId,
        LocalDateTime date,
        double weightKg,
        double waistCm,
        double hipsCm,
        double thighCm,
        double armCm,
        double bellyCm,
        // Description how client feels on diet
        String dietMood,
        List<String> photoUrls
) {
}

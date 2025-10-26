package org.app.springapp.dto.diet;

import lombok.Builder;
import org.springframework.web.bind.annotation.RequestParam;

@Builder
public record AssignDietDTO(
         String dietitianId,
         String clientId,
         String dietId,
         String startDate
) {
}

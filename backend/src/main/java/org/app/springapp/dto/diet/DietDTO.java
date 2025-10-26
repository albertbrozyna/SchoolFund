package org.app.springapp.dto.diet;

import lombok.Builder;

import java.util.List;

@Builder
public record DietDTO(
        String id,
        // Diet is private or public
        Boolean privateDiet,
        String name,
        String description,
        String purpose,
        // Author of diet
        String dietitianId,

        float totalKcal,
        float totalProtein,
        float totalFats,
        float totalCarbs,
        List<DietDay> days
) {
}

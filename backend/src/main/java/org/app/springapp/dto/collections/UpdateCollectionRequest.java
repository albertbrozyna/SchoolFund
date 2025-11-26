package org.app.springapp.dto.collections;

import java.math.BigDecimal;
import java.time.LocalDate;

public record UpdateCollectionRequest(
        String name,
        String description,
        BigDecimal targetAmount,
        LocalDate endDate
) {}
package org.app.springapp.dto.collections;

import java.math.BigDecimal;
import java.time.LocalDate;

public record CreateCollectionRequest(
        String name,
        String description,
        String classId,
        BigDecimal amountPerChild,
        LocalDate endDate
) {}
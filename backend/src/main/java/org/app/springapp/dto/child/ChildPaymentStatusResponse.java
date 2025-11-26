package org.app.springapp.dto.child;

public record ChildPaymentStatusResponse(
        String parentFirstName,
        String parentLastName,
        String childFirstName,
        String childLastName,
        double payedAmount,
        double totalToPay
) {
}

package org.app.springapp.service;

import org.app.springapp.entity.*;
import java.util.*;

public interface PaymentService {
    List<Payment> getAll();
    Payment save(Payment p);
    Payment addPayment(Payment payment);
    List<Payment> getPaymentsForCollection(String collectionId);
}

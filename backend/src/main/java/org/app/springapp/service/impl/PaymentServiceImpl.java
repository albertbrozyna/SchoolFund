package org.app.springapp.service.impl;

import org.app.springapp.entity.*;
import org.app.springapp.repository.*;
import org.app.springapp.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {
    private final PaymentRepository repo;

    @Override
    public List<Payment> getAll() {
        return repo.findAll();
    }

    @Override
    public Payment save(Payment p) {
        return repo.save(p);
    }

    @Override
    public Payment addPayment(Payment p) {
        if (p.getId() == null)
            p.setId(UUID.randomUUID().toString());

        p.setCreatedAt(LocalDateTime.now());
        return repo.save(p);
    }

    @Override
    public List<Payment> getPaymentsForCollection(String collectionId) {
        return repo.findByCollectionId(collectionId);
    }
}

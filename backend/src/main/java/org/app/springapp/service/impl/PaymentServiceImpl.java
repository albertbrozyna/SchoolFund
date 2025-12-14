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
    private final PaymentRepository depoRepo;
    private final WithdrawalRepository withRepo;

    @Override
    public List getAll() {
        List list = withRepo.findAll();
        list.addAll(depoRepo.findAll());
        return list;
    }

    @Override
    public Payment save(Payment p) {
        return depoRepo.save(p);
    }

    @Override
    public Payment addPayment(Payment p) {
        if (p.getId() == null)
            p.setId(UUID.randomUUID().toString());

        p.setCreatedAt(LocalDateTime.now());
        return depoRepo.save(p);
    }

    @Override
    public List getPaymentsForCollection(String collectionId) {
        List list = withRepo.findByCollectionId(collectionId);
        list.addAll(depoRepo.findByCollectionId(collectionId));
        return list;

    }
}

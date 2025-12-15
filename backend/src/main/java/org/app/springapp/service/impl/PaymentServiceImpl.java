package org.app.springapp.service.impl;

import org.app.springapp.entity.*;
import org.app.springapp.repository.*;
import org.app.springapp.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {
    private final PaymentRepository depoRepo;
    private final ParentRepository parentRepository;
    private final WithdrawalRepository withRepo;
    private  final  ParentService service;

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
    @Transactional
    public Payment addPayment(Payment p) {
        if (p.getId() == null)
            p.setId(UUID.randomUUID().toString());

        service.withdraw(p.getPaidByParentId(),p.getAmount());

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

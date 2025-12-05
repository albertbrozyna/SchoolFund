package org.app.springapp.service.impl;

import org.app.springapp.entity.*;
import org.app.springapp.exception.NotFoundException;
import org.app.springapp.repository.*;
import org.app.springapp.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ParentServiceImpl implements ParentService {
    private final ParentRepository repo;

    @Override
    public List<Parent> getAll() {
        return repo.findAll();
    }

    @Override
    public Parent getById(String id) {
        return repo.findById(id)
            .orElseThrow(() -> new NotFoundException("Parent not found: " + id));
    }

    @Override
    public Parent getByEmail(String email) {
        return repo.findByEmail(email)
            .orElseThrow(() -> new NotFoundException("Parent not found with email: " + email));
    }

    @Override
    public Parent save(Parent parent) {
        return repo.save(parent);
    }

    @Override
    public void delete(String id) {
        repo.deleteById(id);
    }

    @Override
    public Parent blockParent(String id, boolean block) {
        Parent p = getById(id);
        p.setIsBlocked(block);
        return repo.save(p);
    }

    @Override
    public Parent deposit(String parentId, double amount) {
        Parent parent = repo.findById(parentId)
                .orElseThrow(() -> new RuntimeException("Parent not found"));

        if (amount <= 0) {
            throw new IllegalArgumentException("Amount must be positive");
        }

        parent.setBalance(parent.getBalance() + amount);
        return repo.save(parent);
    }

    @Override
    public Parent withdraw(String parentId, double amount) {
        Parent parent = repo.findById(parentId)
                .orElseThrow(() -> new RuntimeException("Parent not found"));

        if (amount <= 0) {
            throw new IllegalArgumentException("Amount must be positive");
        }

        if (parent.getBalance() < amount) {
            throw new RuntimeException("Insufficient balance");
        }

        parent.setBalance(parent.getBalance() - amount);
        return repo.save(parent);
    }


}

package org.app.springapp.controller;

import lombok.RequiredArgsConstructor;
import org.app.springapp.entity.Parent;
import org.app.springapp.service.ParentService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/parent")
@RequiredArgsConstructor
public class ParentController {
    private final ParentService parentService;

    @GetMapping("/{id}")
    public Parent getParentById(@PathVariable String id) {
        return parentService.getById(id);
    }
}

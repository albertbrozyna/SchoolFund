package org.app.springapp.controller;

import lombok.RequiredArgsConstructor;
import org.app.springapp.model.SchoolClass;
import org.app.springapp.model.User;
import org.app.springapp.service.SchoolClassService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RequestMapping("/api/v1/class")
@RequiredArgsConstructor
@RestController
public class SchoolClassController {

    SchoolClassService schoolClassService;

//    @GetMapping("/get")
//    public ResponseEntity<User> getSchoolClass(@RequestBody String classId) {
//        SchoolClass schoolClass = schoolClassService.getSchoolClass(classId);
//        return ResponseEntity.ok(updated);
//    }



}
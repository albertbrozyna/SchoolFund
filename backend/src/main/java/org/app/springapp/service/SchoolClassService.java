package org.app.springapp.service;


import lombok.RequiredArgsConstructor;
import org.app.springapp.model.SchoolClass;
import org.app.springapp.repository.SchoolClassRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class SchoolClassService {
    private final SchoolClassRepository schoolClassRepository;


    public SchoolClass getSchoolClass(String classId){
        Optional<SchoolClass> schoolClass = schoolClassRepository.getSchoolClassByClassId(classId);
        return schoolClass.orElse(null);
    }

    public List<SchoolClass> getSchoolClasses(String classIds){
        List<SchoolClass> schoolClasses = schoolClassRepository.findAllById(classIds);
    }

}

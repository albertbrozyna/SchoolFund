package org.app.springapp.repository;

import org.app.springapp.model.SchoolClass;
import org.jetbrains.annotations.NotNull;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface SchoolClassRepository extends MongoRepository<SchoolClass, String> {

    @NotNull
    Optional<SchoolClass> getSchoolClassByClassId(@NotNull String classId);
    Optional<SchoolClass> getSchoolClassByClassCode(@NotNull String classCode);
    boolean existsSchoolClassByClassCode(String classCode);
    List<SchoolClass> findByChildrenIdsIn(Collection<List<String>> childrenIds);
    List<SchoolClass> findAllByTreasurerId(String treasurerId);

    List<SchoolClass> findDistinctByTreasurerIdOrChildrenIdsIn(String treasurerId, Collection<String> childrenIds);
}

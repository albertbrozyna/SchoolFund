package org.app.springapp.mapper;

import org.mapstruct.*;
import org.app.springapp.dto.*;
import org.app.springapp.entity.*;

@Mapper(componentModel = "spring")
public interface ChildMapper {
    ChildDTO toDTO(Child child);
    Child toEntity(ChildDTO dto);
}
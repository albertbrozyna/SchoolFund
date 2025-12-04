package org.app.springapp.mapper;

import org.mapstruct.*;
import org.app.springapp.dto.*;
import org.app.springapp.entity.*;

@Mapper(componentModel = "spring")
public interface ParentMapper {
    ParentDTO toDTO(Parent parent);
    Parent toEntity(ParentDTO dto);
}

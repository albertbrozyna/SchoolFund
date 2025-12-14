package org.app.springapp.mapper;

import org.mapstruct.*;
import org.app.springapp.dto.*;
import org.app.springapp.entity.*;

@Mapper(componentModel = "spring")
public interface CollectionMapper {
    CollectionDTO toDTO(Collection collection);
    Collection toEntity(CollectionDTO dto);
}

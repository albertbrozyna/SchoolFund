package org.app.springapp.mapper;

import org.mapstruct.*;
import org.app.springapp.dto.*;
import org.app.springapp.entity.*;

@Mapper(componentModel = "spring")
public interface ClassRoomMapper {
    ClassRoomDTO toDTO(ClassRoom classRoom);
    ClassRoom toEntity(ClassRoomDTO dto);
}

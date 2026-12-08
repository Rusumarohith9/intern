package com.internow.api.repository;

import com.internow.api.entity.StudentProject;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StudentProjectRepository extends JpaRepository<StudentProject, Long> {
    List<StudentProject> findByStudentUserId(Long studentUserId);
}

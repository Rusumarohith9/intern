package com.internow.api.repository;

import com.internow.api.entity.StudentInvite;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StudentInviteRepository extends JpaRepository<StudentInvite, Long> {
    List<StudentInvite> findByStudentUserIdOrderByCreatedAtDesc(Long studentUserId);
    List<StudentInvite> findByClientUserIdOrderByCreatedAtDesc(Long clientUserId);
    boolean existsByClientUserIdAndStudentUserIdAndStatus(Long clientUserId, Long studentUserId, String status);
}

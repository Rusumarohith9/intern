package com.internow.api.repository;

import com.internow.api.entity.SavedInternship;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface SavedInternshipRepository extends JpaRepository<SavedInternship, Long> {
    List<SavedInternship> findByStudentUserIdOrderBySavedAtDesc(Long studentUserId);
    Optional<SavedInternship> findByStudentUserIdAndPostingId(Long studentUserId, Long postingId);
}

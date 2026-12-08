package com.internow.api.repository;

import com.internow.api.entity.InternshipPosting;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InternshipPostingRepository extends JpaRepository<InternshipPosting, Long> {
    List<InternshipPosting> findByClientUserIdOrderByCreatedAtDesc(Long clientUserId);
    List<InternshipPosting> findByStatusOrderByCreatedAtDesc(String status);
}

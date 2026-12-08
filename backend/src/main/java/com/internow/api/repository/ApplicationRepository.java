package com.internow.api.repository;

import com.internow.api.entity.Application;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByStudentUserIdOrderByAppliedAtDesc(Long studentUserId);
    List<Application> findByPostingIdInOrderByAppliedAtDesc(List<Long> postingIds);
    Optional<Application> findByPostingIdAndStudentUserId(Long postingId, Long studentUserId);
    boolean existsByStudentUserIdAndPostingIdIn(Long studentUserId, List<Long> postingIds);
}

package com.internow.api.repository;

import com.internow.api.entity.Certificate;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CertificateRepository extends JpaRepository<Certificate, Long> {
    List<Certificate> findByStudentUserId(Long studentUserId);
    long countByStudentUserIdAndVerificationStatus(Long studentUserId, String verificationStatus);
}

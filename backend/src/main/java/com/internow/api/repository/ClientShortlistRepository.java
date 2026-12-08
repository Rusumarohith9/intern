package com.internow.api.repository;

import com.internow.api.entity.ClientShortlist;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ClientShortlistRepository extends JpaRepository<ClientShortlist, Long> {
    List<ClientShortlist> findByClientUserId(Long clientUserId);
    Optional<ClientShortlist> findByClientUserIdAndStudentUserId(Long clientUserId, Long studentUserId);
}

package com.internow.api.repository;

import com.internow.api.entity.ContentItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ContentItemRepository extends JpaRepository<ContentItem, Long> {
    List<ContentItem> findByStatusOrderByIdDesc(String status);
    List<ContentItem> findByTypeAndStatusOrderByIdDesc(String type, String status);
}

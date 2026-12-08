package com.internow.api.controller;

import com.internow.api.entity.Notification;
import com.internow.api.entity.UserAccount;
import com.internow.api.repository.NotificationRepository;
import com.internow.api.service.TokenService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationRepository repo;
    private final TokenService tokenService;

    public NotificationController(NotificationRepository repo, TokenService tokenService) {
        this.repo = repo;
        this.tokenService = tokenService;
    }

    @GetMapping
    public Map<String, Object> list(HttpServletRequest request) {
        UserAccount user = tokenService.requireUser(request);
        List<Notification> items = repo.findByUserIdOrderByCreatedAtDesc(user.getId());
        long unreadCount = repo.countByUserIdAndIsReadFalse(user.getId());
        return Map.of("items", items, "unreadCount", unreadCount);
    }

    @PostMapping("/{id}/read")
    public Notification markRead(@PathVariable Long id, HttpServletRequest request) {
        UserAccount user = tokenService.requireUser(request);
        Notification n = repo.findById(id).orElseThrow();
        if (n.getUserId().equals(user.getId())) {
            n.setRead(true);
            repo.save(n);
        }
        return n;
    }

    @PostMapping("/read-all")
    public Map<String, Object> markAllRead(HttpServletRequest request) {
        UserAccount user = tokenService.requireUser(request);
        List<Notification> items = repo.findByUserIdOrderByCreatedAtDesc(user.getId());
        for (Notification n : items) {
            if (!n.isRead()) {
                n.setRead(true);
                repo.save(n);
            }
        }
        return Map.of("ok", true);
    }
}

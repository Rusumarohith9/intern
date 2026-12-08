package com.internow.api.controller;

import com.internow.api.entity.*;
import com.internow.api.repository.*;
import com.internow.api.service.NotificationService;
import com.internow.api.service.TokenService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final ClientProfileRepository clientRepo;
    private final UserAccountRepository userRepo;
    private final InternshipPostingRepository postingRepo;
    private final CertificateRepository certRepo;
    private final ContentItemRepository contentRepo;
    private final NotificationService notifService;
    private final TokenService tokenService;

    public AdminController(
            ClientProfileRepository clientRepo, UserAccountRepository userRepo,
            InternshipPostingRepository postingRepo, CertificateRepository certRepo,
            ContentItemRepository contentRepo, NotificationService notifService,
            TokenService tokenService
    ) {
        this.clientRepo = clientRepo;
        this.userRepo = userRepo;
        this.postingRepo = postingRepo;
        this.certRepo = certRepo;
        this.contentRepo = contentRepo;
        this.notifService = notifService;
        this.tokenService = tokenService;
    }

    @GetMapping("/overview")
    public Map<String, Object> overview(HttpServletRequest req) {
        tokenService.requireRole(req, "ADMIN");

        List<Map<String, Object>> clients = clientRepo.findAll().stream().map(cp -> {
            UserAccount u = userRepo.findById(cp.getUserId()).orElse(null);
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("userId", cp.getUserId());
            m.put("companyName", cp.getCompanyName());
            m.put("industry", cp.getIndustry());
            m.put("website", cp.getWebsite());
            m.put("location", cp.getLocation());
            m.put("verificationStatus", cp.getVerificationStatus());
            m.put("registrationDocUrl", cp.getRegistrationDocUrl());
            m.put("contactName", u != null ? u.getFullName() : "");
            m.put("contactEmail", u != null ? u.getEmail() : "");
            return m;
        }).toList();

        List<Map<String, Object>> certs = certRepo.findAll().stream().map(c -> {
            UserAccount u = userRepo.findById(c.getStudentUserId()).orElse(null);
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", c.getId());
            m.put("studentUserId", c.getStudentUserId());
            m.put("studentName", u != null ? u.getFullName() : "Student");
            m.put("name", c.getName());
            m.put("issuer", c.getIssuer());
            m.put("issueDate", c.getIssueDate());
            m.put("fileOrVerifyUrl", c.getFileOrVerifyUrl());
            m.put("verificationStatus", c.getVerificationStatus());
            return m;
        }).toList();

        return Map.of(
                "clients", clients,
                "postings", postingRepo.findAll(),
                "certificates", certs,
                "contentItems", contentRepo.findAll()
        );
    }

    @PatchMapping("/clients/{userId}/verify")
    public ClientProfile verifyClient(@PathVariable Long userId, @RequestBody Map<String, String> body, HttpServletRequest req) {
        tokenService.requireRole(req, "ADMIN");
        ClientProfile cp = clientRepo.findByUserId(userId).orElseThrow();
        String status = body.getOrDefault("status", "VERIFIED").toUpperCase();
        cp.setVerificationStatus(status);
        cp = clientRepo.save(cp);

        notifService.notify(
                userId,
                "ADMIN_UPDATE",
                "Company Verification: " + status,
                "Your company (" + cp.getCompanyName() + ") verification status is now " + status + ".",
                "/clients"
        );
        return cp;
    }

    @PatchMapping("/postings/{id}/moderate")
    public InternshipPosting moderatePosting(@PathVariable Long id, @RequestBody Map<String, String> body, HttpServletRequest req) {
        tokenService.requireRole(req, "ADMIN");
        InternshipPosting p = postingRepo.findById(id).orElseThrow();
        String status = body.getOrDefault("status", "OPEN").toUpperCase();
        p.setStatus(status);
        p = postingRepo.save(p);

        notifService.notify(
                p.getClientUserId(),
                "ADMIN_UPDATE",
                "Posting " + status + ": " + p.getTitle(),
                "An Internow admin updated your posting '" + p.getTitle() + "' to " + status + ".",
                "/clients"
        );
        return p;
    }

    @PatchMapping("/certificates/{id}/verify")
    public Certificate verifyCertificate(@PathVariable Long id, @RequestBody Map<String, String> body, HttpServletRequest req) {
        tokenService.requireRole(req, "ADMIN");
        Certificate c = certRepo.findById(id).orElseThrow();
        String status = body.getOrDefault("status", "VERIFIED").toUpperCase();
        c.setVerificationStatus(status);
        c = certRepo.save(c);

        notifService.notify(
                c.getStudentUserId(),
                "ADMIN_UPDATE",
                "Certificate " + status + ": " + c.getName(),
                "Your certificate '" + c.getName() + "' was marked as " + status + ".",
                "/internships?tab=profile"
        );
        return c;
    }

    @PatchMapping("/content/{id}/moderate")
    public ContentItem moderateContent(@PathVariable Long id, @RequestBody Map<String, Object> body, HttpServletRequest req) {
        tokenService.requireRole(req, "ADMIN");
        ContentItem item = contentRepo.findById(id).orElseThrow();
        if (body.containsKey("status")) item.setStatus(String.valueOf(body.get("status")).toUpperCase());
        if (body.containsKey("permissionGranted")) item.setPermissionGranted(Boolean.parseBoolean(String.valueOf(body.get("permissionGranted"))));
        return contentRepo.save(item);
    }

    @PostMapping("/content")
    public ContentItem createContent(@RequestBody ContentItem item, HttpServletRequest req) {
        tokenService.requireRole(req, "ADMIN");
        item.setId(null);
        if (item.getStatus() == null || item.getStatus().isBlank()) item.setStatus("PUBLISHED");
        return contentRepo.save(item);
    }
}

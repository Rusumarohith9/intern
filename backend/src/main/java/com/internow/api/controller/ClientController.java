package com.internow.api.controller;

import com.internow.api.entity.*;
import com.internow.api.repository.*;
import com.internow.api.service.NotificationService;
import com.internow.api.service.TokenService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/clients")
public class ClientController {

    private final ClientProfileRepository clientRepo;
    private final InternshipPostingRepository postingRepo;
    private final ApplicationRepository appRepo;
    private final StudentProfileRepository studentRepo;
    private final UserAccountRepository userRepo;
    private final StudentProjectRepository projectRepo;
    private final CertificateRepository certRepo;
    private final AchievementRepository achievementRepo;
    private final ClientShortlistRepository shortlistRepo;
    private final StudentInviteRepository inviteRepo;
    private final NotificationService notifService;
    private final TokenService tokenService;

    public ClientController(
            ClientProfileRepository clientRepo, InternshipPostingRepository postingRepo,
            ApplicationRepository appRepo, StudentProfileRepository studentRepo,
            UserAccountRepository userRepo, StudentProjectRepository projectRepo,
            CertificateRepository certRepo, AchievementRepository achievementRepo,
            ClientShortlistRepository shortlistRepo, StudentInviteRepository inviteRepo,
            NotificationService notifService, TokenService tokenService
    ) {
        this.clientRepo = clientRepo;
        this.postingRepo = postingRepo;
        this.appRepo = appRepo;
        this.studentRepo = studentRepo;
        this.userRepo = userRepo;
        this.projectRepo = projectRepo;
        this.certRepo = certRepo;
        this.achievementRepo = achievementRepo;
        this.shortlistRepo = shortlistRepo;
        this.inviteRepo = inviteRepo;
        this.notifService = notifService;
        this.tokenService = tokenService;
    }

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard(HttpServletRequest req) {
        UserAccount client = tokenService.requireRole(req, "CLIENT", "ADMIN");
        ClientProfile cp = clientRepo.findByUserId(client.getId()).orElse(null);
        List<InternshipPosting> postings = postingRepo.findByClientUserIdOrderByCreatedAtDesc(client.getId());
        List<Long> postingIds = postings.stream().map(InternshipPosting::getId).toList();
        List<Application> apps = postingIds.isEmpty() ? List.of() : appRepo.findByPostingIdInOrderByAppliedAtDesc(postingIds);

        long activePostings = postings.stream().filter(p -> "OPEN".equals(p.getStatus())).count();
        long newApplicants = apps.stream().filter(a -> "APPLIED".equals(a.getStatus())).count();
        long shortlisted = apps.stream().filter(a -> "SHORTLISTED".equals(a.getStatus())).count()
                + shortlistRepo.findByClientUserId(client.getId()).size();
        long scheduledInterviews = apps.stream().filter(a -> "INTERVIEW".equals(a.getStatus())).count();

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("clientProfile", cp);
        res.put("kpis", Map.of(
                "activePostings", activePostings,
                "newApplicants", newApplicants,
                "shortlistedStudents", shortlisted,
                "scheduledInterviews", scheduledInterviews
        ));
        return res;
    }

    @GetMapping("/postings")
    public List<InternshipPosting> myPostings(HttpServletRequest req) {
        UserAccount client = tokenService.requireRole(req, "CLIENT", "ADMIN");
        return postingRepo.findByClientUserIdOrderByCreatedAtDesc(client.getId());
    }

    @PostMapping("/postings")
    public InternshipPosting createPosting(@RequestBody InternshipPosting posting, HttpServletRequest req) {
        UserAccount client = tokenService.requireRole(req, "CLIENT", "ADMIN");
        ClientProfile cp = clientRepo.findByUserId(client.getId()).orElse(null);
        posting.setId(null);
        posting.setClientUserId(client.getId());
        posting.setCompanyName(cp != null ? cp.getCompanyName() : client.getFullName());
        if (posting.getStatus() == null || posting.getStatus().isBlank()) {
            posting.setStatus("UNDER_REVIEW");
        }
        // Prevent clients from bypassing admin review directly to OPEN
        if ("OPEN".equalsIgnoreCase(posting.getStatus()) && !"ADMIN".equals(client.getRole())) {
            posting.setStatus("UNDER_REVIEW");
        }
        if (posting.getStipendNumeric() == null && posting.getStipend() != null) {
            String digits = posting.getStipend().replaceAll("[^0-9]", "");
            if (!digits.isBlank()) {
                try { posting.setStipendNumeric(Integer.parseInt(digits)); } catch (Exception ignored) {}
            }
        }
        return postingRepo.save(posting);
    }

    @PatchMapping("/postings/{id}/status")
    public InternshipPosting updatePostingStatus(@PathVariable Long id, @RequestBody Map<String, String> body, HttpServletRequest req) {
        UserAccount client = tokenService.requireRole(req, "CLIENT", "ADMIN");
        InternshipPosting p = postingRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Posting not found"));
        if (!p.getClientUserId().equals(client.getId()) && !"ADMIN".equals(client.getRole())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not your posting");
        }
        String target = body.getOrDefault("status", "DRAFT").toUpperCase();
        if (target.equals("OPEN") && !"ADMIN".equals(client.getRole())) {
            target = "UNDER_REVIEW";
        }
        p.setStatus(target);
        return postingRepo.save(p);
    }

    @GetMapping("/applicants")
    public List<Map<String, Object>> applicants(HttpServletRequest req) {
        UserAccount client = tokenService.requireRole(req, "CLIENT", "ADMIN");
        List<InternshipPosting> postings = postingRepo.findByClientUserIdOrderByCreatedAtDesc(client.getId());
        Map<Long, InternshipPosting> postingMap = postings.stream().collect(Collectors.toMap(InternshipPosting::getId, p -> p));
        if (postings.isEmpty()) return List.of();

        List<Application> apps = appRepo.findByPostingIdInOrderByAppliedAtDesc(new ArrayList<>(postingMap.keySet()));
        return apps.stream().map(a -> {
            UserAccount student = userRepo.findById(a.getStudentUserId()).orElse(null);
            StudentProfile sp = studentRepo.findByUserId(a.getStudentUserId()).orElse(null);
            InternshipPosting p = postingMap.get(a.getPostingId());
            long verifiedCerts = certRepo.countByStudentUserIdAndVerificationStatus(a.getStudentUserId(), "VERIFIED");

            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", a.getId());
            m.put("postingId", a.getPostingId());
            m.put("postingTitle", p != null ? p.getTitle() : "");
            m.put("studentUserId", a.getStudentUserId());
            m.put("studentName", student != null ? student.getFullName() : "Student");
            m.put("avatarUrl", student != null ? student.getAvatarUrl() : "");
            // Contact unlocked because student applied
            m.put("email", student != null ? student.getEmail() : "");
            m.put("phone", student != null ? student.getPhone() : "");
            m.put("college", sp != null ? sp.getCollege() : "");
            m.put("skills", sp != null ? sp.getSkills() : "");
            m.put("verifiedCertCount", verifiedCerts);
            m.put("status", a.getStatus());
            m.put("coverNote", a.getCoverNote());
            m.put("interviewAt", a.getInterviewAt());
            m.put("interviewLink", a.getInterviewLink());
            m.put("appliedAt", a.getAppliedAt());
            return m;
        }).toList();
    }

    @PatchMapping("/applicants/{id}/status")
    public Application updateApplicantStatus(@PathVariable Long id, @RequestBody Map<String, String> body, HttpServletRequest req) {
        UserAccount client = tokenService.requireRole(req, "CLIENT", "ADMIN");
        Application app = appRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found"));
        InternshipPosting p = postingRepo.findById(app.getPostingId()).orElseThrow();
        if (!p.getClientUserId().equals(client.getId()) && !"ADMIN".equals(client.getRole())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not authorized");
        }
        String nextStatus = body.getOrDefault("status", app.getStatus()).toUpperCase();
        app.setStatus(nextStatus);
        if (body.containsKey("interviewAt")) app.setInterviewAt(body.get("interviewAt"));
        if (body.containsKey("interviewLink")) app.setInterviewLink(body.get("interviewLink"));
        app.setUpdatedAt(Instant.now());
        app = appRepo.save(app);

        notifService.notify(
                app.getStudentUserId(),
                "STATUS_CHANGE",
                "Application Update: " + nextStatus,
                p.getCompanyName() + " updated your application for " + p.getTitle() + " to " + nextStatus
                        + (app.getInterviewAt() != null && !app.getInterviewAt().isBlank() ? " (" + app.getInterviewAt() + ")" : ""),
                "/internships?tab=internships"
        );
        return app;
    }

    @GetMapping("/talent")
    public List<Map<String, Object>> talentDirectory(
            @RequestParam(required = false) String skill,
            @RequestParam(required = false) String availability,
            @RequestParam(required = false) String college,
            @RequestParam(required = false) Integer minCerts,
            HttpServletRequest req
    ) {
        UserAccount client = tokenService.requireRole(req, "CLIENT", "ADMIN");
        List<Long> clientPostingIds = postingRepo.findByClientUserIdOrderByCreatedAtDesc(client.getId())
                .stream().map(InternshipPosting::getId).toList();
        Set<Long> shortlistedIds = shortlistRepo.findByClientUserId(client.getId())
                .stream().map(ClientShortlist::getStudentUserId).collect(Collectors.toSet());

        return studentRepo.findByShowInCarouselTrue().stream()
                .filter(sp -> skill == null || skill.isBlank() ||
                        (sp.getSkills() != null && sp.getSkills().toLowerCase().contains(skill.toLowerCase())))
                .filter(sp -> availability == null || availability.isBlank() || availability.equalsIgnoreCase("ALL") ||
                        (sp.getAvailability() != null && sp.getAvailability().equalsIgnoreCase(availability)))
                .filter(sp -> college == null || college.isBlank() ||
                        (sp.getCollege() != null && sp.getCollege().toLowerCase().contains(college.toLowerCase())))
                .map(sp -> {
                    UserAccount u = userRepo.findById(sp.getUserId()).orElse(null);
                    long verifiedCerts = certRepo.countByStudentUserIdAndVerificationStatus(sp.getUserId(), "VERIFIED");
                    if (minCerts != null && verifiedCerts < minCerts) return null;

                    boolean contactUnlocked = hasContactAccess(client.getId(), clientPostingIds, sp.getUserId());
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("studentUserId", sp.getUserId());
                    m.put("fullName", u != null ? u.getFullName() : "Student");
                    m.put("avatarUrl", u != null ? u.getAvatarUrl() : "");
                    m.put("headline", sp.getHeadline());
                    m.put("college", sp.getCollege());
                    m.put("degree", sp.getDegree());
                    m.put("skills", sp.getSkills());
                    m.put("availability", sp.getAvailability());
                    m.put("location", sp.getLocation());
                    m.put("verifiedCertCount", verifiedCerts);
                    m.put("shortlisted", shortlistedIds.contains(sp.getUserId()));
                    m.put("contactUnlocked", contactUnlocked);
                    m.put("email", contactUnlocked && u != null ? u.getEmail() : null);
                    m.put("phone", contactUnlocked && u != null ? u.getPhone() : null);
                    return m;
                })
                .filter(Objects::nonNull)
                .toList();
    }

    @GetMapping("/talent/{studentUserId}")
    public Map<String, Object> talentDetail(@PathVariable Long studentUserId, HttpServletRequest req) {
        UserAccount client = tokenService.requireRole(req, "CLIENT", "ADMIN");
        UserAccount u = userRepo.findById(studentUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));
        StudentProfile sp = studentRepo.findByUserId(studentUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Profile not found"));

        List<Long> clientPostingIds = postingRepo.findByClientUserIdOrderByCreatedAtDesc(client.getId())
                .stream().map(InternshipPosting::getId).toList();
        boolean contactUnlocked = hasContactAccess(client.getId(), clientPostingIds, studentUserId);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("studentUserId", u.getId());
        res.put("fullName", u.getFullName());
        res.put("avatarUrl", u.getAvatarUrl());
        res.put("contactUnlocked", contactUnlocked);
        res.put("email", contactUnlocked ? u.getEmail() : null);
        res.put("phone", contactUnlocked ? u.getPhone() : null);
        res.put("profile", sp);
        res.put("projects", projectRepo.findByStudentUserId(studentUserId));
        res.put("certificates", certRepo.findByStudentUserId(studentUserId));
        res.put("achievements", achievementRepo.findByStudentUserId(studentUserId));
        return res;
    }

    @PostMapping("/shortlist/{studentUserId}")
    public Map<String, Object> toggleShortlist(@PathVariable Long studentUserId, HttpServletRequest req) {
        UserAccount client = tokenService.requireRole(req, "CLIENT", "ADMIN");
        Optional<ClientShortlist> existing = shortlistRepo.findByClientUserIdAndStudentUserId(client.getId(), studentUserId);
        if (existing.isPresent()) {
            shortlistRepo.delete(existing.get());
            return Map.of("shortlisted", false);
        } else {
            ClientShortlist cs = new ClientShortlist();
            cs.setClientUserId(client.getId());
            cs.setStudentUserId(studentUserId);
            shortlistRepo.save(cs);
            return Map.of("shortlisted", true);
        }
    }

    @PostMapping("/invite")
    public StudentInvite sendInvite(@RequestBody Map<String, Object> body, HttpServletRequest req) {
        UserAccount client = tokenService.requireRole(req, "CLIENT", "ADMIN");
        Long studentUserId = Long.valueOf(String.valueOf(body.get("studentUserId")));
        Long postingId = Long.valueOf(String.valueOf(body.get("postingId")));
        String message = String.valueOf(body.getOrDefault("message", "We would love to invite you to apply for this internship."));

        InternshipPosting p = postingRepo.findById(postingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Posting not found"));

        StudentInvite inv = new StudentInvite();
        inv.setClientUserId(client.getId());
        inv.setPostingId(postingId);
        inv.setStudentUserId(studentUserId);
        inv.setMessage(message);
        inv.setStatus("PENDING");
        inv = inviteRepo.save(inv);

        notifService.notify(
                studentUserId,
                "INVITE",
                "Internship Invite from " + p.getCompanyName(),
                p.getCompanyName() + " invited you to apply for " + p.getTitle() + ".",
                "/internships?tab=internships"
        );
        return inv;
    }

    private boolean hasContactAccess(Long clientUserId, List<Long> clientPostingIds, Long studentUserId) {
        boolean applied = !clientPostingIds.isEmpty() && appRepo.existsByStudentUserIdAndPostingIdIn(studentUserId, clientPostingIds);
        boolean acceptedInvite = inviteRepo.existsByClientUserIdAndStudentUserIdAndStatus(clientUserId, studentUserId, "ACCEPTED");
        return applied || acceptedInvite;
    }
}

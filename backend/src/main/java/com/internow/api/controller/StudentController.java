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
@RequestMapping("/api")
public class StudentController {

    private final InternshipPostingRepository postingRepo;
    private final ClientProfileRepository clientRepo;
    private final ApplicationRepository appRepo;
    private final SavedInternshipRepository savedRepo;
    private final StudentInviteRepository inviteRepo;
    private final StudentProfileRepository studentRepo;
    private final StudentProjectRepository projectRepo;
    private final CertificateRepository certRepo;
    private final AchievementRepository achievementRepo;
    private final UserAccountRepository userRepo;
    private final NotificationService notifService;
    private final TokenService tokenService;

    public StudentController(
            InternshipPostingRepository postingRepo, ClientProfileRepository clientRepo,
            ApplicationRepository appRepo, SavedInternshipRepository savedRepo,
            StudentInviteRepository inviteRepo, StudentProfileRepository studentRepo,
            StudentProjectRepository projectRepo, CertificateRepository certRepo,
            AchievementRepository achievementRepo, UserAccountRepository userRepo,
            NotificationService notifService, TokenService tokenService
    ) {
        this.postingRepo = postingRepo;
        this.clientRepo = clientRepo;
        this.appRepo = appRepo;
        this.savedRepo = savedRepo;
        this.inviteRepo = inviteRepo;
        this.studentRepo = studentRepo;
        this.projectRepo = projectRepo;
        this.certRepo = certRepo;
        this.achievementRepo = achievementRepo;
        this.userRepo = userRepo;
        this.notifService = notifService;
        this.tokenService = tokenService;
    }

    @GetMapping("/internships")
    public List<Map<String, Object>> listInternships(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String skill,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String workMode,
            @RequestParam(required = false) String duration,
            @RequestParam(required = false) Integer minStipend
    ) {
        List<InternshipPosting> open = postingRepo.findByStatusOrderByCreatedAtDesc("OPEN");
        Map<Long, ClientProfile> clientMap = clientRepo.findAll().stream()
                .collect(Collectors.toMap(ClientProfile::getUserId, c -> c, (a, b) -> a));

        return open.stream()
                .filter(p -> {
                    ClientProfile cp = clientMap.get(p.getClientUserId());
                    return cp != null && "VERIFIED".equals(cp.getVerificationStatus());
                })
                .filter(p -> q == null || q.isBlank() ||
                        (p.getTitle() + " " + p.getCompanyName() + " " + p.getSkills() + " " + p.getDescription())
                                .toLowerCase().contains(q.toLowerCase()))
                .filter(p -> skill == null || skill.isBlank() ||
                        (p.getSkills() != null && p.getSkills().toLowerCase().contains(skill.toLowerCase())))
                .filter(p -> location == null || location.isBlank() ||
                        (p.getLocation() != null && p.getLocation().toLowerCase().contains(location.toLowerCase())))
                .filter(p -> workMode == null || workMode.isBlank() || workMode.equalsIgnoreCase("ALL") ||
                        workMode.equalsIgnoreCase(p.getWorkMode()))
                .filter(p -> duration == null || duration.isBlank() || duration.equalsIgnoreCase("ALL") ||
                        (p.getDuration() != null && p.getDuration().toLowerCase().contains(duration.toLowerCase())))
                .filter(p -> minStipend == null || (p.getStipendNumeric() != null && p.getStipendNumeric() >= minStipend))
                .map(p -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", p.getId());
                    m.put("clientUserId", p.getClientUserId());
                    m.put("companyName", p.getCompanyName());
                    m.put("companyVerified", true);
                    m.put("title", p.getTitle());
                    m.put("description", p.getDescription());
                    m.put("skills", p.getSkills());
                    m.put("duration", p.getDuration());
                    m.put("workMode", p.getWorkMode());
                    m.put("location", p.getLocation());
                    m.put("stipend", p.getStipend());
                    m.put("stipendNumeric", p.getStipendNumeric());
                    m.put("openings", p.getOpenings());
                    m.put("eligibility", p.getEligibility());
                    m.put("deadline", p.getDeadline());
                    m.put("status", p.getStatus());
                    return m;
                })
                .toList();
    }

    @PostMapping("/internships/{id}/apply")
    public Application apply(@PathVariable Long id, @RequestBody(required = false) Map<String, String> body, HttpServletRequest req) {
        UserAccount student = tokenService.requireRole(req, "STUDENT");
        InternshipPosting posting = postingRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Posting not found"));
        if (!"OPEN".equals(posting.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Posting is not open for applications");
        }
        if (appRepo.findByPostingIdAndStudentUserId(id, student.getId()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You have already applied to this internship");
        }
        Application app = new Application();
        app.setPostingId(id);
        app.setStudentUserId(student.getId());
        app.setStatus("APPLIED");
        app.setCoverNote(body != null ? body.getOrDefault("coverNote", "") : "");
        app = appRepo.save(app);

        notifService.notify(
                posting.getClientUserId(),
                "NEW_APPLICANT",
                "New Applicant: " + student.getFullName(),
                student.getFullName() + " applied for " + posting.getTitle() + ".",
                "/clients"
        );
        return app;
    }

    @PostMapping("/internships/{id}/save")
    public Map<String, Object> toggleSave(@PathVariable Long id, HttpServletRequest req) {
        UserAccount student = tokenService.requireRole(req, "STUDENT");
        Optional<SavedInternship> existing = savedRepo.findByStudentUserIdAndPostingId(student.getId(), id);
        if (existing.isPresent()) {
            savedRepo.delete(existing.get());
            return Map.of("saved", false);
        } else {
            SavedInternship s = new SavedInternship();
            s.setStudentUserId(student.getId());
            s.setPostingId(id);
            savedRepo.save(s);
            return Map.of("saved", true);
        }
    }

    @GetMapping("/student/saved")
    public List<Long> savedIds(HttpServletRequest req) {
        UserAccount student = tokenService.requireRole(req, "STUDENT");
        return savedRepo.findByStudentUserIdOrderBySavedAtDesc(student.getId())
                .stream().map(SavedInternship::getPostingId).toList();
    }

    @GetMapping("/student/applications")
    public List<Map<String, Object>> myApplications(HttpServletRequest req) {
        UserAccount student = tokenService.requireRole(req, "STUDENT");
        List<Application> apps = appRepo.findByStudentUserIdOrderByAppliedAtDesc(student.getId());
        Map<Long, InternshipPosting> postingMap = postingRepo.findAll().stream()
                .collect(Collectors.toMap(InternshipPosting::getId, p -> p));
        return apps.stream().map(a -> {
            InternshipPosting p = postingMap.get(a.getPostingId());
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", a.getId());
            m.put("postingId", a.getPostingId());
            m.put("status", a.getStatus());
            m.put("coverNote", a.getCoverNote());
            m.put("interviewAt", a.getInterviewAt());
            m.put("interviewLink", a.getInterviewLink());
            m.put("appliedAt", a.getAppliedAt());
            if (p != null) {
                m.put("title", p.getTitle());
                m.put("companyName", p.getCompanyName());
                m.put("location", p.getLocation());
                m.put("workMode", p.getWorkMode());
                m.put("stipend", p.getStipend());
            }
            return m;
        }).toList();
    }

    @GetMapping("/student/invites")
    public List<Map<String, Object>> myInvites(HttpServletRequest req) {
        UserAccount student = tokenService.requireRole(req, "STUDENT");
        List<StudentInvite> invites = inviteRepo.findByStudentUserIdOrderByCreatedAtDesc(student.getId());
        Map<Long, InternshipPosting> postingMap = postingRepo.findAll().stream()
                .collect(Collectors.toMap(InternshipPosting::getId, p -> p));
        Map<Long, ClientProfile> clientMap = clientRepo.findAll().stream()
                .collect(Collectors.toMap(ClientProfile::getUserId, c -> c, (a, b) -> a));
        return invites.stream().map(inv -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", inv.getId());
            m.put("postingId", inv.getPostingId());
            m.put("message", inv.getMessage());
            m.put("status", inv.getStatus());
            m.put("createdAt", inv.getCreatedAt());
            InternshipPosting p = postingMap.get(inv.getPostingId());
            ClientProfile cp = clientMap.get(inv.getClientUserId());
            m.put("postingTitle", p != null ? p.getTitle() : "Internship Role");
            m.put("companyName", cp != null ? cp.getCompanyName() : "Verified Company");
            m.put("stipend", p != null ? p.getStipend() : "");
            return m;
        }).toList();
    }

    @PostMapping("/student/invites/{id}/respond")
    public StudentInvite respondInvite(@PathVariable Long id, @RequestBody Map<String, String> body, HttpServletRequest req) {
        UserAccount student = tokenService.requireRole(req, "STUDENT");
        StudentInvite inv = inviteRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invite not found"));
        if (!inv.getStudentUserId().equals(student.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not your invite");
        }
        String status = body.getOrDefault("status", "ACCEPTED").toUpperCase();
        if (!status.equals("ACCEPTED") && !status.equals("DECLINED")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid response status");
        }
        inv.setStatus(status);
        inv = inviteRepo.save(inv);

        notifService.notify(
                inv.getClientUserId(),
                "INVITE",
                "Invite " + (status.equals("ACCEPTED") ? "Accepted" : "Declined") + ": " + student.getFullName(),
                student.getFullName() + " " + status.toLowerCase() + " your internship invite."
                        + (status.equals("ACCEPTED") ? " Contact details are now unlocked." : ""),
                "/clients"
        );
        return inv;
    }

    @GetMapping("/student/profile")
    public Map<String, Object> getProfile(HttpServletRequest req) {
        UserAccount user = tokenService.requireRole(req, "STUDENT");
        StudentProfile sp = studentRepo.findByUserId(user.getId()).orElseGet(() -> {
            StudentProfile created = new StudentProfile();
            created.setUserId(user.getId());
            return studentRepo.save(created);
        });
        List<StudentProject> projects = projectRepo.findByStudentUserId(user.getId());
        List<Certificate> certs = certRepo.findByStudentUserId(user.getId());
        List<Achievement> achievements = achievementRepo.findByStudentUserId(user.getId());

        int completion = calculateCompletion(user, sp, projects, certs, achievements);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("user", Map.of(
                "id", user.getId(),
                "fullName", user.getFullName(),
                "email", user.getEmail(),
                "phone", user.getPhone() == null ? "" : user.getPhone(),
                "avatarUrl", user.getAvatarUrl() == null ? "" : user.getAvatarUrl()
        ));
        res.put("profile", sp);
        res.put("projects", projects);
        res.put("certificates", certs);
        res.put("achievements", achievements);
        res.put("completionPercent", completion);
        return res;
    }

    @PutMapping("/student/profile")
    public Map<String, Object> updateProfile(@RequestBody Map<String, Object> body, HttpServletRequest req) {
        UserAccount user = tokenService.requireRole(req, "STUDENT");
        StudentProfile sp = studentRepo.findByUserId(user.getId()).orElseGet(() -> {
            StudentProfile created = new StudentProfile();
            created.setUserId(user.getId());
            return created;
        });

        if (body.containsKey("fullName")) user.setFullName(String.valueOf(body.get("fullName")));
        if (body.containsKey("phone")) user.setPhone(String.valueOf(body.get("phone")));
        userRepo.save(user);

        if (body.containsKey("headline")) sp.setHeadline(String.valueOf(body.get("headline")));
        if (body.containsKey("college")) sp.setCollege(String.valueOf(body.get("college")));
        if (body.containsKey("degree")) sp.setDegree(String.valueOf(body.get("degree")));
        if (body.containsKey("graduationYear")) sp.setGraduationYear(String.valueOf(body.get("graduationYear")));
        if (body.containsKey("gpa")) sp.setGpa(String.valueOf(body.get("gpa")));
        if (body.containsKey("bio")) sp.setBio(String.valueOf(body.get("bio")));
        if (body.containsKey("availability")) sp.setAvailability(String.valueOf(body.get("availability")));
        if (body.containsKey("location")) sp.setLocation(String.valueOf(body.get("location")));
        if (body.containsKey("skills")) sp.setSkills(String.valueOf(body.get("skills")));
        if (body.containsKey("resumeUrl")) sp.setResumeUrl(String.valueOf(body.get("resumeUrl")));
        if (body.containsKey("resumeName")) sp.setResumeName(String.valueOf(body.get("resumeName")));
        if (body.containsKey("showInCarousel")) sp.setShowInCarousel(Boolean.parseBoolean(String.valueOf(body.get("showInCarousel"))));

        studentRepo.save(sp);
        return getProfile(req);
    }

    @PostMapping("/student/projects")
    public StudentProject addProject(@RequestBody StudentProject project, HttpServletRequest req) {
        UserAccount user = tokenService.requireRole(req, "STUDENT");
        project.setId(null);
        project.setStudentUserId(user.getId());
        return projectRepo.save(project);
    }

    @DeleteMapping("/student/projects/{id}")
    public Map<String, Object> deleteProject(@PathVariable Long id, HttpServletRequest req) {
        UserAccount user = tokenService.requireRole(req, "STUDENT");
        projectRepo.findById(id).ifPresent(p -> {
            if (p.getStudentUserId().equals(user.getId())) projectRepo.delete(p);
        });
        return Map.of("ok", true);
    }

    @PostMapping("/student/certificates")
    public Certificate addCertificate(@RequestBody Certificate cert, HttpServletRequest req) {
        UserAccount user = tokenService.requireRole(req, "STUDENT");
        cert.setId(null);
        cert.setStudentUserId(user.getId());
        cert.setVerificationStatus("PENDING");
        return certRepo.save(cert);
    }

    @DeleteMapping("/student/certificates/{id}")
    public Map<String, Object> deleteCertificate(@PathVariable Long id, HttpServletRequest req) {
        UserAccount user = tokenService.requireRole(req, "STUDENT");
        certRepo.findById(id).ifPresent(c -> {
            if (c.getStudentUserId().equals(user.getId())) certRepo.delete(c);
        });
        return Map.of("ok", true);
    }

    @PostMapping("/student/achievements")
    public Achievement addAchievement(@RequestBody Achievement ach, HttpServletRequest req) {
        UserAccount user = tokenService.requireRole(req, "STUDENT");
        ach.setId(null);
        ach.setStudentUserId(user.getId());
        return achievementRepo.save(ach);
    }

    @DeleteMapping("/student/achievements/{id}")
    public Map<String, Object> deleteAchievement(@PathVariable Long id, HttpServletRequest req) {
        UserAccount user = tokenService.requireRole(req, "STUDENT");
        achievementRepo.findById(id).ifPresent(a -> {
            if (a.getStudentUserId().equals(user.getId())) achievementRepo.delete(a);
        });
        return Map.of("ok", true);
    }

    private int calculateCompletion(UserAccount u, StudentProfile sp, List<StudentProject> projects,
                                    List<Certificate> certs, List<Achievement> achs) {
        int score = 0;
        if (nonBlank(u.getFullName()) && nonBlank(u.getPhone())) score += 15;
        if (nonBlank(sp.getCollege()) && nonBlank(sp.getDegree())) score += 15;
        if (nonBlank(sp.getHeadline()) && nonBlank(sp.getBio())) score += 15;
        if (nonBlank(sp.getSkills())) score += 15;
        if (nonBlank(sp.getResumeUrl())) score += 15;
        if (!projects.isEmpty()) score += 10;
        if (!certs.isEmpty()) score += 10;
        if (!achs.isEmpty()) score += 5;
        return Math.min(100, score);
    }

    private boolean nonBlank(String s) {
        return s != null && !s.isBlank();
    }
}

package com.internow.api.controller;

import com.internow.api.entity.ClientProfile;
import com.internow.api.entity.StudentProfile;
import com.internow.api.entity.UserAccount;
import com.internow.api.repository.ClientProfileRepository;
import com.internow.api.repository.StudentProfileRepository;
import com.internow.api.repository.UserAccountRepository;
import com.internow.api.service.TokenService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserAccountRepository userRepo;
    private final StudentProfileRepository studentRepo;
    private final ClientProfileRepository clientRepo;
    private final TokenService tokenService;

    public AuthController(UserAccountRepository userRepo, StudentProfileRepository studentRepo,
                          ClientProfileRepository clientRepo, TokenService tokenService) {
        this.userRepo = userRepo;
        this.studentRepo = studentRepo;
        this.clientRepo = clientRepo;
        this.tokenService = tokenService;
    }

    @PostMapping("/register")
    public Map<String, Object> register(@RequestBody Map<String, String> body) {
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        String password = body.getOrDefault("password", "");
        String fullName = body.getOrDefault("fullName", "").trim();
        String role = body.getOrDefault("role", "STUDENT").toUpperCase();
        String phone = body.getOrDefault("phone", "");

        if (email.isBlank() || password.length() < 4 || fullName.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Full name, valid email, and password (4+ chars) are required");
        }
        if (!role.equals("STUDENT") && !role.equals("CLIENT")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role must be STUDENT or CLIENT");
        }
        if (userRepo.findByEmailIgnoreCase(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }

        UserAccount user = new UserAccount();
        user.setEmail(email);
        user.setPasswordHash(tokenService.hashPassword(password));
        user.setFullName(fullName);
        user.setRole(role);
        user.setPhone(phone);
        user.setAvatarUrl("https://api.dicebear.com/9.x/notionists/svg?seed=" + fullName.replaceAll("\\s+", ""));
        user = userRepo.save(user);

        if (role.equals("STUDENT")) {
            StudentProfile sp = new StudentProfile();
            sp.setUserId(user.getId());
            sp.setCollege(body.getOrDefault("college", ""));
            sp.setDegree(body.getOrDefault("degree", ""));
            sp.setAvailability("Immediate");
            sp.setShowInCarousel(true);
            studentRepo.save(sp);
        } else {
            ClientProfile cp = new ClientProfile();
            cp.setUserId(user.getId());
            cp.setCompanyName(body.getOrDefault("companyName", fullName + " Co."));
            cp.setIndustry(body.getOrDefault("industry", "Technology"));
            cp.setWebsite(body.getOrDefault("website", ""));
            cp.setLocation(body.getOrDefault("location", "Remote"));
            cp.setVerificationStatus("PENDING");
            clientRepo.save(cp);
        }

        return authResponse(user);
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, String> body) {
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        String password = body.getOrDefault("password", "");
        UserAccount user = userRepo.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
        if (!tokenService.matchesPassword(password, user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        return authResponse(user);
    }

    @GetMapping("/me")
    public Map<String, Object> me(HttpServletRequest request) {
        UserAccount user = tokenService.requireUser(request);
        return sanitizeUser(user);
    }

    private Map<String, Object> authResponse(UserAccount user) {
        Map<String, Object> res = new HashMap<>();
        res.put("token", tokenService.createToken(user));
        res.put("user", sanitizeUser(user));
        return res;
    }

    private Map<String, Object> sanitizeUser(UserAccount user) {
        Map<String, Object> u = new HashMap<>();
        u.put("id", user.getId());
        u.put("email", user.getEmail());
        u.put("fullName", user.getFullName());
        u.put("role", user.getRole());
        u.put("avatarUrl", user.getAvatarUrl());
        u.put("phone", user.getPhone());
        if ("CLIENT".equals(user.getRole())) {
            clientRepo.findByUserId(user.getId()).ifPresent(cp -> {
                u.put("companyName", cp.getCompanyName());
                u.put("verificationStatus", cp.getVerificationStatus());
            });
        }
        return u;
    }
}

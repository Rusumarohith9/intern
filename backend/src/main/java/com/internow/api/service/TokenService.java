package com.internow.api.service;

import com.internow.api.entity.UserAccount;
import com.internow.api.repository.UserAccountRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import java.util.Optional;

@Service
public class TokenService {
    private static final String SECRET = "internow-super-secret-signing-key-2026";
    private final UserAccountRepository userRepo;

    public TokenService(UserAccountRepository userRepo) {
        this.userRepo = userRepo;
    }

    public String hashPassword(String raw) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest((raw + ":internow_salt").getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(digest);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    public boolean matchesPassword(String raw, String hash) {
        return hashPassword(raw).equals(hash);
    }

    public String createToken(UserAccount user) {
        String payload = user.getId() + ":" + user.getRole() + ":" + System.currentTimeMillis();
        String sig = hmac(payload);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(payload.getBytes(StandardCharsets.UTF_8)) + "." + sig;
    }

    public Optional<UserAccount> resolveUser(HttpServletRequest request) {
        String auth = request.getHeader("Authorization");
        if (auth == null || !auth.startsWith("Bearer ")) {
            return Optional.empty();
        }
        String token = auth.substring(7).trim();
        String[] parts = token.split("\\.");
        if (parts.length != 2) return Optional.empty();
        try {
            String payload = new String(Base64.getUrlDecoder().decode(parts[0]), StandardCharsets.UTF_8);
            if (!hmac(payload).equals(parts[1])) return Optional.empty();
            String[] fields = payload.split(":");
            Long userId = Long.parseLong(fields[0]);
            return userRepo.findById(userId);
        } catch (Exception e) {
            return Optional.empty();
        }
    }

    public UserAccount requireUser(HttpServletRequest request) {
        return resolveUser(request).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required"));
    }

    public UserAccount requireRole(HttpServletRequest request, String... roles) {
        UserAccount user = requireUser(request);
        for (String r : roles) {
            if (r.equalsIgnoreCase(user.getRole())) return user;
        }
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied for role: " + user.getRole());
    }

    private String hmac(String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(SECRET.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] raw = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(raw);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }
}

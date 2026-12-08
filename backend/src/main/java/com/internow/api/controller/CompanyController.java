package com.internow.api.controller;

import com.internow.api.entity.ContentItem;
import com.internow.api.entity.NewsletterSubscriber;
import com.internow.api.repository.ContentItemRepository;
import com.internow.api.repository.NewsletterSubscriberRepository;
import com.internow.api.service.PdfGeneratorService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/company")
public class CompanyController {

    private final ContentItemRepository contentRepo;
    private final NewsletterSubscriberRepository newsletterRepo;
    private final PdfGeneratorService pdfService;

    public CompanyController(ContentItemRepository contentRepo,
                             NewsletterSubscriberRepository newsletterRepo,
                             PdfGeneratorService pdfService) {
        this.contentRepo = contentRepo;
        this.newsletterRepo = newsletterRepo;
        this.pdfService = pdfService;
    }

    @GetMapping("/content")
    public List<ContentItem> listPublished(@RequestParam(required = false) String type) {
        List<ContentItem> items = (type == null || type.isBlank())
                ? contentRepo.findByStatusOrderByIdDesc("PUBLISHED")
                : contentRepo.findByTypeAndStatusOrderByIdDesc(type.toUpperCase(), "PUBLISHED");
        // Ensure spotlights only appear publicly if permissionGranted == true
        return items.stream()
                .filter(i -> !"SPOTLIGHT".equals(i.getType()) || i.isPermissionGranted())
                .toList();
    }

    @GetMapping("/research/{id}/pdf")
    public ResponseEntity<byte[]> downloadResearchPdf(@PathVariable Long id) {
        ContentItem item = contentRepo.findById(id).orElseThrow();
        byte[] pdf = pdfService.generateResearchPdf(item);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"internow-research-" + id + ".pdf\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    @PostMapping("/newsletter")
    public Map<String, Object> subscribe(@RequestBody Map<String, String> body) {
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        if (email.isBlank() || !email.contains("@")) {
            return Map.of("ok", false, "message", "Please enter a valid email address");
        }
        if (newsletterRepo.findByEmailIgnoreCase(email).isEmpty()) {
            NewsletterSubscriber sub = new NewsletterSubscriber();
            sub.setEmail(email);
            newsletterRepo.save(sub);
        }
        return Map.of("ok", true, "message", "Subscribed to Internow updates!");
    }
}

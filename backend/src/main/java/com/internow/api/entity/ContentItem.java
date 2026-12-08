package com.internow.api.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "content_items")
public class ContentItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String type; // BLOG, RESEARCH, SPOTLIGHT, EVENT, ANNOUNCEMENT, CAREER

    private String category; // Career Tips, Internship Stories, Product Updates; Student, Mentor, Industry

    @Column(nullable = false)
    private String title;

    private String subtitleOrRole;
    private String author;

    @Column(length = 5000)
    private String abstractOrBody;

    @Column(length = 2000)
    private String referencesText;

    private String publishedDate;

    @Column(length = 1000)
    private String imageUrl;

    private boolean permissionGranted = true;

    @Column(nullable = false)
    private String status = "PUBLISHED"; // PUBLISHED, PENDING_REVIEW, ARCHIVED

    private String extraMeta; // e.g., Event date/location or Career location/type

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getSubtitleOrRole() { return subtitleOrRole; }
    public void setSubtitleOrRole(String subtitleOrRole) { this.subtitleOrRole = subtitleOrRole; }
    public String getAuthor() { return author; }
    public void setAuthor(String author) { this.author = author; }
    public String getAbstractOrBody() { return abstractOrBody; }
    public void setAbstractOrBody(String abstractOrBody) { this.abstractOrBody = abstractOrBody; }
    public String getReferencesText() { return referencesText; }
    public void setReferencesText(String referencesText) { this.referencesText = referencesText; }
    public String getPublishedDate() { return publishedDate; }
    public void setPublishedDate(String publishedDate) { this.publishedDate = publishedDate; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public boolean isPermissionGranted() { return permissionGranted; }
    public void setPermissionGranted(boolean permissionGranted) { this.permissionGranted = permissionGranted; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getExtraMeta() { return extraMeta; }
    public void setExtraMeta(String extraMeta) { this.extraMeta = extraMeta; }
}

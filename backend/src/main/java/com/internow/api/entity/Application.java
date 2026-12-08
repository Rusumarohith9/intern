package com.internow.api.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "applications")
public class Application {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long postingId;

    @Column(nullable = false)
    private Long studentUserId;

    @Column(nullable = false)
    private String status = "APPLIED"; // APPLIED, SHORTLISTED, INTERVIEW, SELECTED, REJECTED

    @Column(length = 2000)
    private String coverNote;

    private String interviewAt;
    private String interviewLink;

    private Instant appliedAt = Instant.now();
    private Instant updatedAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getPostingId() { return postingId; }
    public void setPostingId(Long postingId) { this.postingId = postingId; }
    public Long getStudentUserId() { return studentUserId; }
    public void setStudentUserId(Long studentUserId) { this.studentUserId = studentUserId; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getCoverNote() { return coverNote; }
    public void setCoverNote(String coverNote) { this.coverNote = coverNote; }
    public String getInterviewAt() { return interviewAt; }
    public void setInterviewAt(String interviewAt) { this.interviewAt = interviewAt; }
    public String getInterviewLink() { return interviewLink; }
    public void setInterviewLink(String interviewLink) { this.interviewLink = interviewLink; }
    public Instant getAppliedAt() { return appliedAt; }
    public void setAppliedAt(Instant appliedAt) { this.appliedAt = appliedAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}

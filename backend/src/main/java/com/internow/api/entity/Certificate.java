package com.internow.api.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "certificates")
public class Certificate {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long studentUserId;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String issuer;

    private String issueDate;

    @Column(length = 1000)
    private String fileOrVerifyUrl;

    @Column(nullable = false)
    private String verificationStatus = "PENDING"; // PENDING, VERIFIED, REJECTED

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getStudentUserId() { return studentUserId; }
    public void setStudentUserId(Long studentUserId) { this.studentUserId = studentUserId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getIssuer() { return issuer; }
    public void setIssuer(String issuer) { this.issuer = issuer; }
    public String getIssueDate() { return issueDate; }
    public void setIssueDate(String issueDate) { this.issueDate = issueDate; }
    public String getFileOrVerifyUrl() { return fileOrVerifyUrl; }
    public void setFileOrVerifyUrl(String fileOrVerifyUrl) { this.fileOrVerifyUrl = fileOrVerifyUrl; }
    public String getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(String verificationStatus) { this.verificationStatus = verificationStatus; }
}

package com.internow.api.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "achievements")
public class Achievement {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long studentUserId;

    @Column(nullable = false)
    private String category; // HACKATHON, COMPETITION_RANK, PUBLICATION

    @Column(nullable = false)
    private String title;

    private String organization;
    private String rankOrOutcome;
    private String date;

    @Column(length = 1000)
    private String link;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getStudentUserId() { return studentUserId; }
    public void setStudentUserId(Long studentUserId) { this.studentUserId = studentUserId; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getOrganization() { return organization; }
    public void setOrganization(String organization) { this.organization = organization; }
    public String getRankOrOutcome() { return rankOrOutcome; }
    public void setRankOrOutcome(String rankOrOutcome) { this.rankOrOutcome = rankOrOutcome; }
    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
    public String getLink() { return link; }
    public void setLink(String link) { this.link = link; }
}

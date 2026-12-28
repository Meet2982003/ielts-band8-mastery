package com.ielts.mastery.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "test_attempts", indexes = {
        @Index(name = "idx_attempts_section", columnList = "section"),
        @Index(name = "idx_attempts_created", columnList = "createdAt")
})
public class TestAttempt {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId;

    @Column(nullable = false)
    private Long testId;

    @Column(length = 120)
    private String testSlug;

    @Column(nullable = false, length = 220)
    private String testTitle;

    @Column(nullable = false, length = 24)
    private String section;

    private int scoreRaw;

    private int maxRaw;

    private double estimatedBand;

    private int durationSeconds;

    @Column(columnDefinition = "TEXT")
    private String answersJson;

    @Column(columnDefinition = "TEXT")
    private String feedbackJson;

    @Column(columnDefinition = "TEXT")
    private String submittedText;

    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public Long getTestId() { return testId; }
    public void setTestId(Long testId) { this.testId = testId; }
    public String getTestSlug() { return testSlug; }
    public void setTestSlug(String testSlug) { this.testSlug = testSlug; }
    public String getTestTitle() { return testTitle; }
    public void setTestTitle(String testTitle) { this.testTitle = testTitle; }
    public String getSection() { return section; }
    public void setSection(String section) { this.section = section; }
    public int getScoreRaw() { return scoreRaw; }
    public void setScoreRaw(int scoreRaw) { this.scoreRaw = scoreRaw; }
    public int getMaxRaw() { return maxRaw; }
    public void setMaxRaw(int maxRaw) { this.maxRaw = maxRaw; }
    public double getEstimatedBand() { return estimatedBand; }
    public void setEstimatedBand(double estimatedBand) { this.estimatedBand = estimatedBand; }
    public int getDurationSeconds() { return durationSeconds; }
    public void setDurationSeconds(int durationSeconds) { this.durationSeconds = durationSeconds; }
    public String getAnswersJson() { return answersJson; }
    public void setAnswersJson(String answersJson) { this.answersJson = answersJson; }
    public String getFeedbackJson() { return feedbackJson; }
    public void setFeedbackJson(String feedbackJson) { this.feedbackJson = feedbackJson; }
    public String getSubmittedText() { return submittedText; }
    public void setSubmittedText(String submittedText) { this.submittedText = submittedText; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

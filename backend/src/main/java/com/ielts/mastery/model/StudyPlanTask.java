package com.ielts.mastery.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "study_plan_tasks", indexes = {
        @Index(name = "idx_plan_day", columnList = "dayNumber")
})
public class StudyPlanTask {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId;

    @Column(nullable = false)
    private int dayNumber;

    @Column(nullable = false)
    private LocalDate scheduledDate;

    @Column(length = 120)
    private String phaseTitle;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, length = 24)
    private String section;

    @Column(nullable = false)
    private int durationMinutes;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(length = 40)
    private String priority; // HIGH, CRITICAL, MEDIUM

    @Column(length = 120)
    private String recommendedTestSlug;

    @Column(nullable = false)
    private boolean completed = false;

    private LocalDateTime completedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public int getDayNumber() { return dayNumber; }
    public void setDayNumber(int dayNumber) { this.dayNumber = dayNumber; }
    public LocalDate getScheduledDate() { return scheduledDate; }
    public void setScheduledDate(LocalDate scheduledDate) { this.scheduledDate = scheduledDate; }
    public String getPhaseTitle() { return phaseTitle; }
    public void setPhaseTitle(String phaseTitle) { this.phaseTitle = phaseTitle; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getSection() { return section; }
    public void setSection(String section) { this.section = section; }
    public int getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(int durationMinutes) { this.durationMinutes = durationMinutes; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }
    public String getRecommendedTestSlug() { return recommendedTestSlug; }
    public void setRecommendedTestSlug(String recommendedTestSlug) { this.recommendedTestSlug = recommendedTestSlug; }
    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }
    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
}

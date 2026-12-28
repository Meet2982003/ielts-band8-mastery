package com.ielts.mastery.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_profiles")
public class UserProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String studentName = "Meet";

    @Column(nullable = false)
    private double targetBand = 8.0;

    @Column(nullable = false)
    private LocalDate examDate = LocalDate.of(2027, 1, 6);

    @Column(nullable = false)
    private String examTrack = "ACADEMIC";

    @Column(nullable = false)
    private double dailyHours = 6.5;

    @Column(nullable = false)
    private int streakDays = 1;

    private LocalDate lastActiveDate = LocalDate.now();

    private LocalDateTime updatedAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }
    public double getTargetBand() { return targetBand; }
    public void setTargetBand(double targetBand) { this.targetBand = targetBand; }
    public LocalDate getExamDate() { return examDate; }
    public void setExamDate(LocalDate examDate) { this.examDate = examDate; }
    public String getExamTrack() { return examTrack; }
    public void setExamTrack(String examTrack) { this.examTrack = examTrack; }
    public double getDailyHours() { return dailyHours; }
    public void setDailyHours(double dailyHours) { this.dailyHours = dailyHours; }
    public int getStreakDays() { return streakDays; }
    public void setStreakDays(int streakDays) { this.streakDays = streakDays; }
    public LocalDate getLastActiveDate() { return lastActiveDate; }
    public void setLastActiveDate(LocalDate lastActiveDate) { this.lastActiveDate = lastActiveDate; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}

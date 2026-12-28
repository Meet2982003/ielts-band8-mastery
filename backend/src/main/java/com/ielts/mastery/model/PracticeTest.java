package com.ielts.mastery.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "practice_tests", indexes = {
        @Index(name = "idx_tests_section", columnList = "section"),
        @Index(name = "idx_tests_slug", columnList = "slug", unique = true)
})
public class PracticeTest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 120)
    private String slug;

    @Column(nullable = false, length = 220)
    private String title;

    @Column(nullable = false, length = 24)
    private String section; // LISTENING, READING, WRITING, SPEAKING, FULL_MOCK

    @Column(length = 80)
    private String category;

    @Column(length = 24)
    private String difficulty; // BAND_7, BAND_8, BAND_9

    @Column(length = 20)
    private String examTrack; // ACADEMIC, GENERAL, BOTH

    @Column(nullable = false)
    private int durationMinutes;

    @Column(nullable = false)
    private int totalQuestions;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(length = 500)
    private String audioUrl;

    @Column(length = 600)
    private String audioRemoteUrl;

    private Integer audioDurationSeconds;

    @Column(length = 180)
    private String audioSource;

    @Column(length = 120)
    private String audioAccent;

    @Column(columnDefinition = "TEXT")
    private String contentJson;

    @Column(length = 400)
    private String tags;

    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getSection() { return section; }
    public void setSection(String section) { this.section = section; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public String getExamTrack() { return examTrack; }
    public void setExamTrack(String examTrack) { this.examTrack = examTrack; }
    public int getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(int durationMinutes) { this.durationMinutes = durationMinutes; }
    public int getTotalQuestions() { return totalQuestions; }
    public void setTotalQuestions(int totalQuestions) { this.totalQuestions = totalQuestions; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getAudioUrl() { return audioUrl; }
    public void setAudioUrl(String audioUrl) { this.audioUrl = audioUrl; }
    public String getAudioRemoteUrl() { return audioRemoteUrl; }
    public void setAudioRemoteUrl(String audioRemoteUrl) { this.audioRemoteUrl = audioRemoteUrl; }
    public Integer getAudioDurationSeconds() { return audioDurationSeconds; }
    public void setAudioDurationSeconds(Integer audioDurationSeconds) { this.audioDurationSeconds = audioDurationSeconds; }
    public String getAudioSource() { return audioSource; }
    public void setAudioSource(String audioSource) { this.audioSource = audioSource; }
    public String getAudioAccent() { return audioAccent; }
    public void setAudioAccent(String audioAccent) { this.audioAccent = audioAccent; }
    public String getContentJson() { return contentJson; }
    public void setContentJson(String contentJson) { this.contentJson = contentJson; }
    public String getTags() { return tags; }
    public void setTags(String tags) { this.tags = tags; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

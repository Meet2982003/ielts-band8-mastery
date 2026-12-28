package com.ielts.mastery.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ielts.mastery.model.*;
import com.ielts.mastery.repository.*;
import com.ielts.mastery.service.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api")
public class ApiController {

    private final PracticeTestRepository testRepo;
    private final TestAttemptRepository attemptRepo;
    private final StudyPlanTaskRepository taskRepo;
    private final VocabItemRepository vocabRepo;
    private final SavedWordRepository savedWordRepo;
    private final DailyStudyLogRepository dailyStudyRepo;
    private final UserProfileRepository profileRepo;
    private final DashboardService dashboardService;
    private final IeltsScoringService scoringService;
    private final CoachService coachService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public ApiController(PracticeTestRepository testRepo,
                         TestAttemptRepository attemptRepo,
                         StudyPlanTaskRepository taskRepo,
                         VocabItemRepository vocabRepo,
                         SavedWordRepository savedWordRepo,
                         DailyStudyLogRepository dailyStudyRepo,
                         UserProfileRepository profileRepo,
                         DashboardService dashboardService,
                         IeltsScoringService scoringService,
                         CoachService coachService) {
        this.testRepo = testRepo;
        this.attemptRepo = attemptRepo;
        this.taskRepo = taskRepo;
        this.vocabRepo = vocabRepo;
        this.savedWordRepo = savedWordRepo;
        this.dailyStudyRepo = dailyStudyRepo;
        this.profileRepo = profileRepo;
        this.dashboardService = dashboardService;
        this.scoringService = scoringService;
        this.coachService = coachService;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "UP",
                "service", "ielts-mastery-backend",
                "database", "PostgreSQL",
                "totalTests", testRepo.count(),
                "timestamp", LocalDateTime.now().toString()
        );
    }

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard() {
        return dashboardService.buildDashboard();
    }

    @GetMapping("/tests")
    public Map<String, Object> listTests(
            @RequestParam(defaultValue = "") String section,
            @RequestParam(defaultValue = "") String difficulty,
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "24") int size) {
        Page<PracticeTest> result = testRepo.search(
                section.toUpperCase(Locale.ROOT).equals("ALL") ? "" : section.toUpperCase(Locale.ROOT),
                difficulty.toUpperCase(Locale.ROOT).equals("ALL") ? "" : difficulty.toUpperCase(Locale.ROOT),
                search.trim(),
                PageRequest.of(page, Math.min(size, 200))
        );

        List<TestAttempt> attempts = attemptRepo.findAllByOrderByCreatedAtDesc();
        Map<Long, TestAttempt> bestAttemptByTest = new HashMap<>();
        for (TestAttempt a : attempts) {
            bestAttemptByTest.merge(a.getTestId(), a,
                    (existing, candidate) -> candidate.getEstimatedBand() > existing.getEstimatedBand() ? candidate : existing);
        }

        List<Map<String, Object>> items = new ArrayList<>();
        for (PracticeTest t : result.getContent()) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", t.getId());
            m.put("slug", t.getSlug());
            m.put("title", t.getTitle());
            m.put("section", t.getSection());
            m.put("category", t.getCategory());
            m.put("difficulty", t.getDifficulty());
            m.put("examTrack", t.getExamTrack());
            m.put("durationMinutes", t.getDurationMinutes());
            m.put("totalQuestions", t.getTotalQuestions());
            m.put("description", t.getDescription());
            m.put("audioUrl", t.getAudioUrl());
            m.put("audioDurationSeconds", t.getAudioDurationSeconds());
            m.put("audioSource", t.getAudioSource());
            m.put("audioAccent", t.getAudioAccent());
            m.put("tags", t.getTags());
            TestAttempt best = bestAttemptByTest.get(t.getId());
            m.put("attempted", best != null);
            m.put("bestBand", best != null ? best.getEstimatedBand() : null);
            items.add(m);
        }

        return Map.of(
                "items", items,
                "page", result.getNumber(),
                "totalPages", result.getTotalPages(),
                "totalItems", result.getTotalElements()
        );
    }

    @GetMapping("/tests/{id}")
    public ResponseEntity<Map<String, Object>> getTest(@PathVariable Long id) {
        return testRepo.findById(id)
                .map(t -> ResponseEntity.ok(serializeFullTest(t)))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/tests/slug/{slug}")
    public ResponseEntity<Map<String, Object>> getTestBySlug(@PathVariable String slug) {
        return testRepo.findBySlug(slug)
                .map(t -> ResponseEntity.ok(serializeFullTest(t)))
                .orElse(ResponseEntity.notFound().build());
    }

    private Map<String, Object> serializeFullTest(PracticeTest t) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", t.getId());
        m.put("slug", t.getSlug());
        m.put("title", t.getTitle());
        m.put("section", t.getSection());
        m.put("category", t.getCategory());
        m.put("difficulty", t.getDifficulty());
        m.put("examTrack", t.getExamTrack());
        m.put("durationMinutes", t.getDurationMinutes());
        m.put("totalQuestions", t.getTotalQuestions());
        m.put("description", t.getDescription());
        m.put("audioUrl", t.getAudioUrl());
        m.put("audioRemoteUrl", t.getAudioRemoteUrl());
        m.put("audioDurationSeconds", t.getAudioDurationSeconds());
        m.put("audioSource", t.getAudioSource());
        m.put("audioAccent", t.getAudioAccent());
        m.put("tags", t.getTags());
        try {
            JsonNode content = objectMapper.readTree(t.getContentJson() != null ? t.getContentJson() : "{}");
            m.put("content", content);
        } catch (Exception e) {
            m.put("content", Map.of());
        }
        return m;
    }

    @PostMapping("/tests/{id}/submit")
    @SuppressWarnings("unchecked")
    public ResponseEntity<Map<String, Object>> submitTest(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Optional<PracticeTest> opt = testRepo.findById(id);
        if (opt.isEmpty()) return ResponseEntity.notFound().build();

        PracticeTest test = opt.get();
        Map<String, String> answers = new HashMap<>();
        Object rawAns = body.get("answers");
        if (rawAns instanceof Map<?, ?> map) {
            for (Map.Entry<?, ?> e : map.entrySet()) {
                answers.put(String.valueOf(e.getKey()), e.getValue() == null ? "" : String.valueOf(e.getValue()));
            }
        }
        String submittedText = body.get("submittedText") != null ? String.valueOf(body.get("submittedText")) : "";
        int durationSeconds = body.get("durationSeconds") instanceof Number n ? n.intValue() : 0;

        Map<String, Object> grading = scoringService.gradeSubmission(test, answers, submittedText, durationSeconds);

        TestAttempt attempt = new TestAttempt();
        attempt.setTestId(test.getId());
        attempt.setTestSlug(test.getSlug());
        attempt.setTestTitle(test.getTitle());
        attempt.setSection(test.getSection());
        attempt.setScoreRaw(((Number) grading.getOrDefault("scoreRaw", 0)).intValue());
        attempt.setMaxRaw(((Number) grading.getOrDefault("maxRaw", 0)).intValue());
        attempt.setEstimatedBand(((Number) grading.getOrDefault("estimatedBand", 0.0)).doubleValue());
        attempt.setDurationSeconds(durationSeconds);
        attempt.setSubmittedText(submittedText);
        try {
            attempt.setAnswersJson(objectMapper.writeValueAsString(answers));
            attempt.setFeedbackJson(objectMapper.writeValueAsString(grading));
        } catch (Exception ignored) {
        }
        attemptRepo.save(attempt);

        // Auto-complete any matching study plan task
        List<StudyPlanTask> linkedTasks = taskRepo.findByRecommendedTestSlug(test.getSlug());
        for (StudyPlanTask task : linkedTasks) {
            if (!task.isCompleted()) {
                task.setCompleted(true);
                task.setCompletedAt(LocalDateTime.now());
                taskRepo.save(task);
            }
        }

        // Update streak
        UserProfile profile = dashboardService.getOrCreateProfile();
        LocalDate today = LocalDate.now();
        if (profile.getLastActiveDate() == null || !profile.getLastActiveDate().equals(today)) {
            if (profile.getLastActiveDate() != null && profile.getLastActiveDate().equals(today.minusDays(1))) {
                profile.setStreakDays(profile.getStreakDays() + 1);
            } else {
                profile.setStreakDays(Math.max(1, profile.getStreakDays()));
            }
            profile.setLastActiveDate(today);
            profile.setUpdatedAt(LocalDateTime.now());
            profileRepo.save(profile);
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("attemptId", attempt.getId());
        response.put("grading", grading);
        response.put("createdAt", attempt.getCreatedAt().toString());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/attempts")
    public List<TestAttempt> getAttempts() {
        return attemptRepo.findAllByOrderByCreatedAtDesc();
    }

    @GetMapping("/study-plan")
    public Map<String, Object> getStudyPlan() {
        List<StudyPlanTask> all = taskRepo.findAllByOrderByDayNumberAscIdAsc();
        Map<Integer, List<StudyPlanTask>> byDay = new LinkedHashMap<>();
        for (StudyPlanTask t : all) {
            byDay.computeIfAbsent(t.getDayNumber(), k -> new ArrayList<>()).add(t);
        }
        List<Map<String, Object>> days = new ArrayList<>();
        for (Map.Entry<Integer, List<StudyPlanTask>> e : byDay.entrySet()) {
            List<StudyPlanTask> tasks = e.getValue();
            int totalMins = tasks.stream().mapToInt(StudyPlanTask::getDurationMinutes).sum();
            long done = tasks.stream().filter(StudyPlanTask::isCompleted).count();
            Map<String, Object> day = new LinkedHashMap<>();
            day.put("dayNumber", e.getKey());
            day.put("date", tasks.get(0).getScheduledDate().toString());
            day.put("phaseTitle", tasks.get(0).getPhaseTitle());
            day.put("totalMinutes", totalMins);
            day.put("completedCount", done);
            day.put("totalCount", tasks.size());
            day.put("tasks", tasks);
            days.add(day);
        }
        return Map.of("days", days, "totalTasks", all.size(),
                "completedTasks", all.stream().filter(StudyPlanTask::isCompleted).count());
    }

    @PatchMapping("/study-plan/tasks/{id}/toggle")
    public ResponseEntity<StudyPlanTask> toggleTask(@PathVariable Long id) {
        return taskRepo.findById(id).map(task -> {
            task.setCompleted(!task.isCompleted());
            task.setCompletedAt(task.isCompleted() ? LocalDateTime.now() : null);
            return ResponseEntity.ok(taskRepo.save(task));
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/coach/messages")
    public List<CoachMessage> getCoachMessages() {
        return coachService.getHistory();
    }

    @PostMapping("/coach/chat")
    public ResponseEntity<Map<String, Object>> chatCoach(@RequestBody Map<String, String> body) {
        String msg = body.getOrDefault("message", "").trim();
        if (msg.isEmpty()) return ResponseEntity.badRequest().body(Map.of("error", "Message cannot be empty"));
        return ResponseEntity.ok(coachService.handleUserMessage(msg));
    }

    @GetMapping("/vocabulary")
    public List<VocabItem> getVocabulary(@RequestParam(defaultValue = "") String topic) {
        if (topic.isBlank() || topic.equalsIgnoreCase("ALL")) {
            return vocabRepo.findAllByOrderByMasteryLevelAscIdAsc();
        }
        return vocabRepo.findByTopicOrderByMasteryLevelAscIdAsc(topic);
    }

    @PostMapping("/vocabulary/{id}/review")
    public ResponseEntity<VocabItem> reviewVocab(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        return vocabRepo.findById(id).map(item -> {
            boolean knewIt = Boolean.TRUE.equals(body.get("knewIt"));
            int nextLevel = knewIt ? Math.min(5, item.getMasteryLevel() + 1) : Math.max(0, item.getMasteryLevel() - 1);
            item.setMasteryLevel(nextLevel);
            item.setReviewCount(item.getReviewCount() + 1);
            item.setNextReviewAt(LocalDateTime.now().plusHours(knewIt ? (long) Math.pow(2, nextLevel) * 6 : 2));
            return ResponseEntity.ok(vocabRepo.save(item));
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/saved-words")
    public List<Map<String, Object>> getSavedWords() {
        List<Map<String, Object>> out = new ArrayList<>();
        for (SavedWord s : savedWordRepo.findAllByOrderByCreatedAtDesc()) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", s.getId());
            m.put("word", s.getWord());
            m.put("phonetic", s.getPhonetic() != null ? s.getPhonetic() : "");
            m.put("partOfSpeech", s.getPartOfSpeech() != null ? s.getPartOfSpeech() : "");
            m.put("definition", s.getDefinition() != null ? s.getDefinition() : "");
            m.put("example", s.getExample() != null ? s.getExample() : "");
            m.put("savedAt", s.getCreatedAt() != null ? s.getCreatedAt().toString() : "");
            List<String> syns = new ArrayList<>();
            try {
                if (s.getSynonymsJson() != null && !s.getSynonymsJson().isBlank()) {
                    JsonNode arr = objectMapper.readTree(s.getSynonymsJson());
                    if (arr.isArray()) {
                        for (JsonNode n : arr) syns.add(n.asText());
                    }
                }
            } catch (Exception ignored) {
            }
            m.put("synonyms", syns);
            out.add(m);
        }
        return out;
    }

    @PostMapping("/saved-words")
    public ResponseEntity<Map<String, Object>> saveWord(@RequestBody Map<String, Object> body) {
        String word = body.get("word") != null ? String.valueOf(body.get("word")).trim().toLowerCase(Locale.ROOT) : "";
        if (word.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Word is required"));
        }
        SavedWord s = savedWordRepo.findByWordIgnoreCase(word).orElseGet(SavedWord::new);
        s.setWord(word);
        s.setPhonetic(body.get("phonetic") != null ? String.valueOf(body.get("phonetic")) : "");
        s.setPartOfSpeech(body.get("partOfSpeech") != null ? String.valueOf(body.get("partOfSpeech")) : "");
        s.setDefinition(body.get("definition") != null ? String.valueOf(body.get("definition")) : "");
        s.setExample(body.get("example") != null ? String.valueOf(body.get("example")) : "");
        try {
            Object rawSyns = body.get("synonyms");
            s.setSynonymsJson(objectMapper.writeValueAsString(rawSyns instanceof List<?> ? rawSyns : List.of()));
        } catch (Exception e) {
            s.setSynonymsJson("[]");
        }
        if (s.getCreatedAt() == null) s.setCreatedAt(LocalDateTime.now());
        savedWordRepo.save(s);

        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", s.getId());
        m.put("word", s.getWord());
        m.put("phonetic", s.getPhonetic());
        m.put("partOfSpeech", s.getPartOfSpeech());
        m.put("definition", s.getDefinition());
        m.put("example", s.getExample());
        m.put("synonyms", body.get("synonyms") instanceof List<?> list ? list : List.of());
        m.put("savedAt", s.getCreatedAt().toString());
        return ResponseEntity.ok(m);
    }

    @DeleteMapping("/saved-words/{word}")
    public ResponseEntity<Map<String, Object>> deleteSavedWord(@PathVariable String word) {
        Optional<SavedWord> opt = savedWordRepo.findByWordIgnoreCase(word.trim());
        if (opt.isPresent()) {
            savedWordRepo.delete(opt.get());
            return ResponseEntity.ok(Map.of("deleted", true, "word", word.trim().toLowerCase(Locale.ROOT)));
        }
        return ResponseEntity.ok(Map.of("deleted", false, "word", word.trim().toLowerCase(Locale.ROOT)));
    }

    @GetMapping("/daily-study")
    public Map<String, Object> getDailyStudy() {
        UserProfile profile = dashboardService.getOrCreateProfile();
        LocalDate today = LocalDate.now();
        int targetSeconds = (int) Math.round(Math.max(1.0, profile.getDailyHours()) * 3600);
        DailyStudyLog log = dailyStudyRepo.findByStudyDate(today).orElseGet(() -> {
            DailyStudyLog d = new DailyStudyLog();
            d.setStudyDate(today);
            d.setActiveSeconds(0);
            d.setTargetSeconds(targetSeconds);
            return d;
        });
        boolean completed = log.getActiveSeconds() >= targetSeconds;
        return Map.of(
                "date", today.toString(),
                "activeSeconds", log.getActiveSeconds(),
                "targetSeconds", targetSeconds,
                "remainingSeconds", Math.max(0, targetSeconds - log.getActiveSeconds()),
                "completed", completed
        );
    }

    @PostMapping("/daily-study")
    public Map<String, Object> syncDailyStudy(@RequestBody Map<String, Object> body) {
        UserProfile profile = dashboardService.getOrCreateProfile();
        LocalDate today = LocalDate.now();
        int targetSeconds = (int) Math.round(Math.max(1.0, profile.getDailyHours()) * 3600);
        int incoming = body.get("activeSeconds") instanceof Number n ? Math.max(0, n.intValue()) : 0;

        DailyStudyLog log = dailyStudyRepo.findByStudyDate(today).orElseGet(() -> {
            DailyStudyLog d = new DailyStudyLog();
            d.setStudyDate(today);
            return d;
        });
        // Keep the highest elapsed seconds so multi-device sync never drops progress
        log.setActiveSeconds(Math.max(log.getActiveSeconds(), incoming));
        log.setTargetSeconds(targetSeconds);
        log.setUpdatedAt(LocalDateTime.now());
        dailyStudyRepo.save(log);

        return Map.of(
                "date", today.toString(),
                "activeSeconds", log.getActiveSeconds(),
                "targetSeconds", targetSeconds,
                "remainingSeconds", Math.max(0, targetSeconds - log.getActiveSeconds()),
                "completed", log.getActiveSeconds() >= targetSeconds
        );
    }

    @GetMapping("/settings")
    public UserProfile getSettings() {
        return dashboardService.getOrCreateProfile();
    }

    @PutMapping("/settings")
    public UserProfile updateSettings(@RequestBody Map<String, Object> body) {
        UserProfile p = dashboardService.getOrCreateProfile();
        if (body.get("studentName") != null) p.setStudentName(String.valueOf(body.get("studentName")).trim());
        if (body.get("targetBand") instanceof Number n) p.setTargetBand(Math.max(5.0, Math.min(9.0, n.doubleValue())));
        if (body.get("dailyHours") instanceof Number n) p.setDailyHours(Math.max(1.0, Math.min(12.0, n.doubleValue())));
        if (body.get("examDate") != null) p.setExamDate(LocalDate.parse(String.valueOf(body.get("examDate"))));
        if (body.get("examTrack") != null) p.setExamTrack(String.valueOf(body.get("examTrack")).toUpperCase(Locale.ROOT));
        p.setUpdatedAt(LocalDateTime.now());
        return profileRepo.save(p);
    }
}

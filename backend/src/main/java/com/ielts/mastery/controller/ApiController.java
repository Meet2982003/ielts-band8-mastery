package com.ielts.mastery.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ielts.mastery.model.*;
import com.ielts.mastery.repository.*;
import com.ielts.mastery.service.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/api")
public class ApiController {

    private final PracticeTestRepository testRepo;
    private final TestAttemptRepository attemptRepo;
    private final StudyPlanTaskRepository taskRepo;
    private final VocabItemRepository vocabRepo;
    private final UserVocabProgressRepository vocabProgressRepo;
    private final SavedWordRepository savedWordRepo;
    private final DailyStudyLogRepository dailyStudyRepo;
    private final AppUserRepository userRepo;
    private final DashboardService dashboardService;
    private final IeltsScoringService scoringService;
    private final CoachService coachService;
    private final AuthService authService;
    private static final long TEST_CACHE_TTL_MS = 30 * 60 * 1000L; // 30 minutes
    private record CachedTest(Map<String, Object> payload, long expiresAt) {}
    private final Map<Long, CachedTest> testCacheById = new ConcurrentHashMap<>();
    private final Map<String, CachedTest> testCacheBySlug = new ConcurrentHashMap<>();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public ApiController(PracticeTestRepository testRepo,
                         TestAttemptRepository attemptRepo,
                         StudyPlanTaskRepository taskRepo,
                         VocabItemRepository vocabRepo,
                         UserVocabProgressRepository vocabProgressRepo,
                         SavedWordRepository savedWordRepo,
                         DailyStudyLogRepository dailyStudyRepo,
                         AppUserRepository userRepo,
                         DashboardService dashboardService,
                         IeltsScoringService scoringService,
                         CoachService coachService,
                         AuthService authService) {
        this.testRepo = testRepo;
        this.attemptRepo = attemptRepo;
        this.taskRepo = taskRepo;
        this.vocabRepo = vocabRepo;
        this.vocabProgressRepo = vocabProgressRepo;
        this.savedWordRepo = savedWordRepo;
        this.dailyStudyRepo = dailyStudyRepo;
        this.userRepo = userRepo;
        this.dashboardService = dashboardService;
        this.scoringService = scoringService;
        this.coachService = coachService;
        this.authService = authService;
    }

    private ResponseEntity<Map<String, Object>> unauthorized() {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "Authentication required", "code", "UNAUTHORIZED"));
    }

    private Optional<AppUser> currentUser(String authHeader) {
        return authService.resolveUser(authHeader);
    }

    /**
     * Ultra-lightweight keep-alive & container health probe (ZERO database queries).
     * Lets free uptime monitors keep Render awake without consuming Neon DB compute hours.
     */
    @GetMapping("/ping")
    public Map<String, Object> ping() {
        return Map.of(
                "status", "UP",
                "service", "ielts-mastery-backend",
                "timestamp", LocalDateTime.now().toString()
        );
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "UP",
                "service", "ielts-mastery-backend",
                "database", "PostgreSQL",
                "totalTests", testRepo.count(),
                "totalUsers", userRepo.count(),
                "timestamp", LocalDateTime.now().toString()
        );
    }

    // ==================== AUTH ENDPOINTS ====================

    @PostMapping("/auth/register")
    public ResponseEntity<?> register(@RequestBody Map<String, Object> body) {
        try {
            String fullName = body.get("fullName") != null ? String.valueOf(body.get("fullName")) : "";
            String username = body.get("username") != null ? String.valueOf(body.get("username")) : "";
            String email = body.get("email") != null ? String.valueOf(body.get("email")) : "";
            String password = body.get("password") != null ? String.valueOf(body.get("password")) : "";
            String examTrack = body.get("examTrack") != null ? String.valueOf(body.get("examTrack")) : "ACADEMIC";
            Double targetBand = body.get("targetBand") instanceof Number n ? n.doubleValue() : 8.0;
            Double dailyHours = body.get("dailyHours") instanceof Number n ? n.doubleValue() : 6.5;
            String examDate = body.get("examDate") != null ? String.valueOf(body.get("examDate")) : "2027-01-06";

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(authService.register(fullName, username, email, password, examTrack, targetBand, dailyHours, examDate));
        } catch (AuthService.AuthException ex) {
            return ResponseEntity.status(ex.getStatus())
                    .body(Map.of("error", ex.getMessage(), "code", ex.getCode()));
        }
    }

    @PostMapping("/auth/login")
    public ResponseEntity<?> login(@RequestBody Map<String, Object> body) {
        try {
            String identifier = body.get("identifier") != null
                    ? String.valueOf(body.get("identifier"))
                    : (body.get("email") != null ? String.valueOf(body.get("email")) : "");
            String password = body.get("password") != null ? String.valueOf(body.get("password")) : "";
            return ResponseEntity.ok(authService.login(identifier, password));
        } catch (AuthService.AuthException ex) {
            return ResponseEntity.status(ex.getStatus())
                    .body(Map.of("error", ex.getMessage(), "code", ex.getCode()));
        }
    }

    @PostMapping("/auth/logout")
    public Map<String, Object> logout(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        authService.logout(authHeader);
        return Map.of("loggedOut", true);
    }

    @GetMapping("/auth/me")
    public ResponseEntity<?> me(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> userOpt = currentUser(authHeader);
        if (userOpt.isEmpty()) return unauthorized();
        return ResponseEntity.ok(Map.of("user", authService.toPublicUser(userOpt.get())));
    }

    // ==================== DASHBOARD ====================

    @GetMapping("/dashboard")
    public ResponseEntity<?> dashboard(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> userOpt = currentUser(authHeader);
        if (userOpt.isEmpty()) return unauthorized();
        return ResponseEntity.ok(dashboardService.buildDashboard(userOpt.get()));
    }

    // ==================== SHARED TEST CATALOG (per-user best score) ====================

    @GetMapping("/tests")
    public Map<String, Object> listTests(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestParam(defaultValue = "") String section,
            @RequestParam(defaultValue = "") String difficulty,
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "24") int size) {
        Page<PracticeTest> result = testRepo.search(
                section.toUpperCase(Locale.ROOT).equals("ALL") ? "" : section.toUpperCase(Locale.ROOT),
                difficulty.toUpperCase(Locale.ROOT).equals("ALL") ? "" : difficulty.toUpperCase(Locale.ROOT),
                search.trim(),
                PageRequest.of(page, Math.min(size, 500))
        );

        Map<Long, TestAttempt> bestAttemptByTest = new HashMap<>();
        Optional<AppUser> userOpt = currentUser(authHeader);
        if (userOpt.isPresent()) {
            List<TestAttempt> attempts = attemptRepo.findByUserIdOrderByCreatedAtDesc(userOpt.get().getId());
            for (TestAttempt a : attempts) {
                bestAttemptByTest.merge(a.getTestId(), a,
                        (existing, candidate) -> candidate.getEstimatedBand() > existing.getEstimatedBand() ? candidate : existing);
            }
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
        long now = System.currentTimeMillis();
        CachedTest hit = testCacheById.get(id);
        if (hit != null && hit.expiresAt() > now) {
            return ResponseEntity.ok(hit.payload());
        }
        return testRepo.findById(id)
                .map(t -> {
                    Map<String, Object> serialized = Collections.unmodifiableMap(serializeFullTest(t));
                    CachedTest entry = new CachedTest(serialized, now + TEST_CACHE_TTL_MS);
                    testCacheById.put(t.getId(), entry);
                    if (t.getSlug() != null) testCacheBySlug.put(t.getSlug(), entry);
                    return ResponseEntity.ok(serialized);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/tests/slug/{slug}")
    public ResponseEntity<Map<String, Object>> getTestBySlug(@PathVariable String slug) {
        long now = System.currentTimeMillis();
        CachedTest hit = testCacheBySlug.get(slug);
        if (hit != null && hit.expiresAt() > now) {
            return ResponseEntity.ok(hit.payload());
        }
        return testRepo.findBySlug(slug)
                .map(t -> {
                    Map<String, Object> serialized = Collections.unmodifiableMap(serializeFullTest(t));
                    CachedTest entry = new CachedTest(serialized, now + TEST_CACHE_TTL_MS);
                    testCacheById.put(t.getId(), entry);
                    if (t.getSlug() != null) testCacheBySlug.put(t.getSlug(), entry);
                    return ResponseEntity.ok(serialized);
                })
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
    public ResponseEntity<?> submitTest(@RequestHeader(value = "Authorization", required = false) String authHeader,
                                        @PathVariable Long id,
                                        @RequestBody Map<String, Object> body) {
        Optional<AppUser> userOpt = currentUser(authHeader);
        if (userOpt.isEmpty()) return unauthorized();
        AppUser user = userOpt.get();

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
        attempt.setUserId(user.getId());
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

        List<StudyPlanTask> linkedTasks = taskRepo.findByUserIdAndRecommendedTestSlug(user.getId(), test.getSlug());
        for (StudyPlanTask task : linkedTasks) {
            if (!task.isCompleted()) {
                task.setCompleted(true);
                task.setCompletedAt(LocalDateTime.now());
                taskRepo.save(task);
            }
        }

        LocalDate today = LocalDate.now();
        if (user.getLastActiveDate() == null || !user.getLastActiveDate().equals(today)) {
            if (user.getLastActiveDate() != null && user.getLastActiveDate().equals(today.minusDays(1))) {
                user.setStreakDays(user.getStreakDays() + 1);
            } else {
                user.setStreakDays(Math.max(1, user.getStreakDays()));
            }
            user.setLastActiveDate(today);
            user.setUpdatedAt(LocalDateTime.now());
            userRepo.save(user);
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("attemptId", attempt.getId());
        response.put("grading", grading);
        response.put("createdAt", attempt.getCreatedAt().toString());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/attempts")
    public ResponseEntity<?> getAttempts(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> userOpt = currentUser(authHeader);
        if (userOpt.isEmpty()) return unauthorized();
        return ResponseEntity.ok(attemptRepo.findByUserIdOrderByCreatedAtDesc(userOpt.get().getId()));
    }

    // ==================== STUDY PLAN ====================

    @GetMapping("/study-plan")
    public ResponseEntity<?> getStudyPlan(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> userOpt = currentUser(authHeader);
        if (userOpt.isEmpty()) return unauthorized();

        List<StudyPlanTask> all = taskRepo.findByUserIdOrderByDayNumberAscIdAsc(userOpt.get().getId());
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
        return ResponseEntity.ok(Map.of(
                "days", days,
                "totalTasks", all.size(),
                "completedTasks", all.stream().filter(StudyPlanTask::isCompleted).count()
        ));
    }

    @PatchMapping("/study-plan/tasks/{id}/toggle")
    public ResponseEntity<?> toggleTask(@RequestHeader(value = "Authorization", required = false) String authHeader,
                                        @PathVariable Long id) {
        Optional<AppUser> userOpt = currentUser(authHeader);
        if (userOpt.isEmpty()) return unauthorized();
        Long uid = userOpt.get().getId();

        return taskRepo.findById(id).map(task -> {
            if (!Objects.equals(task.getUserId(), uid)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Forbidden"));
            }
            task.setCompleted(!task.isCompleted());
            task.setCompletedAt(task.isCompleted() ? LocalDateTime.now() : null);
            return ResponseEntity.ok(taskRepo.save(task));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ==================== COACH ARIA ====================

    @GetMapping("/coach/messages")
    public ResponseEntity<?> getCoachMessages(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> userOpt = currentUser(authHeader);
        if (userOpt.isEmpty()) return unauthorized();
        return ResponseEntity.ok(coachService.getHistory(userOpt.get()));
    }

    @PostMapping("/coach/chat")
    public ResponseEntity<?> chatCoach(@RequestHeader(value = "Authorization", required = false) String authHeader,
                                       @RequestBody Map<String, String> body) {
        Optional<AppUser> userOpt = currentUser(authHeader);
        if (userOpt.isEmpty()) return unauthorized();
        String msg = body.getOrDefault("message", "").trim();
        if (msg.isEmpty()) return ResponseEntity.badRequest().body(Map.of("error", "Message cannot be empty"));
        return ResponseEntity.ok(coachService.handleUserMessage(userOpt.get(), msg));
    }

    // ==================== VOCABULARY (per-user mastery) ====================

    @GetMapping("/vocabulary")
    public ResponseEntity<?> getVocabulary(@RequestHeader(value = "Authorization", required = false) String authHeader,
                                           @RequestParam(defaultValue = "") String topic) {
        Optional<AppUser> userOpt = currentUser(authHeader);
        if (userOpt.isEmpty()) return unauthorized();
        Long uid = userOpt.get().getId();

        List<VocabItem> baseItems = (topic.isBlank() || topic.equalsIgnoreCase("ALL"))
                ? vocabRepo.findAllByOrderByMasteryLevelAscIdAsc()
                : vocabRepo.findByTopicOrderByMasteryLevelAscIdAsc(topic);

        Map<Long, UserVocabProgress> progressMap = new HashMap<>();
        for (UserVocabProgress p : vocabProgressRepo.findByUserId(uid)) {
            progressMap.put(p.getVocabItemId(), p);
        }

        List<Map<String, Object>> out = new ArrayList<>();
        for (VocabItem item : baseItems) {
            UserVocabProgress p = progressMap.get(item.getId());
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", item.getId());
            m.put("word", item.getWord());
            m.put("phonetic", item.getPhonetic());
            m.put("partOfSpeech", item.getPartOfSpeech());
            m.put("definition", item.getDefinition());
            m.put("collocation", item.getCollocation());
            m.put("exampleSentence", item.getExampleSentence());
            m.put("bandLevel", item.getBandLevel());
            m.put("topic", item.getTopic());
            m.put("masteryLevel", p != null ? p.getMasteryLevel() : 0);
            m.put("reviewCount", p != null ? p.getReviewCount() : 0);
            out.add(m);
        }
        out.sort(Comparator.comparingInt((Map<String, Object> m) -> (Integer) m.get("masteryLevel"))
                .thenComparingLong(m -> ((Number) m.get("id")).longValue()));
        return ResponseEntity.ok(out);
    }

    @PostMapping("/vocabulary/{id}/review")
    public ResponseEntity<?> reviewVocab(@RequestHeader(value = "Authorization", required = false) String authHeader,
                                         @PathVariable Long id,
                                         @RequestBody Map<String, Object> body) {
        Optional<AppUser> userOpt = currentUser(authHeader);
        if (userOpt.isEmpty()) return unauthorized();
        Long uid = userOpt.get().getId();

        return vocabRepo.findById(id).map(item -> {
            boolean knewIt = Boolean.TRUE.equals(body.get("knewIt"));
            UserVocabProgress p = vocabProgressRepo.findByUserIdAndVocabItemId(uid, item.getId())
                    .orElseGet(() -> {
                        UserVocabProgress np = new UserVocabProgress();
                        np.setUserId(uid);
                        np.setVocabItemId(item.getId());
                        return np;
                    });
            int nextLevel = knewIt ? Math.min(5, p.getMasteryLevel() + 1) : Math.max(0, p.getMasteryLevel() - 1);
            p.setMasteryLevel(nextLevel);
            p.setReviewCount(p.getReviewCount() + 1);
            p.setNextReviewAt(LocalDateTime.now().plusHours(knewIt ? (long) Math.pow(2, nextLevel) * 6 : 2));
            vocabProgressRepo.save(p);

            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", item.getId());
            m.put("word", item.getWord());
            m.put("phonetic", item.getPhonetic());
            m.put("partOfSpeech", item.getPartOfSpeech());
            m.put("definition", item.getDefinition());
            m.put("collocation", item.getCollocation());
            m.put("exampleSentence", item.getExampleSentence());
            m.put("bandLevel", item.getBandLevel());
            m.put("topic", item.getTopic());
            m.put("masteryLevel", p.getMasteryLevel());
            m.put("reviewCount", p.getReviewCount());
            return ResponseEntity.ok(m);
        }).orElse(ResponseEntity.notFound().build());
    }

    // ==================== SAVED WORDS (per-user) ====================

    @GetMapping("/saved-words")
    public ResponseEntity<?> getSavedWords(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> userOpt = currentUser(authHeader);
        if (userOpt.isEmpty()) return unauthorized();

        List<Map<String, Object>> out = new ArrayList<>();
        for (SavedWord s : savedWordRepo.findByUserIdOrderByCreatedAtDesc(userOpt.get().getId())) {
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
        return ResponseEntity.ok(out);
    }

    @PostMapping("/saved-words")
    public ResponseEntity<?> saveWord(@RequestHeader(value = "Authorization", required = false) String authHeader,
                                      @RequestBody Map<String, Object> body) {
        Optional<AppUser> userOpt = currentUser(authHeader);
        if (userOpt.isEmpty()) return unauthorized();
        Long uid = userOpt.get().getId();

        String word = body.get("word") != null ? String.valueOf(body.get("word")).trim().toLowerCase(Locale.ROOT) : "";
        if (word.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Word is required"));
        }
        SavedWord s = savedWordRepo.findByUserIdAndWordIgnoreCase(uid, word).orElseGet(SavedWord::new);
        s.setUserId(uid);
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
    public ResponseEntity<?> deleteSavedWord(@RequestHeader(value = "Authorization", required = false) String authHeader,
                                             @PathVariable String word) {
        Optional<AppUser> userOpt = currentUser(authHeader);
        if (userOpt.isEmpty()) return unauthorized();

        Optional<SavedWord> opt = savedWordRepo.findByUserIdAndWordIgnoreCase(userOpt.get().getId(), word.trim());
        if (opt.isPresent()) {
            savedWordRepo.delete(opt.get());
            return ResponseEntity.ok(Map.of("deleted", true, "word", word.trim().toLowerCase(Locale.ROOT)));
        }
        return ResponseEntity.ok(Map.of("deleted", false, "word", word.trim().toLowerCase(Locale.ROOT)));
    }

    // ==================== DAILY ACTIVE STUDY TIMER (per-user) ====================

    @GetMapping("/daily-study")
    public ResponseEntity<?> getDailyStudy(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> userOpt = currentUser(authHeader);
        if (userOpt.isEmpty()) return unauthorized();
        AppUser user = userOpt.get();

        LocalDate today = LocalDate.now();
        int targetSeconds = (int) Math.round(Math.max(1.0, user.getDailyHours()) * 3600);
        DailyStudyLog log = dailyStudyRepo.findByUserIdAndStudyDate(user.getId(), today).orElseGet(() -> {
            DailyStudyLog d = new DailyStudyLog();
            d.setUserId(user.getId());
            d.setStudyDate(today);
            d.setActiveSeconds(0);
            d.setTargetSeconds(targetSeconds);
            return d;
        });
        return ResponseEntity.ok(Map.of(
                "date", today.toString(),
                "activeSeconds", log.getActiveSeconds(),
                "targetSeconds", targetSeconds,
                "remainingSeconds", Math.max(0, targetSeconds - log.getActiveSeconds()),
                "completed", log.getActiveSeconds() >= targetSeconds
        ));
    }

    @PostMapping("/daily-study")
    public ResponseEntity<?> syncDailyStudy(@RequestHeader(value = "Authorization", required = false) String authHeader,
                                            @RequestBody Map<String, Object> body) {
        Optional<AppUser> userOpt = currentUser(authHeader);
        if (userOpt.isEmpty()) return unauthorized();
        AppUser user = userOpt.get();

        LocalDate today = LocalDate.now();
        int targetSeconds = (int) Math.round(Math.max(1.0, user.getDailyHours()) * 3600);
        int incoming = body.get("activeSeconds") instanceof Number n ? Math.max(0, n.intValue()) : 0;

        DailyStudyLog log = dailyStudyRepo.findByUserIdAndStudyDate(user.getId(), today).orElseGet(() -> {
            DailyStudyLog d = new DailyStudyLog();
            d.setUserId(user.getId());
            d.setStudyDate(today);
            return d;
        });
        log.setActiveSeconds(Math.max(log.getActiveSeconds(), incoming));
        log.setTargetSeconds(targetSeconds);
        log.setUpdatedAt(LocalDateTime.now());
        dailyStudyRepo.save(log);

        return ResponseEntity.ok(Map.of(
                "date", today.toString(),
                "activeSeconds", log.getActiveSeconds(),
                "targetSeconds", targetSeconds,
                "remainingSeconds", Math.max(0, targetSeconds - log.getActiveSeconds()),
                "completed", log.getActiveSeconds() >= targetSeconds
        ));
    }

    // ==================== SETTINGS (per-user) ====================

    @GetMapping("/settings")
    public ResponseEntity<?> getSettings(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> userOpt = currentUser(authHeader);
        if (userOpt.isEmpty()) return unauthorized();
        return ResponseEntity.ok(authService.toPublicUser(userOpt.get()));
    }

    @PutMapping("/settings")
    public ResponseEntity<?> updateSettings(@RequestHeader(value = "Authorization", required = false) String authHeader,
                                            @RequestBody Map<String, Object> body) {
        Optional<AppUser> userOpt = currentUser(authHeader);
        if (userOpt.isEmpty()) return unauthorized();
        AppUser user = userOpt.get();

        if (body.get("studentName") != null || body.get("fullName") != null) {
            String nextName = body.get("fullName") != null
                    ? String.valueOf(body.get("fullName")).trim()
                    : String.valueOf(body.get("studentName")).trim();
            if (nextName.length() >= 2) user.setFullName(nextName);
        }
        if (body.get("targetBand") instanceof Number n) user.setTargetBand(Math.max(5.0, Math.min(9.0, n.doubleValue())));
        if (body.get("dailyHours") instanceof Number n) user.setDailyHours(Math.max(1.0, Math.min(12.0, n.doubleValue())));
        if (body.get("examDate") != null) {
            try {
                user.setExamDate(LocalDate.parse(String.valueOf(body.get("examDate"))));
            } catch (Exception ignored) {
            }
        }
        if (body.get("examTrack") != null) {
            String t = String.valueOf(body.get("examTrack")).toUpperCase(Locale.ROOT);
            user.setExamTrack(t.startsWith("GEN") ? "GENERAL" : "ACADEMIC");
        }
        user.setUpdatedAt(LocalDateTime.now());
        userRepo.save(user);
        return ResponseEntity.ok(authService.toPublicUser(user));
    }
}

package com.ielts.mastery.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ielts.mastery.model.AppUser;
import com.ielts.mastery.model.CoachMessage;
import com.ielts.mastery.model.StudyPlanTask;
import com.ielts.mastery.model.UserSession;
import com.ielts.mastery.repository.AppUserRepository;
import com.ielts.mastery.repository.CoachMessageRepository;
import com.ielts.mastery.repository.StudyPlanTaskRepository;
import com.ielts.mastery.repository.UserSessionRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Pattern;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private static final Pattern USERNAME_PATTERN = Pattern.compile("^[a-zA-Z0-9._-]{3,40}$");

    private final AppUserRepository userRepo;
    private final UserSessionRepository sessionRepo;
    private final StudyPlanTaskRepository taskRepo;
    private final CoachMessageRepository coachRepo;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private final SecureRandom secureRandom = new SecureRandom();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public AuthService(AppUserRepository userRepo,
                       UserSessionRepository sessionRepo,
                       StudyPlanTaskRepository taskRepo,
                       CoachMessageRepository coachRepo) {
        this.userRepo = userRepo;
        this.sessionRepo = sessionRepo;
        this.taskRepo = taskRepo;
        this.coachRepo = coachRepo;
    }

    public static class AuthException extends RuntimeException {
        private final String code;
        private final int status;

        public AuthException(String code, String message, int status) {
            super(message);
            this.code = code;
            this.status = status;
        }

        public String getCode() { return code; }
        public int getStatus() { return status; }
    }

    @Transactional
    public Map<String, Object> register(String fullName,
                                        String username,
                                        String email,
                                        String password,
                                        String examTrack,
                                        Double targetBand,
                                        Double dailyHours,
                                        String examDateStr) {
        String cleanName = fullName == null ? "" : fullName.trim();
        String cleanUsername = username == null ? "" : username.trim().toLowerCase(Locale.ROOT);
        String cleanEmail = email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
        String rawPass = password == null ? "" : password;

        if (cleanName.length() < 2) {
            throw new AuthException("INVALID_NAME", "Please enter your full name (at least 2 characters).", 400);
        }
        if (cleanUsername.isEmpty()) {
            cleanUsername = cleanEmail.contains("@")
                    ? cleanEmail.substring(0, cleanEmail.indexOf('@')).replaceAll("[^a-zA-Z0-9._-]", "")
                    : cleanName.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]", "");
            if (cleanUsername.length() < 3) cleanUsername = cleanUsername + "ielts";
        }
        if (!USERNAME_PATTERN.matcher(cleanUsername).matches()) {
            throw new AuthException("INVALID_USERNAME", "Username must be 3–40 chars (letters, numbers, dots, underscores, hyphens).", 400);
        }
        if (!EMAIL_PATTERN.matcher(cleanEmail).matches()) {
            throw new AuthException("INVALID_EMAIL", "Please enter a valid email address.", 400);
        }
        if (rawPass.length() < 6) {
            throw new AuthException("WEAK_PASSWORD", "Password must be at least 6 characters long.", 400);
        }
        if (userRepo.findByEmailIgnoreCase(cleanEmail).isPresent()) {
            throw new AuthException("EMAIL_EXISTS", "An account with this email already exists. Try signing in instead.", 409);
        }
        if (userRepo.findByUsernameIgnoreCase(cleanUsername).isPresent()) {
            throw new AuthException("USERNAME_EXISTS", "That username is already taken. Please choose another one.", 409);
        }

        AppUser user = new AppUser();
        user.setFullName(cleanName);
        user.setUsername(cleanUsername);
        user.setEmail(cleanEmail);
        user.setPasswordHash(passwordEncoder.encode(rawPass));
        user.setExamTrack(normalizeTrack(examTrack));
        user.setTargetBand(targetBand != null ? Math.max(5.0, Math.min(9.0, targetBand)) : 8.0);
        user.setDailyHours(dailyHours != null ? Math.max(1.0, Math.min(12.0, dailyHours)) : 6.5);
        user.setExamDate(parseDateOrDefault(examDateStr, LocalDate.of(2027, 1, 6)));
        user.setStreakDays(1);
        user.setLastActiveDate(LocalDate.now());
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());
        user = userRepo.save(user);

        seedPersonalStudyPlan(user);
        seedWelcomeMessage(user);

        String token = createSession(user);
        log.info("Registered new IELTS user id={} username={}", user.getId(), user.getUsername());

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("token", token);
        out.put("user", toPublicUser(user));
        return out;
    }

    public Map<String, Object> login(String identifier, String password) {
        String id = identifier == null ? "" : identifier.trim().toLowerCase(Locale.ROOT);
        String rawPass = password == null ? "" : password;

        if (id.isEmpty()) {
            throw new AuthException("MISSING_IDENTIFIER", "Please enter your email address or username.", 400);
        }
        if (rawPass.isEmpty()) {
            throw new AuthException("MISSING_PASSWORD", "Please enter your password.", 400);
        }

        Optional<AppUser> userOpt = id.contains("@")
                ? userRepo.findByEmailIgnoreCase(id)
                : userRepo.findByUsernameIgnoreCase(id);

        if (userOpt.isEmpty()) {
            userOpt = userRepo.findByEmailIgnoreCase(id);
        }
        if (userOpt.isEmpty()) {
            throw new AuthException("USER_NOT_FOUND", "No account found for \"" + id + "\". Create a free account to get started!", 404);
        }

        AppUser user = userOpt.get();
        if (!passwordEncoder.matches(rawPass, user.getPasswordHash())) {
            throw new AuthException("INVALID_PASSWORD", "Incorrect password. Please double-check and try again.", 401);
        }

        String token = createSession(user);
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("token", token);
        out.put("user", toPublicUser(user));
        return out;
    }

    public Optional<AppUser> resolveUser(String authorizationHeader) {
        String token = extractBearerToken(authorizationHeader);
        if (token == null || token.isBlank()) return Optional.empty();
        Optional<UserSession> sessionOpt = sessionRepo.findByToken(token);
        if (sessionOpt.isEmpty()) return Optional.empty();
        UserSession session = sessionOpt.get();
        if (session.getExpiresAt().isBefore(LocalDateTime.now())) {
            sessionRepo.delete(session);
            return Optional.empty();
        }
        return userRepo.findById(session.getUserId());
    }

    @Transactional
    public void logout(String authorizationHeader) {
        String token = extractBearerToken(authorizationHeader);
        if (token != null && !token.isBlank()) {
            sessionRepo.deleteByToken(token);
        }
    }

    public Map<String, Object> toPublicUser(AppUser user) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", user.getId());
        m.put("studentName", user.getFullName());
        m.put("fullName", user.getFullName());
        m.put("username", user.getUsername());
        m.put("email", user.getEmail());
        m.put("examTrack", user.getExamTrack());
        m.put("targetBand", user.getTargetBand());
        m.put("examDate", user.getExamDate().toString());
        m.put("dailyHours", user.getDailyHours());
        m.put("streakDays", user.getStreakDays());
        return m;
    }

    private String createSession(AppUser user) {
        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);
        StringBuilder hex = new StringBuilder(64);
        for (byte b : bytes) hex.append(String.format("%02x", b));
        String token = hex.toString();

        UserSession session = new UserSession();
        session.setToken(token);
        session.setUserId(user.getId());
        session.setCreatedAt(LocalDateTime.now());
        session.setExpiresAt(LocalDateTime.now().plusDays(30));
        sessionRepo.save(session);
        return token;
    }

    private void seedPersonalStudyPlan(AppUser user) {
        try (InputStream is = new ClassPathResource("seed/study_plan.json").getInputStream()) {
            List<JsonNode> nodes = objectMapper.readValue(is, new TypeReference<>() {});
            for (JsonNode n : nodes) {
                StudyPlanTask task = new StudyPlanTask();
                task.setUserId(user.getId());
                task.setDayNumber(n.path("dayNumber").asInt());
                task.setScheduledDate(LocalDate.parse(n.path("scheduledDate").asText()));
                task.setPhaseTitle(n.path("phaseTitle").asText());
                task.setTitle(n.path("title").asText());
                task.setSection(n.path("section").asText());
                task.setDurationMinutes(n.path("durationMinutes").asInt(45));
                task.setDescription(n.path("description").asText(""));
                task.setPriority(n.path("priority").asText("HIGH"));
                task.setRecommendedTestSlug(n.path("recommendedTestSlug").asText(null));
                task.setCompleted(false);
                taskRepo.save(task);
            }
        } catch (Exception e) {
            log.warn("Could not seed personal study plan for user {}: {}", user.getId(), e.getMessage());
        }
    }

    private void seedWelcomeMessage(AppUser user) {
        CoachMessage welcome = new CoachMessage();
        welcome.setUserId(user.getId());
        welcome.setRole("ASSISTANT");
        welcome.setContent("Welcome, " + user.getFullName() + "! I'm **Aria**, your personal Band "
                + user.getTargetBand() + "+ IELTS Score Coach.\n\n"
                + "Your personal **" + user.getExamTrack() + "** workspace is saved directly in PostgreSQL:\n"
                + "• **198+ tests & drills** (10 Full Mocks, 100 real BBC Listening audio packs, 30 Reading passages, 30 Writing tasks, 28 Speaking sessions)\n"
                + "• **Daily goal: " + user.getDailyHours() + " hrs/day** ahead of **" + user.getExamDate() + "**\n"
                + "• Your scores, saved words, daily timer, and study tasks are completely private to your account.\n\n"
                + "Paste any essay here for instant 4-criteria scoring, or ask *\"Check my Band 8 gap\"*!");
        welcome.setMetaJson("{\"engine\":\"Aria-Local-Engine\"}");
        coachRepo.save(welcome);
    }

    private String extractBearerToken(String authorizationHeader) {
        if (authorizationHeader == null) return null;
        if (authorizationHeader.startsWith("Bearer ")) {
            return authorizationHeader.substring(7).trim();
        }
        return authorizationHeader.trim();
    }

    private String normalizeTrack(String track) {
        if (track == null) return "ACADEMIC";
        String upper = track.trim().toUpperCase(Locale.ROOT);
        return upper.startsWith("GEN") ? "GENERAL" : "ACADEMIC";
    }

    private LocalDate parseDateOrDefault(String dateStr, LocalDate fallback) {
        if (dateStr == null || dateStr.isBlank()) return fallback;
        try {
            return LocalDate.parse(dateStr.trim());
        } catch (Exception e) {
            return fallback;
        }
    }
}

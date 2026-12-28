package com.ielts.mastery.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ielts.mastery.model.AppUser;
import com.ielts.mastery.model.CoachMessage;
import com.ielts.mastery.model.PracticeTest;
import com.ielts.mastery.repository.CoachMessageRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.*;

@Service
public class CoachService {

    private final CoachMessageRepository messageRepo;
    private final DashboardService dashboardService;
    private final IeltsScoringService scoringService;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

    @Value("${app.ai.gemini-api-key:}")
    private String geminiApiKey;

    @Value("${app.ai.openai-api-key:}")
    private String openaiApiKey;

    public CoachService(CoachMessageRepository messageRepo,
                        DashboardService dashboardService,
                        IeltsScoringService scoringService) {
        this.messageRepo = messageRepo;
        this.dashboardService = dashboardService;
        this.scoringService = scoringService;
    }

    public List<CoachMessage> getHistory(AppUser user) {
        return messageRepo.findByUserIdOrderByCreatedAtAsc(user.getId());
    }

    public Map<String, Object> handleUserMessage(AppUser user, String userMessage) {
        CoachMessage userMsg = new CoachMessage();
        userMsg.setUserId(user.getId());
        userMsg.setRole("USER");
        userMsg.setContent(userMessage.trim());
        messageRepo.save(userMsg);

        Map<String, Object> dash = dashboardService.buildDashboard(user);
        String reply = tryExternalLlm(user, userMessage, dash);
        if (reply == null || reply.isBlank()) {
            reply = buildSmartCoachReply(user, userMessage, dash);
        }

        CoachMessage assistantMsg = new CoachMessage();
        assistantMsg.setUserId(user.getId());
        assistantMsg.setRole("ASSISTANT");
        assistantMsg.setContent(reply);
        assistantMsg.setMetaJson("{\"engine\":\"" + (hasExternalKey() ? "LLM+Telemetry" : "Aria-Local-Engine") + "\"}");
        messageRepo.save(assistantMsg);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("userMessage", userMsg);
        res.put("assistantMessage", assistantMsg);
        return res;
    }

    private boolean hasExternalKey() {
        return (geminiApiKey != null && !geminiApiKey.isBlank()) || (openaiApiKey != null && !openaiApiKey.isBlank());
    }

    private String tryExternalLlm(AppUser user, String userMessage, Map<String, Object> dash) {
        if (!hasExternalKey()) return null;
        String systemPrompt = "You are Aria, an elite IELTS Band 8+ coach helping " + user.getFullName()
                + " reach Band " + dash.get("targetBand") + " before " + user.getExamDate()
                + " (" + dash.get("daysRemaining") + " days left). "
                + "Live metrics: overall=" + dash.get("currentOverallBand")
                + ", sections=" + dash.get("sectionBands")
                + ", weakest=" + dash.get("weakestSection")
                + ", attempts=" + dash.get("totalAttempts")
                + ", recommendedDailyHours=" + dash.get("recommendedDailyHours")
                + ". Be concise, encouraging, specific, and mobile-friendly with clear bullet points.";

        try {
            if (geminiApiKey != null && !geminiApiKey.isBlank()) {
                Map<String, Object> body = Map.of(
                        "contents", List.of(Map.of("parts", List.of(Map.of("text", systemPrompt + "\n\nStudent: " + userMessage))))
                );
                HttpRequest req = HttpRequest.newBuilder()
                        .uri(URI.create("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + geminiApiKey))
                        .header("Content-Type", "application/json")
                        .timeout(Duration.ofSeconds(18))
                        .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                        .build();
                HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
                if (resp.statusCode() == 200) {
                    JsonNode root = objectMapper.readTree(resp.body());
                    String text = root.path("candidates").path(0).path("content").path("parts").path(0).path("text").asText("");
                    if (!text.isBlank()) return text.trim();
                }
            }
            if (openaiApiKey != null && !openaiApiKey.isBlank()) {
                Map<String, Object> body = Map.of(
                        "model", "gpt-4o-mini",
                        "messages", List.of(
                                Map.of("role", "system", "content", systemPrompt),
                                Map.of("role", "user", "content", userMessage)
                        )
                );
                HttpRequest req = HttpRequest.newBuilder()
                        .uri(URI.create("https://api.openai.com/v1/chat/completions"))
                        .header("Content-Type", "application/json")
                        .header("Authorization", "Bearer " + openaiApiKey)
                        .timeout(Duration.ofSeconds(18))
                        .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                        .build();
                HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
                if (resp.statusCode() == 200) {
                    JsonNode root = objectMapper.readTree(resp.body());
                    String text = root.path("choices").path(0).path("message").path("content").asText("");
                    if (!text.isBlank()) return text.trim();
                }
            }
        } catch (Exception ignored) {
        }
        return null;
    }

    @SuppressWarnings("unchecked")
    private String buildSmartCoachReply(AppUser user, String message, Map<String, Object> dash) {
        String lower = message.toLowerCase(Locale.ROOT);
        long daysLeft = ((Number) dash.get("daysRemaining")).longValue();
        double overall = ((Number) dash.get("currentOverallBand")).doubleValue();
        double target = ((Number) dash.get("targetBand")).doubleValue();
        double dailyHrs = ((Number) dash.get("recommendedDailyHours")).doubleValue();
        int totalAttempts = ((Number) dash.get("totalAttempts")).intValue();
        String weakest = String.valueOf(dash.get("weakestSection"));
        Map<String, Double> bands = (Map<String, Double>) dash.get("sectionBands");

        int wordCount = message.trim().split("\\s+").length;
        if (wordCount >= 70 && (lower.contains("grade") || lower.contains("check") || lower.contains("essay") || wordCount >= 120)) {
            PracticeTest dummy = new PracticeTest();
            dummy.setCategory(wordCount < 210 ? "Task 1" : "Task 2");
            Map<String, Object> grade = scoringService.gradeWriting(dummy, message);
            Map<String, Object> crit = (Map<String, Object>) grade.get("criteria");
            List<String> tips = (List<String>) grade.get("tips");
            StringBuilder sb = new StringBuilder();
            sb.append("**Quick Writing Evaluation — Estimated Band ").append(grade.get("estimatedBand")).append("**\n\n");
            sb.append("• Task Response: **").append(crit.get("taskResponse")).append("**\n");
            sb.append("• Coherence & Cohesion: **").append(crit.get("coherenceCohesion")).append("**\n");
            sb.append("• Lexical Resource: **").append(crit.get("lexicalResource")).append("**\n");
            sb.append("• Grammar Range: **").append(crit.get("grammaticalRange")).append("**\n\n");
            sb.append("**Priority fixes to hit Band 8+:**\n");
            for (String t : tips) sb.append("- ").append(t).append("\n");
            return sb.toString().trim();
        }

        if (lower.contains("gap") || lower.contains("score") || lower.contains("ready") || lower.contains("band")) {
            if (totalAttempts == 0) {
                return "**Band " + target + "+ Readiness Audit for " + user.getFullName() + " (" + daysLeft + " days left)**\n\n"
                        + "You haven't logged a baseline attempt yet—let's fix that in the next 60 minutes!\n\n"
                        + "• **Target:** Band **" + target + "** (requires ~35/40 Listening, ~35/40 Reading, 7.5–8.0 Writing & Speaking)\n"
                        + "• **Recommended daily pace:** **" + dailyHrs + " hrs/day** split across timed drills + error review\n"
                        + "• **Immediate Action:** Open **Mocks → Full Diagnostic Mock #1** or complete 1 BBC Listening + 1 Reading passage now so I can calibrate your exact weak areas.";
            }
            return "**Live Band " + target + " Gap Analysis (" + daysLeft + " days left)**\n\n"
                    + "• **Current Overall Estimate:** Band **" + overall + "**\n"
                    + "• Listening: **" + bands.get("LISTENING") + "** | Reading: **" + bands.get("READING") + "**\n"
                    + "• Writing: **" + bands.get("WRITING") + "** | Speaking: **" + bands.get("SPEAKING") + "**\n"
                    + "• **#1 Priority Section:** **" + weakest + "**\n\n"
                    + "Focusing 40% of your **" + dailyHrs + " hrs/day** sprint on **" + weakest + "** gives the fastest overall band lift before **" + user.getExamDate() + "**.";
        }

        if (lower.contains("listen") || lower.contains("bbc") || lower.contains("audio")) {
            return "**Listening Band 8.5 Protocol (35–38/40 raw)**\n\n"
                    + "• Play each real BBC 6 Minute English episode at **1.0× exam speed (single listen first!)**, then replay at **1.25×** to sharpen ear agility.\n"
                    + "• Read questions *before* pressing play and underline number/noun triggers.\n"
                    + "• Watch out for **self-correction distractors** (e.g., *'Actually, let's make it Thursday instead of Tuesday'*).\n"
                    + "• Zero spelling penalties: check singular/plural endings (`s`), UK/US consistency, and exact word limits.";
        }

        if (lower.contains("read") || lower.contains("tfng") || lower.contains("true false")) {
            return "**Reading Band 8.5 Time Split (60 min total)**\n\n"
                    + "• Passage 1: **15 min** | Passage 2: **20 min** | Passage 3: **22 min** | Transfer/Verify: **3 min**.\n"
                    + "• **T/F/NG Rule:**\n"
                    + "  - **TRUE**: paraphrase matches completely.\n"
                    + "  - **FALSE**: passage explicitly states the *opposite*.\n"
                    + "  - **NOT GIVEN**: extra detail isn't confirmed or contradicted—don't assume!\n"
                    + "• Never spend more than 90 seconds stuck on one question; flag and move on.";
        }

        if (lower.contains("writ") || lower.contains("essay") || lower.contains("task 1") || lower.contains("task 2")) {
            return "**Writing Band 8 Blueprint (60 min: 20m T1 + 40m T2)**\n\n"
                    + "• **Task 2 Structure (280–310 words):**\n"
                    + "  1. Intro (45w): Paraphrase + crystal-clear thesis\n"
                    + "  2. Body 1 (100w): Claim → Explanation → Concrete Example → Link\n"
                    + "  3. Body 2 (100w): Second distinct point or nuanced counter-argument\n"
                    + "  4. Conclusion (40w): Restate thesis + concise takeaway\n"
                    + "• **Task 1 Secret:** Always write an **Overview paragraph** summarizing 2–3 main trends with zero micro-stats.\n"
                    + "• Tip: **Paste your full essay right here** and I'll score all 4 criteria instantly!";
        }

        if (lower.contains("speak") || lower.contains("cue card") || lower.contains("fluency")) {
            return "**Speaking Band 8 Formula**\n\n"
                    + "• **Part 1:** 2–3 crisp sentences (avoid 1-word answers & memorized speeches).\n"
                    + "• **Part 2 (2 min):** Use the **1-minute prep** to jot 6 keywords covering Past → Core moment → Feeling → Why it mattered.\n"
                    + "• **Part 3:** Zoom out to society! Use hedging (*'It tends to vary depending on...'*, *'By and large...'*).\n"
                    + "• Open **Practice → Speaking** on your phone, tap the mic button, and I'll track your **WPM, filler rate, and vocabulary diversity**.";
        }

        if (lower.contains("plan") || lower.contains("today") || lower.contains("schedule") || lower.contains("hour") || lower.contains("study")) {
            return "**Your Optimal Daily Sprint (" + dailyHrs + " hrs/day · " + daysLeft + " days left)**\n\n"
                    + "• **Block 1 (90 min):** Fresh brain → **Full Reading** or **Timed Writing Task 2**\n"
                    + "• **Block 2 (60 min):** **2–3 BBC Listening sessions** (single-play test + error log)\n"
                    + "• **Block 3 (60 min):** **Writing Task 1 + Rubric revision** (rewrite weak sentences to Band 8)\n"
                    + "• **Block 4 (45 min):** **Speaking Part 1/2/3 mic drills** (aim for <2% filler words)\n"
                    + "• **Block 5 (45 min):** **Vocab SRS + Mistake Review** (biggest score multiplier!)\n"
                    + "• **Rest rule:** 10-min break every 50 min. The day before your exam, do only light review + sleep 8 hrs.";
        }

        return "**Aria — Your Band " + target + " Coach**\n\n"
                + "You have **" + daysLeft + " days** until **" + user.getExamDate() + "**, and **" + dash.get("planCompletedTasks") + "/" + dash.get("planTotalTasks") + "** sprint tasks completed.\n\n"
                + "• Current weakest area: **" + weakest + "**\n"
                + "• Daily target: **" + dailyHrs + " hrs/day**\n\n"
                + "Ask me any of these:\n"
                + "- *\"Check my Band 8 gap\"*\n"
                + "- *\"Build my schedule for today\"*\n"
                + "- *\"Give me T/F/NG reading rules\"*\n"
                + "- *Or paste an essay (100+ words) for instant 4-criteria grading!*";
    }
}

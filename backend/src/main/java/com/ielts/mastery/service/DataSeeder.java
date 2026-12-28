package com.ielts.mastery.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ielts.mastery.model.*;
import com.ielts.mastery.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.InputStream;
import java.time.LocalDate;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final PracticeTestRepository testRepo;
    private final StudyPlanTaskRepository taskRepo;
    private final VocabItemRepository vocabRepo;
    private final UserProfileRepository profileRepo;
    private final CoachMessageRepository coachRepo;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public DataSeeder(PracticeTestRepository testRepo,
                      StudyPlanTaskRepository taskRepo,
                      VocabItemRepository vocabRepo,
                      UserProfileRepository profileRepo,
                      CoachMessageRepository coachRepo) {
        this.testRepo = testRepo;
        this.taskRepo = taskRepo;
        this.vocabRepo = vocabRepo;
        this.profileRepo = profileRepo;
        this.coachRepo = coachRepo;
    }

    @Override
    public void run(String... args) throws Exception {
        if (profileRepo.count() == 0) {
            UserProfile profile = new UserProfile();
            profile.setStudentName("Meet");
            profile.setTargetBand(8.0);
            profile.setExamDate(LocalDate.of(2027, 1, 6));
            profile.setExamTrack("ACADEMIC");
            profile.setDailyHours(6.5);
            profile.setStreakDays(1);
            profile.setLastActiveDate(LocalDate.now());
            profileRepo.save(profile);
            log.info("Seeded default profile for Meet targeting Band 8.0 before 2027-01-06");
        }

        try (InputStream is = new ClassPathResource("seed/tests.json").getInputStream()) {
            JsonNode array = objectMapper.readTree(is);
            int added = 0;
            for (JsonNode node : array) {
                String slug = node.path("slug").asText();
                if (testRepo.findBySlug(slug).isPresent()) {
                    continue;
                }
                PracticeTest t = new PracticeTest();
                t.setSlug(slug);
                t.setTitle(node.path("title").asText());
                t.setSection(node.path("section").asText());
                t.setCategory(node.path("category").asText(""));
                t.setDifficulty(node.path("difficulty").asText("BAND_8"));
                t.setExamTrack(node.path("examTrack").asText("ACADEMIC"));
                t.setDurationMinutes(node.path("durationMinutes").asInt(20));
                t.setTotalQuestions(node.path("totalQuestions").asInt(1));
                t.setDescription(node.path("description").asText(""));
                if (!node.path("audioUrl").isMissingNode() && !node.path("audioUrl").isNull()) {
                    t.setAudioUrl(node.path("audioUrl").asText());
                }
                if (!node.path("audioRemoteUrl").isMissingNode() && !node.path("audioRemoteUrl").isNull()) {
                    t.setAudioRemoteUrl(node.path("audioRemoteUrl").asText());
                }
                if (!node.path("audioDurationSeconds").isMissingNode() && !node.path("audioDurationSeconds").isNull()) {
                    t.setAudioDurationSeconds(node.path("audioDurationSeconds").asInt());
                }
                if (!node.path("audioSource").isMissingNode() && !node.path("audioSource").isNull()) {
                    t.setAudioSource(node.path("audioSource").asText());
                }
                if (!node.path("audioAccent").isMissingNode() && !node.path("audioAccent").isNull()) {
                    t.setAudioAccent(node.path("audioAccent").asText());
                }
                t.setTags(node.path("tags").asText(""));
                t.setContentJson(objectMapper.writeValueAsString(node.path("content")));
                testRepo.save(t);
                added++;
            }
            if (added > 0) {
                log.info("Synced {} new IELTS practice tests into PostgreSQL (total: {}).", added, testRepo.count());
            }
        }

        if (taskRepo.count() == 0) {
            try (InputStream is = new ClassPathResource("seed/study_plan.json").getInputStream()) {
                List<JsonNode> nodes = objectMapper.readValue(is, new TypeReference<>() {});
                for (JsonNode n : nodes) {
                    StudyPlanTask task = new StudyPlanTask();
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
                log.info("Seeded {} sprint study tasks.", nodes.size());
            }
        }

        if (vocabRepo.count() == 0) {
            try (InputStream is = new ClassPathResource("seed/vocab.json").getInputStream()) {
                List<JsonNode> nodes = objectMapper.readValue(is, new TypeReference<>() {});
                for (JsonNode n : nodes) {
                    VocabItem v = new VocabItem();
                    v.setWord(n.path("word").asText());
                    v.setPhonetic(n.path("phonetic").asText(""));
                    v.setPartOfSpeech(n.path("partOfSpeech").asText(""));
                    v.setDefinition(n.path("definition").asText(""));
                    v.setCollocation(n.path("collocation").asText(""));
                    v.setExampleSentence(n.path("exampleSentence").asText(""));
                    v.setBandLevel(n.path("bandLevel").asText("8.0+"));
                    v.setTopic(n.path("topic").asText("Academic"));
                    vocabRepo.save(v);
                }
                log.info("Seeded {} Band 8+ vocabulary items.", nodes.size());
            }
        }

        if (coachRepo.count() == 0) {
            CoachMessage welcome = new CoachMessage();
            welcome.setRole("ASSISTANT");
            welcome.setContent("Welcome, Meet! I'm **Aria**, your personal Band 8+ IELTS Score Coach.\n\n"
                    + "I've built an intensive **9-day Band 8.0+ Sprint** running **Dec 28 → Jan 5** ahead of your **Jan 6, 2027** target:\n"
                    + "• **128+ tests & drills** (10 Full Mocks, 30 real BBC Listening audio packs, 30 Reading passages, 30 Writing tasks, 28 Speaking sessions)\n"
                    + "• **Daily target: 6.5 hrs** balanced across LRWS + active error logs\n"
                    + "• Ready whenever you are—paste any essay here for instant 4-criteria scoring, or ask *\"Check my Band 8 gap\"*!");
            welcome.setMetaJson("{\"engine\":\"Aria-Local-Engine\"}");
            coachRepo.save(welcome);
        }
    }
}

package com.ielts.mastery.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ielts.mastery.model.PracticeTest;
import com.ielts.mastery.model.VocabItem;
import com.ielts.mastery.repository.PracticeTestRepository;
import com.ielts.mastery.repository.VocabItemRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@Component
public class DataSeeder {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final PracticeTestRepository testRepo;
    private final VocabItemRepository vocabRepo;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public DataSeeder(PracticeTestRepository testRepo, VocabItemRepository vocabRepo) {
        this.testRepo = testRepo;
        this.vocabRepo = vocabRepo;
    }

    /**
     * Runs asynchronously AFTER Tomcat starts listening so /api/ping and /api/health
     * pass immediately on cloud free tiers (never blocks port binding or causes 502 timeouts).
     */
    @EventListener(ApplicationReadyEvent.class)
    public void onReady() {
        Thread seederThread = new Thread(this::seedCatalogSafely, "ielts-catalog-seeder");
        seederThread.setDaemon(true);
        seederThread.start();
    }

    private void seedCatalogSafely() {
        try {
            seedTests();
        } catch (Exception e) {
            log.warn("Practice test seed check skipped/deferred due to error: {}", e.getMessage());
        }
        try {
            seedVocab();
        } catch (Exception e) {
            log.warn("Vocabulary seed check skipped/deferred due to error: {}", e.getMessage());
        }
    }

    private void seedTests() throws Exception {
        Set<String> existingSlugs = testRepo.findAllSlugs();
        List<PracticeTest> toInsert = new ArrayList<>();
        int upgraded = 0;

        try (InputStream is = new ClassPathResource("seed/tests.json").getInputStream()) {
            JsonNode array = objectMapper.readTree(is);
            for (JsonNode node : array) {
                String slug = node.path("slug").asText();
                if (slug.isBlank()) {
                    continue;
                }
                String tags = node.path("tags").asText("");
                if (existingSlugs.contains(slug)) {
                    // Upgrade existing BBC/mock rows in-place when verified ad-free or 40-Q official papers ship
                    boolean needsUpgradeCheck = tags.contains("verified-ad-free")
                            || tags.contains("exam-40q")
                            || tags.contains("exam-10q-part");
                    if (needsUpgradeCheck) {
                        testRepo.findBySlug(slug).ifPresent(existing -> {
                            String oldTags = existing.getTags() != null ? existing.getTags() : "";
                            boolean missingTag = (tags.contains("verified-ad-free") && !oldTags.contains("verified-ad-free"))
                                    || (tags.contains("exam-40q") && !oldTags.contains("exam-40q"))
                                    || (tags.contains("exam-10q-part") && !oldTags.contains("exam-10q-part"));
                            if (missingTag) {
                                existing.setTitle(node.path("title").asText());
                                existing.setDescription(node.path("description").asText(""));
                                existing.setTotalQuestions(node.path("totalQuestions").asInt(existing.getTotalQuestions()));
                                if (!node.path("audioUrl").isMissingNode() && !node.path("audioUrl").isNull()) {
                                    existing.setAudioUrl(node.path("audioUrl").asText());
                                }
                                if (!node.path("audioDurationSeconds").isMissingNode() && !node.path("audioDurationSeconds").isNull()) {
                                    existing.setAudioDurationSeconds(node.path("audioDurationSeconds").asInt());
                                }
                                existing.setTags(tags);
                                try {
                                    existing.setContentJson(objectMapper.writeValueAsString(node.path("content")));
                                    testRepo.save(existing);
                                } catch (Exception ignored) {
                                }
                            }
                        });
                        upgraded++;
                    }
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
                toInsert.add(t);
            }
        }

        if (!toInsert.isEmpty()) {
            testRepo.saveAll(toInsert);
            log.info("Synced {} new IELTS practice tests into PostgreSQL (total: {}).", toInsert.size(), testRepo.count());
        } else {
            log.info("Practice test catalog already up to date ({} tests, {} verified checks).", existingSlugs.size(), upgraded);
        }
    }

    private void seedVocab() throws Exception {
        if (vocabRepo.count() > 0) {
            return;
        }
        List<VocabItem> toInsert = new ArrayList<>();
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
                toInsert.add(v);
            }
        }
        if (!toInsert.isEmpty()) {
            vocabRepo.saveAll(toInsert);
            log.info("Seeded {} Band 8+ vocabulary items.", toInsert.size());
        }
    }
}

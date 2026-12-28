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
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.InputStream;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final PracticeTestRepository testRepo;
    private final VocabItemRepository vocabRepo;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public DataSeeder(PracticeTestRepository testRepo, VocabItemRepository vocabRepo) {
        this.testRepo = testRepo;
        this.vocabRepo = vocabRepo;
    }

    @Override
    public void run(String... args) throws Exception {
        // Seed shared IELTS practice test catalog incrementally (never overwrites user records)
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

        // Seed shared Band 8+ vocabulary catalog (per-user mastery lives in user_vocab_progress)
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
    }
}

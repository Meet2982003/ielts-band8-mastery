package com.ielts.mastery.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ielts.mastery.model.PracticeTest;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class IeltsScoringService {

    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final Set<String> COHESIVE_MARKERS = Set.of(
            "however", "moreover", "furthermore", "nevertheless", "consequently", "therefore",
            "additionally", "conversely", "nonetheless", "specifically", "ultimately",
            "meanwhile", "subsequently", "similarly", "whereas", "although", "despite",
            "in contrast", "for instance", "as a result", "on the other hand", "to conclude",
            "in conclusion", "overall", "notably", "undoubtedly", "increasingly", "arguably"
    );

    private static final Set<String> ACADEMIC_LEXIS = Set.of(
            "significant", "substantial", "mitigate", "exacerbate", "implement", "sustainable",
            "infrastructure", "phenomenon", "perspective", "predominantly", "comprehensive",
            "consequence", "incentive", "disproportionate", "trajectory", "fluctuate",
            "plateau", "surge", "decline", "correlate", "facilitate", "undermine", "bolster",
            "vulnerable", "resilience", "equitable", "allocate", "intervention", "empirical",
            "contemporary", "ubiquitous", "implication", "framework", "diminish", "catalyst",
            "fundamental", "innovation", "demographic", "productivity", "proliferation",
            "proportion", "exceed", "marginally", "dramatically", "steadily", "approximately"
    );

    private static final Set<String> COMPLEX_GRAMMAR = Set.of(
            "which", "although", "whereas", "unless", "provided", "whose", "whereby",
            "having", "would", "could", "should", "might", "if", "because", "since", "while"
    );

    private static final Set<String> FILLER_WORDS = Set.of(
            "um", "uh", "er", "ah", "like", "basically", "actually", "literally", "sorta", "kinda"
    );

    public double rawToBandListening(int correct, int total) {
        if (total <= 0) return 0.0;
        double scaled40 = (correct * 40.0) / total;
        if (scaled40 >= 39) return 9.0;
        if (scaled40 >= 37) return 8.5;
        if (scaled40 >= 35) return 8.0;
        if (scaled40 >= 32) return 7.5;
        if (scaled40 >= 30) return 7.0;
        if (scaled40 >= 26) return 6.5;
        if (scaled40 >= 23) return 6.0;
        if (scaled40 >= 18) return 5.5;
        if (scaled40 >= 16) return 5.0;
        if (scaled40 >= 13) return 4.5;
        if (scaled40 >= 10) return 4.0;
        if (scaled40 >= 6) return 3.5;
        return 3.0;
    }

    public double rawToBandReadingAcademic(int correct, int total) {
        if (total <= 0) return 0.0;
        double scaled40 = (correct * 40.0) / total;
        if (scaled40 >= 39) return 9.0;
        if (scaled40 >= 37) return 8.5;
        if (scaled40 >= 35) return 8.0;
        if (scaled40 >= 33) return 7.5;
        if (scaled40 >= 30) return 7.0;
        if (scaled40 >= 27) return 6.5;
        if (scaled40 >= 23) return 6.0;
        if (scaled40 >= 19) return 5.5;
        if (scaled40 >= 15) return 5.0;
        if (scaled40 >= 13) return 4.5;
        if (scaled40 >= 10) return 4.0;
        if (scaled40 >= 6) return 3.5;
        return 3.0;
    }

    public double roundHalfBand(double value) {
        return Math.round(value * 2.0) / 2.0;
    }

    public double ieltsOverallBand(double l, double r, double w, double s) {
        double avg = (l + r + w + s) / 4.0;
        double floor = Math.floor(avg);
        double frac = avg - floor;
        if (frac >= 0.75) return floor + 1.0;
        if (frac >= 0.25) return floor + 0.5;
        return floor;
    }

    public Map<String, Object> gradeSubmission(PracticeTest test, Map<String, String> answers, String submittedText, int durationSeconds) {
        String section = test.getSection().toUpperCase(Locale.ROOT);
        return switch (section) {
            case "LISTENING", "READING" -> gradeObjective(test, answers != null ? answers : Map.of(), section);
            case "WRITING" -> gradeWriting(test, submittedText != null ? submittedText : "");
            case "SPEAKING" -> gradeSpeaking(test, submittedText != null ? submittedText : "", durationSeconds);
            case "FULL_MOCK" -> gradeFullMock(test, answers != null ? answers : Map.of(), submittedText != null ? submittedText : "", durationSeconds);
            default -> gradeObjective(test, answers != null ? answers : Map.of(), section);
        };
    }

    private Map<String, Object> gradeObjective(PracticeTest test, Map<String, String> answers, String section) {
        List<Map<String, Object>> breakdown = new ArrayList<>();
        int correct = 0;
        int total = 0;

        try {
            JsonNode root = objectMapper.readTree(test.getContentJson() != null ? test.getContentJson() : "{}");
            JsonNode questions = root.path("questions");
            if (questions.isArray()) {
                for (JsonNode q : questions) {
                    String id = q.path("id").asText();
                    String expected = q.path("answer").asText("").trim();
                    String userAns = answers.getOrDefault(id, "").trim();
                    boolean isCorrect = checkAnswerMatch(expected, userAns, q.path("acceptedAnswers"));
                    if (isCorrect) correct++;
                    total++;

                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("id", id);
                    item.put("prompt", q.path("prompt").asText());
                    item.put("type", q.path("type").asText());
                    item.put("userAnswer", userAns);
                    item.put("correctAnswer", expected);
                    item.put("isCorrect", isCorrect);
                    item.put("explanation", q.path("explanation").asText(""));
                    breakdown.add(item);
                }
            }
        } catch (Exception ignored) {
        }

        double band = "LISTENING".equals(section)
                ? rawToBandListening(correct, total)
                : rawToBandReadingAcademic(correct, total);

        List<String> tips = new ArrayList<>();
        if (band >= 8.0) {
            tips.add("Band 8+ achieved! Keep reviewing paraphrases and subtle distractors to lock in 8.5–9.0 consistency.");
        } else if (band >= 7.0) {
            tips.add("You're just 0.5–1.0 band away from 8.0. Target the exact question types you missed below.");
            tips.add("Underline synonyms in the prompt before checking options—IELTS rarely repeats exact words.");
        } else {
            tips.add("Focus on accuracy under timed conditions. Spend 15 seconds scanning keywords before answering.");
            tips.add("For True/False/Not Given, remember: FALSE directly contradicts the text; NOT GIVEN is unstated.");
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("section", section);
        result.put("scoreRaw", correct);
        result.put("maxRaw", total);
        result.put("estimatedBand", band);
        result.put("accuracyPercent", total > 0 ? Math.round((correct * 100.0) / total) : 0);
        result.put("breakdown", breakdown);
        result.put("tips", tips);
        return result;
    }

    private boolean checkAnswerMatch(String expected, String actual, JsonNode acceptedNode) {
        if (actual == null || actual.isBlank()) return false;
        String normActual = normalize(actual);
        if (normActual.equals(normalize(expected))) return true;
        if (acceptedNode != null && acceptedNode.isArray()) {
            for (JsonNode alt : acceptedNode) {
                if (normActual.equals(normalize(alt.asText("")))) return true;
            }
        }
        return false;
    }

    private String normalize(String s) {
        return s.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9\\s]", " ")
                .replaceAll("\\s+", " ")
                .trim();
    }

    public Map<String, Object> gradeWriting(PracticeTest test, String essay) {
        String trimmed = essay.trim();
        String[] words = trimmed.isEmpty() ? new String[0] : trimmed.split("\\s+");
        int wordCount = words.length;

        boolean isTask1 = test.getCategory() != null && test.getCategory().toLowerCase(Locale.ROOT).contains("task 1");
        int minWords = isTask1 ? 150 : 250;
        int idealWords = isTask1 ? 185 : 290;

        String lower = trimmed.toLowerCase(Locale.ROOT);
        Set<String> uniqueWords = new HashSet<>();
        for (String w : words) {
            String clean = w.toLowerCase(Locale.ROOT).replaceAll("[^a-z]", "");
            if (!clean.isEmpty()) uniqueWords.add(clean);
        }

        double lexicalRatio = wordCount > 0 ? (uniqueWords.size() * 1.0) / wordCount : 0;
        long academicHits = ACADEMIC_LEXIS.stream().filter(uniqueWords::contains).count();
        long cohesionHits = COHESIVE_MARKERS.stream().filter(lower::contains).count();
        long grammarHits = COMPLEX_GRAMMAR.stream().filter(uniqueWords::contains).count();

        String[] paragraphs = trimmed.isEmpty() ? new String[0] : trimmed.split("\\n\\s*\\n+");
        int paragraphCount = (int) Arrays.stream(paragraphs).filter(p -> p.trim().length() > 20).count();
        String[] sentences = trimmed.isEmpty() ? new String[0] : trimmed.split("[.!?]+");
        int sentenceCount = Math.max(1, (int) Arrays.stream(sentences).filter(s -> s.trim().length() > 5).count());
        double avgWordsPerSentence = wordCount * 1.0 / sentenceCount;

        // Task Achievement / Response
        double tr = 5.0;
        if (wordCount >= minWords) tr += 1.5;
        else if (wordCount >= minWords * 0.75) tr += 0.8;
        else if (wordCount < 60) tr = 3.5;
        if (wordCount >= idealWords) tr += 0.7;
        if (paragraphCount >= 4) tr += 0.8;
        else if (paragraphCount >= 3) tr += 0.4;
        if (containsDigitsOrPercent(trimmed) && isTask1) tr += 0.5;
        if (!isTask1 && (lower.contains("for example") || lower.contains("for instance") || lower.contains("such as"))) tr += 0.4;
        tr = clampBand(roundHalfBand(tr));

        // Coherence & Cohesion
        double cc = 5.0 + Math.min(2.5, cohesionHits * 0.35) + (paragraphCount >= 4 ? 0.9 : paragraphCount >= 3 ? 0.4 : 0.0);
        if (wordCount < 80) cc = Math.min(cc, 4.5);
        cc = clampBand(roundHalfBand(cc));

        // Lexical Resource
        double lr = 5.0 + Math.min(2.2, academicHits * 0.25) + (lexicalRatio >= 0.56 ? 1.0 : lexicalRatio >= 0.48 ? 0.5 : 0.0);
        if (wordCount < 80) lr = Math.min(lr, 4.5);
        lr = clampBand(roundHalfBand(lr));

        // Grammatical Range & Accuracy
        double gra = 5.0 + Math.min(1.8, grammarHits * 0.25);
        if (avgWordsPerSentence >= 15 && avgWordsPerSentence <= 26) gra += 1.2;
        else if (avgWordsPerSentence >= 11 && avgWordsPerSentence <= 30) gra += 0.6;
        if (trimmed.contains(";") || trimmed.contains(",") && trimmed.contains(":")) gra += 0.4;
        if (wordCount < 80) gra = Math.min(gra, 4.5);
        gra = clampBand(roundHalfBand(gra));

        double overall = roundHalfBand((tr + cc + lr + gra) / 4.0);

        List<String> strengths = new ArrayList<>();
        List<String> improvements = new ArrayList<>();

        if (wordCount >= minWords) strengths.add("Met minimum length (" + wordCount + " words vs " + minWords + " required).");
        else improvements.add("Under word count (" + wordCount + "/" + minWords + " words). Add " + (minWords - wordCount) + "+ words to avoid a Task Achievement penalty.");

        if (paragraphCount >= 4) strengths.add("Strong 4+ paragraph structure suitable for Band 8 clarity.");
        else improvements.add("Split your response into 4 clear paragraphs: Introduction, Body 1, Body 2, and Conclusion/Overview.");

        if (cohesionHits >= 5) strengths.add("Effective use of " + cohesionHits + " academic cohesive markers.");
        else improvements.add("Add varied linking phrases naturally (e.g., 'consequently', 'whereas', 'in contrast', 'nevertheless').");

        if (academicHits >= 6) strengths.add("Rich academic vocabulary (" + academicHits + " high-value Band 8 terms detected).");
        else improvements.add("Upgrade plain words ('big', 'good', 'bad', 'many') to precise academic lexis ('substantial', 'beneficial', 'detrimental', 'proliferation').");

        if (avgWordsPerSentence >= 15 && avgWordsPerSentence <= 26) strengths.add("Well-balanced sentence length (" + String.format(Locale.US, "%.1f", avgWordsPerSentence) + " words/sentence).");
        else improvements.add("Vary sentence lengths—combine concise topic sentences with complex clauses using 'which', 'although', or 'whereas'.");

        Map<String, Object> criteria = new LinkedHashMap<>();
        criteria.put("taskResponse", tr);
        criteria.put("coherenceCohesion", cc);
        criteria.put("lexicalResource", lr);
        criteria.put("grammaticalRange", gra);

        Map<String, Object> metrics = new LinkedHashMap<>();
        metrics.put("wordCount", wordCount);
        metrics.put("minWords", minWords);
        metrics.put("paragraphCount", paragraphCount);
        metrics.put("sentenceCount", sentenceCount);
        metrics.put("avgWordsPerSentence", Math.round(avgWordsPerSentence * 10.0) / 10.0);
        metrics.put("lexicalDiversityPercent", Math.round(lexicalRatio * 100));
        metrics.put("academicTermsFound", academicHits);
        metrics.put("cohesiveMarkersFound", cohesionHits);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("section", "WRITING");
        result.put("scoreRaw", wordCount);
        result.put("maxRaw", idealWords);
        result.put("estimatedBand", overall);
        result.put("criteria", criteria);
        result.put("metrics", metrics);
        result.put("strengths", strengths);
        result.put("tips", improvements);
        return result;
    }

    public Map<String, Object> gradeSpeaking(PracticeTest test, String transcript, int durationSeconds) {
        String trimmed = transcript.trim();
        String[] words = trimmed.isEmpty() ? new String[0] : trimmed.split("\\s+");
        int wordCount = words.length;
        int minutesSeconds = Math.max(durationSeconds, 20);
        double wpm = wordCount > 0 ? (wordCount * 60.0) / minutesSeconds : 0;

        Set<String> uniqueWords = new HashSet<>();
        int fillerCount = 0;
        for (String w : words) {
            String clean = w.toLowerCase(Locale.ROOT).replaceAll("[^a-z]", "");
            if (!clean.isEmpty()) {
                uniqueWords.add(clean);
                if (FILLER_WORDS.contains(clean)) fillerCount++;
            }
        }
        String lower = trimmed.toLowerCase(Locale.ROOT);
        long cohesionHits = COHESIVE_MARKERS.stream().filter(lower::contains).count();
        long academicHits = ACADEMIC_LEXIS.stream().filter(uniqueWords::contains).count();
        long grammarHits = COMPLEX_GRAMMAR.stream().filter(uniqueWords::contains).count();
        double fillerRatio = wordCount > 0 ? (fillerCount * 100.0) / wordCount : 0;

        double fc = 5.0;
        if (wordCount >= 180) fc += 1.6;
        else if (wordCount >= 100) fc += 1.0;
        else if (wordCount < 35) fc = 4.0;
        if (wpm >= 115 && wpm <= 165) fc += 0.9;
        else if (wpm >= 95 && wpm <= 185) fc += 0.5;
        if (fillerRatio < 2.0) fc += 0.8;
        else if (fillerRatio < 4.5) fc += 0.3;
        fc = clampBand(roundHalfBand(fc + Math.min(0.6, cohesionHits * 0.2)));

        double lr = clampBand(roundHalfBand(5.2 + Math.min(2.0, academicHits * 0.35) + (wordCount > 60 && (uniqueWords.size() * 1.0 / wordCount) > 0.58 ? 0.9 : 0.3)));
        double gra = clampBand(roundHalfBand(5.2 + Math.min(2.2, grammarHits * 0.35) + (wordCount >= 130 ? 0.7 : 0.0)));
        double pronProxy = clampBand(roundHalfBand((fc + 7.5) / 2.0 - (fillerRatio > 5.0 ? 0.5 : 0.0)));

        double overall = roundHalfBand((fc + lr + gra + pronProxy) / 4.0);

        List<String> tips = new ArrayList<>();
        List<String> strengths = new ArrayList<>();
        if (wordCount >= 160) strengths.add("Strong answer development (" + wordCount + " words spoken).");
        else tips.add("Extend your answer using AREA: Answer → Reason → Example → Alternative perspective (aim for 180–260 words in Part 2).");

        if (fillerRatio <= 2.5) strengths.add("Clean speech delivery with minimal filler words (" + fillerCount + ").");
        else tips.add("Detected " + fillerCount + " filler words (" + String.format(Locale.US, "%.1f%%", fillerRatio) + "). Replace 'um/like' with a calm 1-second pause.");

        if (cohesionHits >= 3) strengths.add("Natural discourse signposting detected.");
        else tips.add("Use spoken Band 8 signposts: 'To be perfectly honest...', 'What really stands out is...', 'On the flip side...'.");

        tips.add("Note: Pronunciation score is estimated from fluency pacing; record & play back to check word stress and intonation.");

        Map<String, Object> criteria = new LinkedHashMap<>();
        criteria.put("fluencyCoherence", fc);
        criteria.put("lexicalResource", lr);
        criteria.put("grammaticalRange", gra);
        criteria.put("pronunciationEstimate", pronProxy);

        Map<String, Object> metrics = new LinkedHashMap<>();
        metrics.put("wordCount", wordCount);
        metrics.put("estimatedWpm", Math.round(wpm));
        metrics.put("fillerCount", fillerCount);
        metrics.put("fillerRatePercent", Math.round(fillerRatio * 10.0) / 10.0);
        metrics.put("uniqueWords", uniqueWords.size());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("section", "SPEAKING");
        result.put("scoreRaw", wordCount);
        result.put("maxRaw", 220);
        result.put("estimatedBand", overall);
        result.put("criteria", criteria);
        result.put("metrics", metrics);
        result.put("strengths", strengths);
        result.put("tips", tips);
        return result;
    }

    private Map<String, Object> gradeFullMock(PracticeTest test, Map<String, String> answers, String submittedText, int durationSeconds) {
        int lCorrect = 0, lTotal = 0, rCorrect = 0, rTotal = 0;
        List<Map<String, Object>> breakdown = new ArrayList<>();
        try {
            JsonNode root = objectMapper.readTree(test.getContentJson() != null ? test.getContentJson() : "{}");
            JsonNode questions = root.path("questions");
            if (questions.isArray()) {
                for (JsonNode q : questions) {
                    String id = q.path("id").asText();
                    String part = q.path("section").asText("READING").toUpperCase(Locale.ROOT);
                    String expected = q.path("answer").asText("").trim();
                    String userAns = answers.getOrDefault(id, "").trim();
                    boolean isCorrect = checkAnswerMatch(expected, userAns, q.path("acceptedAnswers"));
                    if ("LISTENING".equals(part)) {
                        lTotal++;
                        if (isCorrect) lCorrect++;
                    } else {
                        rTotal++;
                        if (isCorrect) rCorrect++;
                    }
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("id", id);
                    item.put("section", part);
                    item.put("prompt", q.path("prompt").asText());
                    item.put("userAnswer", userAns);
                    item.put("correctAnswer", expected);
                    item.put("isCorrect", isCorrect);
                    item.put("explanation", q.path("explanation").asText(""));
                    breakdown.add(item);
                }
            }
        } catch (Exception ignored) {
        }

        double lBand = rawToBandListening(lCorrect, lTotal);
        double rBand = rawToBandReadingAcademic(rCorrect, rTotal);

        // Parse combined writing/speaking separated by markers if present
        String writingPart = submittedText;
        String speakingPart = "";
        if (submittedText.contains("===SPEAKING===")) {
            String[] split = submittedText.split("===SPEAKING===", 2);
            writingPart = split[0].trim();
            speakingPart = split[1].trim();
        }
        double wBand = writingPart.isBlank() ? 6.0 : ((Number) gradeWriting(test, writingPart).get("estimatedBand")).doubleValue();
        double sBand = speakingPart.isBlank() ? 6.5 : ((Number) gradeSpeaking(test, speakingPart, 120).get("estimatedBand")).doubleValue();
        double overall = ieltsOverallBand(lBand, rBand, wBand, sBand);

        Map<String, Object> sections = new LinkedHashMap<>();
        sections.put("listening", lBand);
        sections.put("reading", rBand);
        sections.put("writing", wBand);
        sections.put("speaking", sBand);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("section", "FULL_MOCK");
        result.put("scoreRaw", lCorrect + rCorrect);
        result.put("maxRaw", lTotal + rTotal);
        result.put("estimatedBand", overall);
        result.put("sectionBands", sections);
        result.put("breakdown", breakdown);
        result.put("tips", List.of(
                "Mock Overall: Band " + overall + " (L " + lBand + " | R " + rBand + " | W " + wBand + " | S " + sBand + ").",
                "Target your lowest section immediately in today's sprint before attempting the next full mock."
        ));
        return result;
    }

    private boolean containsDigitsOrPercent(String s) {
        Matcher m = Pattern.compile("\\d+(?:\\.\\d+)?%?").matcher(s);
        return m.find();
    }

    private double clampBand(double b) {
        return Math.max(4.0, Math.min(9.0, b));
    }
}

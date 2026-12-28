package com.ielts.mastery.service;

import com.ielts.mastery.model.*;
import com.ielts.mastery.repository.*;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class DashboardService {

    private final UserProfileRepository profileRepo;
    private final PracticeTestRepository testRepo;
    private final TestAttemptRepository attemptRepo;
    private final StudyPlanTaskRepository taskRepo;
    private final VocabItemRepository vocabRepo;
    private final IeltsScoringService scoringService;

    public DashboardService(UserProfileRepository profileRepo,
                            PracticeTestRepository testRepo,
                            TestAttemptRepository attemptRepo,
                            StudyPlanTaskRepository taskRepo,
                            VocabItemRepository vocabRepo,
                            IeltsScoringService scoringService) {
        this.profileRepo = profileRepo;
        this.testRepo = testRepo;
        this.attemptRepo = attemptRepo;
        this.taskRepo = taskRepo;
        this.vocabRepo = vocabRepo;
        this.scoringService = scoringService;
    }

    public UserProfile getOrCreateProfile() {
        return profileRepo.findAll().stream().findFirst().orElseGet(() -> {
            UserProfile p = new UserProfile();
            p.setStudentName("Meet");
            p.setTargetBand(8.0);
            p.setExamDate(LocalDate.of(2027, 1, 6));
            p.setExamTrack("ACADEMIC");
            p.setDailyHours(6.5);
            p.setStreakDays(1);
            p.setLastActiveDate(LocalDate.now());
            return profileRepo.save(p);
        });
    }

    public Map<String, Object> buildDashboard() {
        UserProfile profile = getOrCreateProfile();
        LocalDate today = LocalDate.now();
        long daysRemaining = Math.max(0, ChronoUnit.DAYS.between(today, profile.getExamDate()));

        List<TestAttempt> allAttempts = attemptRepo.findAllByOrderByCreatedAtDesc();
        Map<String, Double> sectionAverages = new LinkedHashMap<>();
        Map<String, Integer> sectionCounts = new LinkedHashMap<>();

        for (String sec : List.of("LISTENING", "READING", "WRITING", "SPEAKING")) {
            List<TestAttempt> secAttempts = allAttempts.stream()
                    .filter(a -> sec.equalsIgnoreCase(a.getSection()))
                    .limit(5)
                    .toList();
            sectionCounts.put(sec, (int) allAttempts.stream().filter(a -> sec.equalsIgnoreCase(a.getSection())).count());
            if (!secAttempts.isEmpty()) {
                double avg = secAttempts.stream().mapToDouble(TestAttempt::getEstimatedBand).average().orElse(0);
                sectionAverages.put(sec, scoringService.roundHalfBand(avg));
            } else {
                sectionAverages.put(sec, 0.0);
            }
        }

        List<Double> recordedBands = sectionAverages.values().stream().filter(v -> v > 0).toList();
        double currentOverall = 0.0;
        if (recordedBands.size() == 4) {
            currentOverall = scoringService.ieltsOverallBand(
                    sectionAverages.get("LISTENING"),
                    sectionAverages.get("READING"),
                    sectionAverages.get("WRITING"),
                    sectionAverages.get("SPEAKING")
            );
        } else if (!recordedBands.isEmpty()) {
            currentOverall = scoringService.roundHalfBand(recordedBands.stream().mapToDouble(Double::doubleValue).average().orElse(0));
        }

        String weakestSection = "WRITING";
        double lowestBand = 9.5;
        for (Map.Entry<String, Double> e : sectionAverages.entrySet()) {
            double val = e.getValue() == 0.0 ? 0.0 : e.getValue();
            if (val < lowestBand) {
                lowestBand = val;
                weakestSection = e.getKey();
            }
        }

        List<StudyPlanTask> allTasks = taskRepo.findAllByOrderByDayNumberAscIdAsc();
        long completedTasks = allTasks.stream().filter(StudyPlanTask::isCompleted).count();
        double planProgressPercent = allTasks.isEmpty() ? 0 : Math.round((completedTasks * 100.0) / allTasks.size());

        List<StudyPlanTask> todaysTasks = allTasks.stream()
                .filter(t -> t.getScheduledDate().equals(today))
                .toList();
        if (todaysTasks.isEmpty()) {
            todaysTasks = allTasks.stream().filter(t -> !t.isCompleted()).limit(5).toList();
        }

        double totalMinutesPracticed = allAttempts.stream().mapToInt(TestAttempt::getDurationSeconds).sum() / 60.0;
        double bandRatio = profile.getTargetBand() > 0 ? Math.min(1.0, currentOverall / profile.getTargetBand()) : 0;
        int readinessPercent = allAttempts.isEmpty()
                ? (int) Math.round(planProgressPercent * 0.4)
                : (int) Math.min(100, Math.round(bandRatio * 70 + planProgressPercent * 0.3));

        // Recommended daily study hours auto-calculated from days left & gap
        double bandGap = Math.max(0.5, profile.getTargetBand() - (currentOverall > 0 ? currentOverall : 6.5));
        double autoHours = daysRemaining <= 0 ? 2.0
                : Math.min(8.0, Math.max(3.5, Math.round(((bandGap * 22.0) / Math.max(1, daysRemaining)) * 2.0) / 2.0));

        // Section catalog counts
        Map<String, Long> catalogCounts = new LinkedHashMap<>();
        catalogCounts.put("TOTAL", testRepo.count());
        catalogCounts.put("FULL_MOCK", testRepo.countBySection("FULL_MOCK"));
        catalogCounts.put("LISTENING", testRepo.countBySection("LISTENING"));
        catalogCounts.put("READING", testRepo.countBySection("READING"));
        catalogCounts.put("WRITING", testRepo.countBySection("WRITING"));
        catalogCounts.put("SPEAKING", testRepo.countBySection("SPEAKING"));

        // Score history for chart (oldest to newest, up to 14)
        List<Map<String, Object>> trend = new ArrayList<>();
        List<TestAttempt> chartList = new ArrayList<>(allAttempts.stream().limit(14).toList());
        Collections.reverse(chartList);
        for (int i = 0; i < chartList.size(); i++) {
            TestAttempt a = chartList.get(i);
            Map<String, Object> pt = new LinkedHashMap<>();
            pt.put("label", "#" + (i + 1) + " " + a.getSection().substring(0, 1));
            pt.put("band", a.getEstimatedBand());
            pt.put("target", profile.getTargetBand());
            pt.put("section", a.getSection());
            pt.put("title", a.getTestTitle());
            trend.add(pt);
        }

        // Next recommended test in weakest section
        PracticeTest nextTest = testRepo.findTop6BySectionOrderByIdAsc(weakestSection).stream().findFirst().orElse(null);

        long vocabMastered = vocabRepo.findAll().stream().filter(v -> v.getMasteryLevel() >= 3).count();
        long vocabTotal = vocabRepo.count();

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("profile", profile);
        res.put("daysRemaining", daysRemaining);
        res.put("currentOverallBand", currentOverall);
        res.put("targetBand", profile.getTargetBand());
        res.put("bandGap", Math.max(0.0, Math.round((profile.getTargetBand() - currentOverall) * 10.0) / 10.0));
        res.put("readinessPercent", readinessPercent);
        res.put("recommendedDailyHours", autoHours);
        res.put("totalAttempts", allAttempts.size());
        res.put("totalMinutesPracticed", Math.round(totalMinutesPracticed));
        res.put("planCompletedTasks", completedTasks);
        res.put("planTotalTasks", allTasks.size());
        res.put("planProgressPercent", planProgressPercent);
        res.put("sectionBands", sectionAverages);
        res.put("sectionAttempts", sectionCounts);
        res.put("weakestSection", weakestSection);
        res.put("catalogCounts", catalogCounts);
        res.put("scoreTrend", trend);
        res.put("todaysTasks", todaysTasks);
        res.put("recentAttempts", allAttempts.stream().limit(6).toList());
        res.put("recommendedNextTest", nextTest);
        res.put("vocabMastered", vocabMastered);
        res.put("vocabTotal", vocabTotal);
        return res;
    }
}

package com.ielts.mastery.repository;

import com.ielts.mastery.model.StudyPlanTask;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StudyPlanTaskRepository extends JpaRepository<StudyPlanTask, Long> {
    List<StudyPlanTask> findAllByOrderByDayNumberAscIdAsc();
    List<StudyPlanTask> findByDayNumberOrderByIdAsc(int dayNumber);
    List<StudyPlanTask> findByRecommendedTestSlug(String slug);
    List<StudyPlanTask> findByUserIdOrderByDayNumberAscIdAsc(Long userId);
    List<StudyPlanTask> findByUserIdAndRecommendedTestSlug(Long userId, String slug);
}

package com.ielts.mastery.repository;

import com.ielts.mastery.model.DailyStudyLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Optional;

public interface DailyStudyLogRepository extends JpaRepository<DailyStudyLog, Long> {
    Optional<DailyStudyLog> findByStudyDate(LocalDate studyDate);
    Optional<DailyStudyLog> findByUserIdAndStudyDate(Long userId, LocalDate studyDate);
}

package com.ielts.mastery.repository;

import com.ielts.mastery.model.TestAttempt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TestAttemptRepository extends JpaRepository<TestAttempt, Long> {
    List<TestAttempt> findAllByOrderByCreatedAtDesc();
    List<TestAttempt> findTop10ByOrderByCreatedAtDesc();
    List<TestAttempt> findBySectionOrderByCreatedAtDesc(String section);
    List<TestAttempt> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<TestAttempt> findByUserIdAndSectionOrderByCreatedAtDesc(Long userId, String section);
}

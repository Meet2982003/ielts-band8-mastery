package com.ielts.mastery.repository;

import com.ielts.mastery.model.CoachMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CoachMessageRepository extends JpaRepository<CoachMessage, Long> {
    List<CoachMessage> findAllByOrderByCreatedAtAsc();
    List<CoachMessage> findByUserIdOrderByCreatedAtAsc(Long userId);
}

package com.ielts.mastery.repository;

import com.ielts.mastery.model.SavedWord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SavedWordRepository extends JpaRepository<SavedWord, Long> {
    List<SavedWord> findAllByOrderByCreatedAtDesc();
    Optional<SavedWord> findByWordIgnoreCase(String word);
    List<SavedWord> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<SavedWord> findByUserIdAndWordIgnoreCase(Long userId, String word);
}

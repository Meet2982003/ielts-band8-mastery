package com.ielts.mastery.repository;

import com.ielts.mastery.model.UserVocabProgress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserVocabProgressRepository extends JpaRepository<UserVocabProgress, Long> {
    List<UserVocabProgress> findByUserId(Long userId);
    Optional<UserVocabProgress> findByUserIdAndVocabItemId(Long userId, Long vocabItemId);
}

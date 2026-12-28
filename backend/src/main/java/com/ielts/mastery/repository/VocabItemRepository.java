package com.ielts.mastery.repository;

import com.ielts.mastery.model.VocabItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VocabItemRepository extends JpaRepository<VocabItem, Long> {
    List<VocabItem> findAllByOrderByMasteryLevelAscIdAsc();
    List<VocabItem> findByTopicOrderByMasteryLevelAscIdAsc(String topic);
}

package com.ielts.mastery.repository;

import com.ielts.mastery.model.PracticeTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface PracticeTestRepository extends JpaRepository<PracticeTest, Long> {
    Optional<PracticeTest> findBySlug(String slug);
    long countBySection(String section);
    List<PracticeTest> findTop6BySectionOrderByIdAsc(String section);

    @Query("SELECT t.slug FROM PracticeTest t")
    Set<String> findAllSlugs();

    @Query("SELECT t FROM PracticeTest t WHERE " +
           "(:section IS NULL OR :section = '' OR t.section = :section) AND " +
           "(:difficulty IS NULL OR :difficulty = '' OR t.difficulty = :difficulty) AND " +
           "(:search IS NULL OR :search = '' OR LOWER(t.title) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(COALESCE(t.category,'')) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(COALESCE(t.tags,'')) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "ORDER BY t.id ASC")
    Page<PracticeTest> search(@Param("section") String section,
                              @Param("difficulty") String difficulty,
                              @Param("search") String search,
                              Pageable pageable);
}

package com.campusflow.backend;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface AttendanceRepository extends JpaRepository<AttendanceRecord, Long> {
    List<AttendanceRecord> findByStudentId(Long studentId);
    List<AttendanceRecord> findBySubjectIdAndDate(Long subjectId, String date);
    Optional<AttendanceRecord> findBySubjectIdAndStudentIdAndDate(Long subjectId, Long studentId, String date);
}

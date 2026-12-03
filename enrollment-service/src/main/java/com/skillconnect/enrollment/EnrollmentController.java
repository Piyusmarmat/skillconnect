package com.skillconnect.enrollment;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/enrollments")
@CrossOrigin
public class EnrollmentController {

    public record EnrollRequest(
            @NotNull(message = "studentId is required") Long studentId,
            @NotNull(message = "courseId is required") Long courseId) {
    }

    private final EnrollmentRepository repo;
    private final CourseClient courses;

    public EnrollmentController(EnrollmentRepository repo, CourseClient courses) {
        this.repo = repo;
        this.courses = courses;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Enrollment enroll(@Valid @RequestBody EnrollRequest r) {
        if (!courses.exists(r.courseId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found");
        }
        if (repo.existsByStudentIdAndCourseId(r.studentId(), r.courseId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You are already enrolled in this course");
        }
        return repo.save(new Enrollment(r.studentId(), r.courseId()));
    }

    @GetMapping("/student/{studentId}")
    public List<Enrollment> byStudent(@PathVariable Long studentId) {
        return repo.findByStudentId(studentId);
    }

    @GetMapping("/student/{studentId}/course/{courseId}")
    public Map<String, Boolean> isEnrolled(@PathVariable Long studentId, @PathVariable Long courseId) {
        return Map.of("enrolled", repo.existsByStudentIdAndCourseId(studentId, courseId));
    }
}

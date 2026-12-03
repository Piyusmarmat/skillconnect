package com.skillconnect.course;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
@CrossOrigin
public class CourseController {

    private final CourseRepository repo;
    private final String secret;

    public CourseController(CourseRepository repo, @Value("${jwt.secret}") String secret) {
        this.repo = repo;
        this.secret = secret;
    }

    @GetMapping
    public List<Course> getAll(@RequestParam(required = false) String search) {
        if (search == null || search.isBlank()) {
            return repo.findAll();
        }
        return repo.findByTitleContainingIgnoreCaseOrCategoryContainingIgnoreCase(search, search);
    }

    @GetMapping("/{id}")
    public Course getById(@PathVariable Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found"));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Course add(@RequestHeader(value = "Authorization", required = false) String auth,
                      @Valid @RequestBody Course course) {
        requireAdmin(auth);
        course.setId(null);
        return repo.save(course);
    }

    @PutMapping("/{id}")
    public Course update(@RequestHeader(value = "Authorization", required = false) String auth,
                         @PathVariable Long id, @Valid @RequestBody Course course) {
        requireAdmin(auth);
        getById(id);
        course.setId(id);
        return repo.save(course);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@RequestHeader(value = "Authorization", required = false) String auth,
                       @PathVariable Long id) {
        requireAdmin(auth);
        getById(id);
        repo.deleteById(id);
    }

    // Only a valid token with role ADMIN may add, update or delete courses
    private void requireAdmin(String auth) {
        try {
            String role = Jwts.parser().verifyWith(Keys.hmacShaKeyFor(secret.getBytes())).build()
                    .parseSignedClaims(auth.substring(7)).getPayload().get("role", String.class);
            if ("ADMIN".equals(role)) {
                return;
            }
        } catch (Exception e) {
            // fall through to 403
        }
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
    }
}

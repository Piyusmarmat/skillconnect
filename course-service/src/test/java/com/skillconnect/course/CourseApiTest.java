package com.skillconnect.course;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class CourseApiTest {

    private static final String COURSE =
            "{\"title\":\"Java\",\"category\":\"Programming\",\"description\":\"d\",\"duration\":\"4 weeks\",\"trainer\":\"Anita\",\"fee\":1999}";

    @Autowired
    private MockMvc mvc;

    @Value("${jwt.secret}")
    private String secret;

    private String adminToken() {
        return "Bearer " + Jwts.builder().claim("role", "ADMIN")
                .signWith(Keys.hmacShaKeyFor(secret.getBytes())).compact();
    }

    @Test
    void adminCreatesCourseAndItCanBeRetrieved() throws Exception {
        mvc.perform(post("/api/courses").header("Authorization", adminToken())
                        .contentType(MediaType.APPLICATION_JSON).content(COURSE))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Java"));

        mvc.perform(get("/api/courses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));

        mvc.perform(get("/api/courses").param("search", "program"))
                .andExpect(jsonPath("$[0].title").value("Java"));
    }

    @Test
    void creatingCourseWithoutAdminTokenIsForbidden() throws Exception {
        mvc.perform(post("/api/courses").contentType(MediaType.APPLICATION_JSON).content(COURSE))
                .andExpect(status().isForbidden());
    }

    @Test
    void invalidCourseReturns400() throws Exception {
        mvc.perform(post("/api/courses").header("Authorization", adminToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"\",\"category\":\"x\",\"duration\":\"1\",\"trainer\":\"t\",\"fee\":10}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Title is required"));
    }

    @Test
    void missingCourseReturns404() throws Exception {
        mvc.perform(get("/api/courses/99999")).andExpect(status().isNotFound());
    }
}

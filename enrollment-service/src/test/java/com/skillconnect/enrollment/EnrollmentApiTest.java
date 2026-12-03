package com.skillconnect.enrollment;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class EnrollmentApiTest {

    private static final String BODY = "{\"studentId\":5,\"courseId\":1}";

    @Autowired
    private MockMvc mvc;

    @MockBean
    private CourseClient courseClient; // fakes the call to the Course Service

    @Test
    void studentEnrollsSuccessfully() throws Exception {
        when(courseClient.exists(1L)).thenReturn(true);

        mvc.perform(post("/api/enrollments").contentType(MediaType.APPLICATION_JSON).content(BODY))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("ENROLLED"));

        mvc.perform(get("/api/enrollments/student/5"))
                .andExpect(jsonPath("$.length()").value(1));
        mvc.perform(get("/api/enrollments/student/5/course/1"))
                .andExpect(jsonPath("$.enrolled").value(true));
    }

    @Test
    void enrollingTwiceIsRejected() throws Exception {
        when(courseClient.exists(1L)).thenReturn(true);

        mvc.perform(post("/api/enrollments").contentType(MediaType.APPLICATION_JSON).content(BODY))
                .andExpect(status().isCreated());
        mvc.perform(post("/api/enrollments").contentType(MediaType.APPLICATION_JSON).content(BODY))
                .andExpect(status().isConflict());
    }

    @Test
    void enrollingInMissingCourseReturns404() throws Exception {
        when(courseClient.exists(1L)).thenReturn(false);

        mvc.perform(post("/api/enrollments").contentType(MediaType.APPLICATION_JSON).content(BODY))
                .andExpect(status().isNotFound());
    }
}

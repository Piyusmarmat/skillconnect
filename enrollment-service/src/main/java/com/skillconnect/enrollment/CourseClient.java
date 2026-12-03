package com.skillconnect.enrollment;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

/** Calls the Course Service to check that a course exists. */
@Component
public class CourseClient {

    private final RestClient rest;

    public CourseClient(@Value("${course.service.url}") String courseServiceUrl) {
        this.rest = RestClient.create(courseServiceUrl);
    }

    public boolean exists(Long courseId) {
        try {
            rest.get().uri("/api/courses/{id}", courseId).retrieve().toBodilessEntity();
            return true;
        } catch (HttpClientErrorException.NotFound e) {
            return false;
        } catch (ResourceAccessException e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Course service is not running");
        }
    }
}

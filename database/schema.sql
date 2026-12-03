-- SkillConnect database script (MySQL 8). The services also create these tables automatically.
CREATE DATABASE IF NOT EXISTS skillconnect;
USE skillconnect;

CREATE TABLE IF NOT EXISTS users (
    id       BIGINT AUTO_INCREMENT PRIMARY KEY,
    name     VARCHAR(255),
    email    VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255),
    role     VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS courses (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(150) NOT NULL,
    category    VARCHAR(100) NOT NULL,
    description VARCHAR(1000),
    duration    VARCHAR(50) NOT NULL,
    trainer     VARCHAR(100) NOT NULL,
    fee         DECIMAL(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS enrollments (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id      BIGINT,
    course_id       BIGINT,
    enrollment_date DATE,
    status          VARCHAR(255),
    UNIQUE KEY uk_student_course (student_id, course_id)
);

INSERT INTO courses (title, category, description, duration, trainer, fee) VALUES
('Java Fundamentals', 'Programming', 'Core Java: OOP, collections, streams.', '6 weeks', 'Anita Sharma', 4999.00),
('Spring Boot Microservices', 'Backend', 'REST APIs and microservices with Spring Boot.', '8 weeks', 'Rahul Verma', 7999.00),
('React for Beginners', 'Frontend', 'Components, props, state and routing.', '5 weeks', 'Neha Gupta', 5499.00),
('MySQL Essentials', 'Database', 'Tables, joins and queries.', '4 weeks', 'Vikram Singh', 3499.00);

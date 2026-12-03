# SkillConnect

Students view and enroll in courses; admins add, update and delete courses.
Stack: React (Vite), Spring Boot microservices, Spring Data JPA, MySQL, JWT.

| Part | Port |
|---|---|
| auth-service | 8081 |
| course-service | 8082 |
| enrollment-service | 8083 |
| frontend | 5173 |

## Run
1. Put your MySQL password in `application.properties` of all 3 services (`src/main/resources`).
   The database `skillconnect` and its tables are created automatically (`database/schema.sql` is the same script).
2. Start each service (3 terminals, from the project root):
   ```
   cd auth-service && mvn spring-boot:run
   cd course-service && mvn spring-boot:run
   cd enrollment-service && mvn spring-boot:run
   ```
3. Frontend:
   ```
   cd frontend
   npm install
   npm run dev
   ```
4. Open http://localhost:5173

Default admin: `admin@skillconnect.com` / `admin123`. Students register on the login screen.

## Tests
`mvn test` in the project root runs all backend tests (in-memory H2, no MySQL needed).

## API
**Auth service (8081)**
- `POST /api/auth/register` `{name, email, password}`
- `POST /api/auth/login` `{email, password}` returns `{token, id, name, email, role}`

**Course service (8082)**
- `GET /api/courses` (optional `?search=text`, matches title or category)
- `GET /api/courses/{id}`
- `POST /api/courses`, `PUT /api/courses/{id}`, `DELETE /api/courses/{id}` (ADMIN token required: `Authorization: Bearer <token>`)

**Enrollment service (8083)**
- `POST /api/enrollments` `{studentId, courseId}` (checks the course exists via the Course service)
- `GET /api/enrollments/student/{studentId}`
- `GET /api/enrollments/student/{studentId}/course/{courseId}` returns `{enrolled: true|false}`

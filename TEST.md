# School Management Web Application - Testing Guide

## Prerequisites
- Application running on http://127.0.0.1:5000
- `curl` command available in terminal

## Test Scenarios

### 1. Health Check
Verify the application is running and healthy.

```bash
curl -s -X GET http://127.0.0.1:5000/api/health
```

**Expected Response:**
```json
{
  "status": "healthy"
}
```

---

### 2. User Registration
Register a new user account.

```bash
curl -s -X POST http://127.0.0.1:5000/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "test",
    "password": "test123"
  }'
```

**Expected Response (Success):**
```json
{
  "success": true,
  "message": "User registered successfully"
}
```

**Expected Response (Username exists):**
```json
{
  "success": false,
  "message": "Username already exists"
}
```

---

### 3. User Login
Login with registered credentials and obtain JWT token.

```bash
curl -s -X POST http://127.0.0.1:5000/api/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "test",
    "password": "test123"
  }'
```

**Expected Response (Success):**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "user_id": 1
}
```

**Save the token for subsequent requests:**
```bash
TOKEN="eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
```

---

### 4. Create Student
Add a new student to the system. Requires authentication token.

```bash
curl -s -X POST http://127.0.0.1:5000/api/students \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "John Doe",
    "email": "john@student.com",
    "roll_number": "001",
    "class_name": "Class 10-A"
  }'
```

**Expected Response (Success):**
```json
{
  "success": true,
  "message": "Student created",
  "student": {
    "id": 1,
    "name": "John Doe",
    "email": "john@student.com",
    "roll_number": "001",
    "class_name": "Class 10-A"
  }
}
```

---

### 5. Get All Students
Retrieve list of all students. Requires authentication token.

```bash
curl -s -X GET http://127.0.0.1:5000/api/students \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response:**
```json
{
  "success": true,
  "students": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@student.com",
      "roll_number": "001",
      "class_name": "Class 10-A"
    },
    {
      "id": 2,
      "name": "Jane Smith",
      "email": "jane@student.com",
      "roll_number": "002",
      "class_name": "Class 10-A"
    }
  ]
}
```

---

### 6. Update Student
Update an existing student's information.

```bash
curl -s -X PUT http://127.0.0.1:5000/api/students/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "roll_number": "101",
    "class_name": "Class 10-B"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Student updated",
  "student": {
    "id": 1,
    "name": "John Doe",
    "email": "john@student.com",
    "roll_number": "101",
    "class_name": "Class 10-B"
  }
}
```

---

### 7. Delete Student
Remove a student from the system.

```bash
curl -s -X DELETE http://127.0.0.1:5000/api/students/1 \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Student deleted"
}
```

---

### 8. Create Subject
Add a new subject.

```bash
curl -s -X POST http://127.0.0.1:5000/api/subjects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Mathematics",
    "code": "MATH001"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Subject created",
  "subject": {
    "id": 1,
    "name": "Mathematics",
    "code": "MATH001"
  }
}
```

---

### 9. Get All Subjects
Retrieve all subjects.

```bash
curl -s -X GET http://127.0.0.1:5000/api/subjects \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response:**
```json
{
  "success": true,
  "subjects": [
    {
      "id": 1,
      "name": "Mathematics",
      "code": "MATH001"
    },
    {
      "id": 2,
      "name": "English",
      "code": "ENG001"
    }
  ]
}
```

---

### 10. Create Marks Record
Add marks for a student in a subject.

```bash
curl -s -X POST http://127.0.0.1:5000/api/marks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "student_id": 1,
    "subject_id": 1,
    "marks_obtained": 85,
    "max_marks": 100
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Marks created",
  "mark": {
    "id": 1,
    "student_id": 1,
    "student_name": "John Doe",
    "subject_id": 1,
    "subject_name": "Mathematics",
    "marks_obtained": 85,
    "max_marks": 100
  }
}
```

---

### 11. Get All Marks
Retrieve all marks records.

```bash
curl -s -X GET http://127.0.0.1:5000/api/marks \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response:**
```json
{
  "success": true,
  "marks": [
    {
      "id": 1,
      "student_id": 1,
      "student_name": "John Doe",
      "subject_id": 1,
      "subject_name": "Mathematics",
      "marks_obtained": 85,
      "max_marks": 100
    }
  ]
}
```

---

### 12. Create Attendance Record
Add attendance for a student.

```bash
curl -s -X POST http://127.0.0.1:5000/api/attendance \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "student_id": 1,
    "date": "2025-11-28",
    "status": "Present"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Attendance created",
  "attendance": {
    "id": 1,
    "student_id": 1,
    "student_name": "John Doe",
    "date": "2025-11-28",
    "status": "Present"
  }
}
```

---

### 13. Get All Attendance Records
Retrieve all attendance records.

```bash
curl -s -X GET http://127.0.0.1:5000/api/attendance \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response:**
```json
{
  "success": true,
  "attendance": [
    {
      "id": 1,
      "student_id": 1,
      "student_name": "John Doe",
      "date": "2025-11-28",
      "status": "Present"
    }
  ]
}
```

---

### 14. Unauthorized Access
Try to access protected endpoint without token.

```bash
curl -s -X GET http://127.0.0.1:5000/api/students
```

**Expected Response (401 Unauthorized):**
```json
{
  "success": false,
  "message": "Token is missing"
}
```

---

### 15. Invalid Token
Try to access protected endpoint with invalid token.

```bash
curl -s -X GET http://127.0.0.1:5000/api/students \
  -H "Authorization: Bearer invalid_token_here"
```

**Expected Response (401 Unauthorized):**
```json
{
  "success": false,
  "message": "Invalid token"
}
```

---

## Complete Test Workflow

To run a complete test workflow:

```bash
# 1. Register a user
curl -s -X POST http://127.0.0.1:5000/api/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"testpass123"}' | jq .

# 2. Login and save token
TOKEN=$(curl -s -X POST http://127.0.0.1:5000/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"testpass123"}' | jq -r '.token')

echo "Token: $TOKEN"

# 3. Create a student
curl -s -X POST http://127.0.0.1:5000/api/students \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name":"Alice Johnson","email":"alice@school.com","roll_number":"001","class_name":"10A"}' | jq .

# 4. Get students
curl -s -X GET http://127.0.0.1:5000/api/students \
  -H "Authorization: Bearer $TOKEN" | jq .

# 5. Create a subject
curl -s -X POST http://127.0.0.1:5000/api/subjects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name":"Physics","code":"PHY001"}' | jq .

# 6. Create marks record
curl -s -X POST http://127.0.0.1:5000/api/marks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"student_id":1,"subject_id":1,"marks_obtained":92,"max_marks":100}' | jq .

# 7. Add attendance
curl -s -X POST http://127.0.0.1:5000/api/attendance \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"student_id":1,"date":"2025-11-28","status":"Present"}' | jq .
```

---

## Notes

- Replace `$TOKEN` with actual token value from login response
- All timestamps are in ISO 8601 format
- Max marks and marks obtained must be integers
- Email addresses must be unique per student
- Subject codes must be unique
- Dates must be in YYYY-MM-DD format
- Status values for attendance: Present, Absent, Leave
- The application uses JWT with HS256 algorithm
- Token expiry is set to 24 hours from login

# School Management Web Application

## Setup and Run

1. **Create virtual environment:**
   ```bash
   python3 -m venv .venv
   ```

2. **Activate virtual environment:**
   ```bash
   source .venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment:**
   ```bash
   cp .env.example .env
   ```

5. **Run the application:**
   ```bash
   python app.py
   ```

6. **Open in browser:**
   Navigate to http://127.0.0.1:5000

## Features

- User registration and login with JWT authentication
- Student management (CRUD operations)
- Subject management (CRUD operations)
- Marks tracking (CRUD operations)
- Attendance tracking (CRUD operations)
- Role-based access control
- Responsive web interface

## Default Admin Account

- Username: `admin`
- Password: `admin123`

## API Documentation

All protected endpoints require JWT token in Authorization header:
```
Authorization: Bearer <token>
```

### Auth Endpoints
- `POST /api/register` - Register new user
- `POST /api/login` - Login user (returns JWT token)
- `GET /api/health` - Health check

### Student Endpoints
- `GET /api/students` - Get all students
- `POST /api/students` - Create new student
- `PUT /api/students/<id>` - Update student
- `DELETE /api/students/<id>` - Delete student

### Subject Endpoints
- `GET /api/subjects` - Get all subjects
- `POST /api/subjects` - Create new subject
- `PUT /api/subjects/<id>` - Update subject
- `DELETE /api/subjects/<id>` - Delete subject

### Marks Endpoints
- `GET /api/marks` - Get all marks
- `POST /api/marks` - Create new mark record
- `PUT /api/marks/<id>` - Update mark record
- `DELETE /api/marks/<id>` - Delete mark record

### Attendance Endpoints
- `GET /api/attendance` - Get all attendance records
- `POST /api/attendance` - Create new attendance record
- `PUT /api/attendance/<id>` - Update attendance record
- `DELETE /api/attendance/<id>` - Delete attendance record

## Testing

See TEST.md for curl examples and expected responses.

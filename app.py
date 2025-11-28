import os
from datetime import datetime, timedelta
from functools import wraps
import jwt
from flask import Flask, render_template, request, jsonify, redirect, url_for
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URI', 'sqlite:///school.db')
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'change-me')
CORS(app)

db = SQLAlchemy(app)


# Models
class User(db.Model):
    __tablename__ = 'user'
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    is_admin = db.Column(db.Boolean, default=False)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)


class Student(db.Model):
    __tablename__ = 'student'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    roll_number = db.Column(db.String(20), nullable=True)
    class_name = db.Column(db.String(50), nullable=True)


class Subject(db.Model):
    __tablename__ = 'subject'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    code = db.Column(db.String(20), unique=True, nullable=False)


class Marks(db.Model):
    __tablename__ = 'marks'
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('student.id'), nullable=False)
    subject_id = db.Column(db.Integer, db.ForeignKey('subject.id'), nullable=False)
    marks_obtained = db.Column(db.Integer, nullable=False)
    max_marks = db.Column(db.Integer, nullable=False)

    student = db.relationship('Student', backref='marks_records')
    subject = db.relationship('Subject', backref='marks_records')


class Attendance(db.Model):
    __tablename__ = 'attendance'
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('student.id'), nullable=False)
    date = db.Column(db.Date, nullable=False)
    status = db.Column(db.String(20), nullable=False)

    student = db.relationship('Student', backref='attendance_records')


# Token decorator
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            try:
                token = auth_header.split(" ")[1]
            except IndexError:
                return jsonify({'success': False, 'message': 'Invalid token format'}), 401

        if not token:
            return jsonify({'success': False, 'message': 'Token is missing'}), 401

        try:
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
            user_id = data['user_id']
            current_user = db.session.get(User, user_id)
            if current_user is None:
                return jsonify({'success': False, 'message': 'User not found'}), 401
            request.current_user = current_user
        except jwt.ExpiredSignatureError:
            return jsonify({'success': False, 'message': 'Token has expired'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'success': False, 'message': 'Invalid token'}), 401

        return f(*args, **kwargs)

    return decorated


# Routes - Root redirect
@app.route('/')
def index():
    return redirect('/static/register.html')


# Static routes
@app.route('/static/<path:filename>')
def serve_static(filename):
    return app.send_static_file(filename)


# Auth API routes
@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()

    if not username or not password:
        return jsonify({'success': False, 'message': 'Username and password required'}), 400

    if User.query.filter_by(username=username).first():
        return jsonify({'success': False, 'message': 'Username already exists'}), 400

    user = User(username=username)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    return jsonify({'success': True, 'message': 'User registered successfully'}), 201


@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()

    if not username or not password:
        return jsonify({'success': False, 'message': 'Username and password required'}), 400

    user = User.query.filter_by(username=username).first()
    if not user or not user.check_password(password):
        return jsonify({'success': False, 'message': 'Invalid credentials'}), 401

    exp = datetime.utcnow() + timedelta(hours=24)
    token_data = {'user_id': user.id, 'username': user.username, 'exp': exp}
    token = jwt.encode(token_data, app.config['SECRET_KEY'], algorithm='HS256')
    
    # Coerce to string if needed
    if isinstance(token, bytes):
        token = token.decode('utf-8')

    return jsonify({
        'success': True,
        'message': 'Login successful',
        'token': token,
        'user_id': user.id
    }), 200


@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'healthy'}), 200


# Students API
@app.route('/api/students', methods=['GET'])
@token_required
def get_students():
    students = Student.query.all()
    return jsonify({
        'success': True,
        'students': [{
            'id': s.id,
            'name': s.name,
            'email': s.email,
            'roll_number': s.roll_number,
            'class_name': s.class_name
        } for s in students]
    }), 200


@app.route('/api/students', methods=['POST'])
@token_required
def create_student():
    data = request.get_json()
    name = data.get('name', '').strip()
    email = data.get('email', '').strip()
    roll_number = data.get('roll_number', '').strip()
    class_name = data.get('class_name', '').strip()

    if not name or not email:
        return jsonify({'success': False, 'message': 'Name and email required'}), 400

    if Student.query.filter_by(email=email).first():
        return jsonify({'success': False, 'message': 'Email already exists'}), 400

    student = Student(name=name, email=email, roll_number=roll_number, class_name=class_name)
    db.session.add(student)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Student created',
        'student': {
            'id': student.id,
            'name': student.name,
            'email': student.email,
            'roll_number': student.roll_number,
            'class_name': student.class_name
        }
    }), 201


@app.route('/api/students/<int:student_id>', methods=['PUT'])
@token_required
def update_student(student_id):
    student = db.session.get(Student, student_id)
    if not student:
        return jsonify({'success': False, 'message': 'Student not found'}), 404

    data = request.get_json()
    if 'name' in data:
        student.name = data['name'].strip()
    if 'email' in data:
        email = data['email'].strip()
        if email != student.email and Student.query.filter_by(email=email).first():
            return jsonify({'success': False, 'message': 'Email already exists'}), 400
        student.email = email
    if 'roll_number' in data:
        student.roll_number = data['roll_number'].strip()
    if 'class_name' in data:
        student.class_name = data['class_name'].strip()

    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Student updated',
        'student': {
            'id': student.id,
            'name': student.name,
            'email': student.email,
            'roll_number': student.roll_number,
            'class_name': student.class_name
        }
    }), 200


@app.route('/api/students/<int:student_id>', methods=['DELETE'])
@token_required
def delete_student(student_id):
    student = db.session.get(Student, student_id)
    if not student:
        return jsonify({'success': False, 'message': 'Student not found'}), 404

    db.session.delete(student)
    db.session.commit()

    return jsonify({'success': True, 'message': 'Student deleted'}), 200


# Subjects API
@app.route('/api/subjects', methods=['GET'])
@token_required
def get_subjects():
    subjects = Subject.query.all()
    return jsonify({
        'success': True,
        'subjects': [{
            'id': s.id,
            'name': s.name,
            'code': s.code
        } for s in subjects]
    }), 200


@app.route('/api/subjects', methods=['POST'])
@token_required
def create_subject():
    data = request.get_json()
    name = data.get('name', '').strip()
    code = data.get('code', '').strip()

    if not name or not code:
        return jsonify({'success': False, 'message': 'Name and code required'}), 400

    if Subject.query.filter_by(code=code).first():
        return jsonify({'success': False, 'message': 'Code already exists'}), 400

    subject = Subject(name=name, code=code)
    db.session.add(subject)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Subject created',
        'subject': {
            'id': subject.id,
            'name': subject.name,
            'code': subject.code
        }
    }), 201


@app.route('/api/subjects/<int:subject_id>', methods=['PUT'])
@token_required
def update_subject(subject_id):
    subject = db.session.get(Subject, subject_id)
    if not subject:
        return jsonify({'success': False, 'message': 'Subject not found'}), 404

    data = request.get_json()
    if 'name' in data:
        subject.name = data['name'].strip()
    if 'code' in data:
        code = data['code'].strip()
        if code != subject.code and Subject.query.filter_by(code=code).first():
            return jsonify({'success': False, 'message': 'Code already exists'}), 400
        subject.code = code

    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Subject updated',
        'subject': {
            'id': subject.id,
            'name': subject.name,
            'code': subject.code
        }
    }), 200


@app.route('/api/subjects/<int:subject_id>', methods=['DELETE'])
@token_required
def delete_subject(subject_id):
    subject = db.session.get(Subject, subject_id)
    if not subject:
        return jsonify({'success': False, 'message': 'Subject not found'}), 404

    db.session.delete(subject)
    db.session.commit()

    return jsonify({'success': True, 'message': 'Subject deleted'}), 200


# Marks API
@app.route('/api/marks', methods=['GET'])
@token_required
def get_marks():
    marks = Marks.query.all()
    return jsonify({
        'success': True,
        'marks': [{
            'id': m.id,
            'student_id': m.student_id,
            'student_name': m.student.name,
            'subject_id': m.subject_id,
            'subject_name': m.subject.name,
            'marks_obtained': m.marks_obtained,
            'max_marks': m.max_marks
        } for m in marks]
    }), 200


@app.route('/api/marks', methods=['POST'])
@token_required
def create_marks():
    data = request.get_json()
    student_id = data.get('student_id')
    subject_id = data.get('subject_id')
    marks_obtained = data.get('marks_obtained')
    max_marks = data.get('max_marks')

    if not all([student_id, subject_id, marks_obtained, max_marks]):
        return jsonify({'success': False, 'message': 'All fields required'}), 400

    if not db.session.get(Student, student_id):
        return jsonify({'success': False, 'message': 'Student not found'}), 404
    if not db.session.get(Subject, subject_id):
        return jsonify({'success': False, 'message': 'Subject not found'}), 404

    mark = Marks(student_id=student_id, subject_id=subject_id, 
                 marks_obtained=marks_obtained, max_marks=max_marks)
    db.session.add(mark)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Marks created',
        'mark': {
            'id': mark.id,
            'student_id': mark.student_id,
            'student_name': mark.student.name,
            'subject_id': mark.subject_id,
            'subject_name': mark.subject.name,
            'marks_obtained': mark.marks_obtained,
            'max_marks': mark.max_marks
        }
    }), 201


@app.route('/api/marks/<int:mark_id>', methods=['PUT'])
@token_required
def update_marks(mark_id):
    mark = db.session.get(Marks, mark_id)
    if not mark:
        return jsonify({'success': False, 'message': 'Mark not found'}), 404

    data = request.get_json()
    if 'marks_obtained' in data:
        mark.marks_obtained = data['marks_obtained']
    if 'max_marks' in data:
        mark.max_marks = data['max_marks']

    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Marks updated',
        'mark': {
            'id': mark.id,
            'student_id': mark.student_id,
            'student_name': mark.student.name,
            'subject_id': mark.subject_id,
            'subject_name': mark.subject.name,
            'marks_obtained': mark.marks_obtained,
            'max_marks': mark.max_marks
        }
    }), 200


@app.route('/api/marks/<int:mark_id>', methods=['DELETE'])
@token_required
def delete_marks(mark_id):
    mark = db.session.get(Marks, mark_id)
    if not mark:
        return jsonify({'success': False, 'message': 'Mark not found'}), 404

    db.session.delete(mark)
    db.session.commit()

    return jsonify({'success': True, 'message': 'Marks deleted'}), 200


# Attendance API
@app.route('/api/attendance', methods=['GET'])
@token_required
def get_attendance():
    attendance = Attendance.query.all()
    return jsonify({
        'success': True,
        'attendance': [{
            'id': a.id,
            'student_id': a.student_id,
            'student_name': a.student.name,
            'date': a.date.isoformat(),
            'status': a.status
        } for a in attendance]
    }), 200


@app.route('/api/attendance', methods=['POST'])
@token_required
def create_attendance():
    data = request.get_json()
    student_id = data.get('student_id')
    date = data.get('date')
    status = data.get('status', '').strip()

    if not all([student_id, date, status]):
        return jsonify({'success': False, 'message': 'All fields required'}), 400

    if not db.session.get(Student, student_id):
        return jsonify({'success': False, 'message': 'Student not found'}), 404

    try:
        date_obj = datetime.strptime(date, '%Y-%m-%d').date()
    except ValueError:
        return jsonify({'success': False, 'message': 'Invalid date format'}), 400

    attendance = Attendance(student_id=student_id, date=date_obj, status=status)
    db.session.add(attendance)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Attendance created',
        'attendance': {
            'id': attendance.id,
            'student_id': attendance.student_id,
            'student_name': attendance.student.name,
            'date': attendance.date.isoformat(),
            'status': attendance.status
        }
    }), 201


@app.route('/api/attendance/<int:attendance_id>', methods=['PUT'])
@token_required
def update_attendance(attendance_id):
    attendance = db.session.get(Attendance, attendance_id)
    if not attendance:
        return jsonify({'success': False, 'message': 'Attendance not found'}), 404

    data = request.get_json()
    if 'status' in data:
        attendance.status = data['status'].strip()
    if 'date' in data:
        try:
            attendance.date = datetime.strptime(data['date'], '%Y-%m-%d').date()
        except ValueError:
            return jsonify({'success': False, 'message': 'Invalid date format'}), 400

    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Attendance updated',
        'attendance': {
            'id': attendance.id,
            'student_id': attendance.student_id,
            'student_name': attendance.student.name,
            'date': attendance.date.isoformat(),
            'status': attendance.status
        }
    }), 200


@app.route('/api/attendance/<int:attendance_id>', methods=['DELETE'])
@token_required
def delete_attendance(attendance_id):
    attendance = db.session.get(Attendance, attendance_id)
    if not attendance:
        return jsonify({'success': False, 'message': 'Attendance not found'}), 404

    db.session.delete(attendance)
    db.session.commit()

    return jsonify({'success': True, 'message': 'Attendance deleted'}), 200


if __name__ == '__main__':
    # Database initialization and seeding
    with app.app_context():
        db.create_all()
        
        # Seed admin user (idempotent)
        if User.query.filter_by(username='admin').first() is None:
            admin = User(username='admin')
            admin.set_password('admin123')
            db.session.add(admin)
            db.session.commit()

    host = os.getenv('HOST', '0.0.0.0')
    port = int(os.getenv('PORT', 5000))
    app.run(debug=True, host=host, port=port)

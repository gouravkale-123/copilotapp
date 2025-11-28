// Attendance management

async function loadAttendance() {
    try {
        const response = await apiCall('/api/attendance', 'GET');
        
        if (response.success) {
            populateAttendanceList(response.attendance);
        }
    } catch (error) {
        console.error('Error loading attendance:', error);
        showMessage('Error loading attendance', 'error');
    }
}

async function loadDropdowns() {
    try {
        const studentsResponse = await apiCall('/api/students', 'GET');
        
        if (studentsResponse.success) {
            populateStudentDropdown(studentsResponse.students);
        }
    } catch (error) {
        console.error('Error loading dropdowns:', error);
    }
}

function populateStudentDropdown(students) {
    const select = document.getElementById('studentId');
    if (!select) return;
    
    select.innerHTML = '<option value="">Select Student</option>';
    
    students.forEach(student => {
        const option = document.createElement('option');
        option.value = student.id;
        option.textContent = `${student.name} (${student.email})`;
        select.appendChild(option);
    });
}

function populateAttendanceList(attendance) {
    const tbody = document.getElementById('attendanceList');
    tbody.innerHTML = '';
    
    if (attendance.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="no-data">No attendance records found</td></tr>';
        return;
    }
    
    attendance.forEach(record => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${record.id}</td>
            <td>${escapeHtml(record.student_name)}</td>
            <td>${record.date}</td>
            <td>${escapeHtml(record.status)}</td>
            <td class="actions">
                <div class="action-buttons">
                    <button class="btn btn-warning" onclick="editAttendance(${record.id}, '${record.date}', '${escapeHtml(record.status)}')">Edit</button>
                    <button class="btn btn-danger" onclick="deleteAttendance(${record.id})">Delete</button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text || '';
    return div.innerHTML;
}

function editAttendance(id, date, status) {
    const newDate = prompt('Enter Date (YYYY-MM-DD):', date);
    if (newDate === null) return;
    
    const newStatus = prompt('Enter Status (Present/Absent/Leave):', status);
    if (newStatus === null) return;
    
    updateAttendance(id, newDate, newStatus);
}

async function updateAttendance(id, date, status) {
    try {
        const response = await apiCall(`/api/attendance/${id}`, 'PUT', {
            date: date,
            status: status
        });
        
        if (response.success) {
            showMessage('Attendance updated successfully', 'success');
            loadAttendance();
        } else {
            showMessage(response.message || 'Update failed', 'error');
        }
    } catch (error) {
        console.error('Error updating attendance:', error);
        showMessage('Error updating attendance', 'error');
    }
}

async function deleteAttendance(id) {
    if (!confirm('Are you sure you want to delete this attendance record?')) return;
    
    try {
        const response = await apiCall(`/api/attendance/${id}`, 'DELETE');
        
        if (response.success) {
            showMessage('Attendance deleted successfully', 'success');
            loadAttendance();
        } else {
            showMessage(response.message || 'Delete failed', 'error');
        }
    } catch (error) {
        console.error('Error deleting attendance:', error);
        showMessage('Error deleting attendance', 'error');
    }
}

// Form submission
const attendanceForm = document.getElementById('attendanceForm');
if (attendanceForm) {
    attendanceForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const studentId = document.getElementById('studentId').value;
        const date = document.getElementById('date').value;
        const status = document.getElementById('status').value;
        
        if (!studentId || !date || !status) {
            showMessage('Please fill all fields', 'error');
            return;
        }
        
        try {
            const response = await apiCall('/api/attendance', 'POST', {
                student_id: parseInt(studentId),
                date: date,
                status: status
            });
            
            if (response.success) {
                showMessage('Attendance record added successfully', 'success');
                attendanceForm.reset();
                loadAttendance();
            } else {
                showMessage(response.message || 'Add failed', 'error');
            }
        } catch (error) {
            console.error('Error adding attendance:', error);
            showMessage('Error adding attendance', 'error');
        }
    });
}

// Load data on page load
document.addEventListener('DOMContentLoaded', () => {
    loadDropdowns();
    loadAttendance();
    
    // Set today's date by default
    const dateInput = document.getElementById('date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.value = today;
    }
});

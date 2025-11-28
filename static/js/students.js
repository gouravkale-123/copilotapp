// Students management

async function loadStudents() {
    try {
        const response = await apiCall('/api/students', 'GET');
        
        if (response.success) {
            populateStudentsList(response.students);
            populateStudentDropdown(response.students);
        }
    } catch (error) {
        console.error('Error loading students:', error);
        showMessage('Error loading students', 'error');
    }
}

function populateStudentsList(students) {
    const tbody = document.getElementById('studentList');
    tbody.innerHTML = '';
    
    if (students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="no-data">No students found</td></tr>';
        return;
    }
    
    students.forEach(student => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.id}</td>
            <td>${escapeHtml(student.name)}</td>
            <td>${escapeHtml(student.email)}</td>
            <td>${escapeHtml(student.roll_number || '-')}</td>
            <td>${escapeHtml(student.class_name || '-')}</td>
            <td class="actions">
                <div class="action-buttons">
                    <button class="btn btn-warning" onclick="editStudent(${student.id})">Edit</button>
                    <button class="btn btn-danger" onclick="deleteStudent(${student.id})">Delete</button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function populateStudentDropdown(students) {
    const select = document.getElementById('studentId');
    if (!select) return;
    
    const currentValue = select.value;
    const options = select.querySelectorAll('option:not(:first-child)');
    options.forEach(opt => opt.remove());
    
    students.forEach(student => {
        const option = document.createElement('option');
        option.value = student.id;
        option.textContent = `${student.name} (${student.email})`;
        select.appendChild(option);
    });
    
    if (currentValue) {
        select.value = currentValue;
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text || '';
    return div.innerHTML;
}

function editStudent(id) {
    const rollNumber = prompt('Enter Roll Number:');
    if (rollNumber === null) return;
    
    const className = prompt('Enter Class:');
    if (className === null) return;
    
    updateStudent(id, rollNumber, className);
}

async function updateStudent(id, rollNumber, className) {
    try {
        const response = await apiCall(`/api/students/${id}`, 'PUT', {
            roll_number: rollNumber,
            class_name: className
        });
        
        if (response.success) {
            showMessage('Student updated successfully', 'success');
            loadStudents();
        } else {
            showMessage(response.message || 'Update failed', 'error');
        }
    } catch (error) {
        console.error('Error updating student:', error);
        showMessage('Error updating student', 'error');
    }
}

async function deleteStudent(id) {
    if (!confirm('Are you sure you want to delete this student?')) return;
    
    try {
        const response = await apiCall(`/api/students/${id}`, 'DELETE');
        
        if (response.success) {
            showMessage('Student deleted successfully', 'success');
            loadStudents();
        } else {
            showMessage(response.message || 'Delete failed', 'error');
        }
    } catch (error) {
        console.error('Error deleting student:', error);
        showMessage('Error deleting student', 'error');
    }
}

// Form submission
const studentForm = document.getElementById('studentForm');
if (studentForm) {
    studentForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const rollNumber = document.getElementById('rollNumber').value.trim();
        const className = document.getElementById('className').value.trim();
        
        try {
            const response = await apiCall('/api/students', 'POST', {
                name: name,
                email: email,
                roll_number: rollNumber,
                class_name: className
            });
            
            if (response.success) {
                showMessage('Student added successfully', 'success');
                studentForm.reset();
                loadStudents();
            } else {
                showMessage(response.message || 'Add failed', 'error');
            }
        } catch (error) {
            console.error('Error adding student:', error);
            showMessage('Error adding student', 'error');
        }
    });
}

// Load students on page load
document.addEventListener('DOMContentLoaded', () => {
    loadStudents();
});

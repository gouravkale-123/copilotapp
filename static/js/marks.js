// Marks management

async function loadMarks() {
    try {
        const response = await apiCall('/api/marks', 'GET');
        
        if (response.success) {
            populateMarksList(response.marks);
        }
    } catch (error) {
        console.error('Error loading marks:', error);
        showMessage('Error loading marks', 'error');
    }
}

async function loadDropdowns() {
    try {
        const studentsResponse = await apiCall('/api/students', 'GET');
        const subjectsResponse = await apiCall('/api/subjects', 'GET');
        
        if (studentsResponse.success) {
            populateStudentDropdown(studentsResponse.students);
        }
        
        if (subjectsResponse.success) {
            populateSubjectDropdown(subjectsResponse.subjects);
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

function populateSubjectDropdown(subjects) {
    const select = document.getElementById('subjectId');
    if (!select) return;
    
    select.innerHTML = '<option value="">Select Subject</option>';
    
    subjects.forEach(subject => {
        const option = document.createElement('option');
        option.value = subject.id;
        option.textContent = `${subject.name} (${subject.code})`;
        select.appendChild(option);
    });
}

function populateMarksList(marks) {
    const tbody = document.getElementById('marksList');
    tbody.innerHTML = '';
    
    if (marks.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="no-data">No marks found</td></tr>';
        return;
    }
    
    marks.forEach(mark => {
        const percentage = mark.max_marks > 0 ? ((mark.marks_obtained / mark.max_marks) * 100).toFixed(2) : 0;
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${mark.id}</td>
            <td>${escapeHtml(mark.student_name)}</td>
            <td>${escapeHtml(mark.subject_name)}</td>
            <td>${mark.marks_obtained}</td>
            <td>${mark.max_marks}</td>
            <td>${percentage}%</td>
            <td class="actions">
                <div class="action-buttons">
                    <button class="btn btn-warning" onclick="editMarks(${mark.id}, ${mark.marks_obtained}, ${mark.max_marks})">Edit</button>
                    <button class="btn btn-danger" onclick="deleteMarks(${mark.id})">Delete</button>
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

function editMarks(id, obtained, maxMarks) {
    const newObtained = prompt('Enter Marks Obtained:', obtained);
    if (newObtained === null) return;
    
    const newMax = prompt('Enter Max Marks:', maxMarks);
    if (newMax === null) return;
    
    updateMarks(id, parseInt(newObtained), parseInt(newMax));
}

async function updateMarks(id, marksObtained, maxMarks) {
    try {
        const response = await apiCall(`/api/marks/${id}`, 'PUT', {
            marks_obtained: marksObtained,
            max_marks: maxMarks
        });
        
        if (response.success) {
            showMessage('Marks updated successfully', 'success');
            loadMarks();
        } else {
            showMessage(response.message || 'Update failed', 'error');
        }
    } catch (error) {
        console.error('Error updating marks:', error);
        showMessage('Error updating marks', 'error');
    }
}

async function deleteMarks(id) {
    if (!confirm('Are you sure you want to delete this mark?')) return;
    
    try {
        const response = await apiCall(`/api/marks/${id}`, 'DELETE');
        
        if (response.success) {
            showMessage('Marks deleted successfully', 'success');
            loadMarks();
        } else {
            showMessage(response.message || 'Delete failed', 'error');
        }
    } catch (error) {
        console.error('Error deleting marks:', error);
        showMessage('Error deleting marks', 'error');
    }
}

// Form submission
const marksForm = document.getElementById('marksForm');
if (marksForm) {
    marksForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const studentId = document.getElementById('studentId').value;
        const subjectId = document.getElementById('subjectId').value;
        const marksObtained = document.getElementById('marksObtained').value;
        const maxMarks = document.getElementById('maxMarks').value;
        
        if (!studentId || !subjectId) {
            showMessage('Please select student and subject', 'error');
            return;
        }
        
        try {
            const response = await apiCall('/api/marks', 'POST', {
                student_id: parseInt(studentId),
                subject_id: parseInt(subjectId),
                marks_obtained: parseInt(marksObtained),
                max_marks: parseInt(maxMarks)
            });
            
            if (response.success) {
                showMessage('Marks added successfully', 'success');
                marksForm.reset();
                loadMarks();
            } else {
                showMessage(response.message || 'Add failed', 'error');
            }
        } catch (error) {
            console.error('Error adding marks:', error);
            showMessage('Error adding marks', 'error');
        }
    });
}

// Load data on page load
document.addEventListener('DOMContentLoaded', () => {
    loadDropdowns();
    loadMarks();
});

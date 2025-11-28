// Subjects management

async function loadSubjects() {
    try {
        const response = await apiCall('/api/subjects', 'GET');
        
        if (response.success) {
            populateSubjectsList(response.subjects);
            populateSubjectDropdown(response.subjects);
        }
    } catch (error) {
        console.error('Error loading subjects:', error);
        showMessage('Error loading subjects', 'error');
    }
}

function populateSubjectsList(subjects) {
    const tbody = document.getElementById('subjectList');
    tbody.innerHTML = '';
    
    if (subjects.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="no-data">No subjects found</td></tr>';
        return;
    }
    
    subjects.forEach(subject => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${subject.id}</td>
            <td>${escapeHtml(subject.name)}</td>
            <td>${escapeHtml(subject.code)}</td>
            <td class="actions">
                <div class="action-buttons">
                    <button class="btn btn-warning" onclick="editSubject(${subject.id}, '${escapeHtml(subject.name)}', '${escapeHtml(subject.code)}')">Edit</button>
                    <button class="btn btn-danger" onclick="deleteSubject(${subject.id})">Delete</button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function populateSubjectDropdown(subjects) {
    const select = document.getElementById('subjectId');
    if (!select) return;
    
    const currentValue = select.value;
    const options = select.querySelectorAll('option:not(:first-child)');
    options.forEach(opt => opt.remove());
    
    subjects.forEach(subject => {
        const option = document.createElement('option');
        option.value = subject.id;
        option.textContent = `${subject.name} (${subject.code})`;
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

function editSubject(id, name, code) {
    const newName = prompt('Enter Subject Name:', name);
    if (newName === null) return;
    
    const newCode = prompt('Enter Subject Code:', code);
    if (newCode === null) return;
    
    updateSubject(id, newName, newCode);
}

async function updateSubject(id, name, code) {
    try {
        const response = await apiCall(`/api/subjects/${id}`, 'PUT', {
            name: name,
            code: code
        });
        
        if (response.success) {
            showMessage('Subject updated successfully', 'success');
            loadSubjects();
        } else {
            showMessage(response.message || 'Update failed', 'error');
        }
    } catch (error) {
        console.error('Error updating subject:', error);
        showMessage('Error updating subject', 'error');
    }
}

async function deleteSubject(id) {
    if (!confirm('Are you sure you want to delete this subject?')) return;
    
    try {
        const response = await apiCall(`/api/subjects/${id}`, 'DELETE');
        
        if (response.success) {
            showMessage('Subject deleted successfully', 'success');
            loadSubjects();
        } else {
            showMessage(response.message || 'Delete failed', 'error');
        }
    } catch (error) {
        console.error('Error deleting subject:', error);
        showMessage('Error deleting subject', 'error');
    }
}

// Form submission
const subjectForm = document.getElementById('subjectForm');
if (subjectForm) {
    subjectForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = document.getElementById('name').value.trim();
        const code = document.getElementById('code').value.trim();
        
        try {
            const response = await apiCall('/api/subjects', 'POST', {
                name: name,
                code: code
            });
            
            if (response.success) {
                showMessage('Subject added successfully', 'success');
                subjectForm.reset();
                loadSubjects();
            } else {
                showMessage(response.message || 'Add failed', 'error');
            }
        } catch (error) {
            console.error('Error adding subject:', error);
            showMessage('Error adding subject', 'error');
        }
    });
}

// Load subjects on page load
document.addEventListener('DOMContentLoaded', () => {
    loadSubjects();
});

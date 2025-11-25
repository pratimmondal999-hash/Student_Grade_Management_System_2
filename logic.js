const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
if (!loggedInUser) {
    alert('Please login first.');
    window.location.href = 'login.html';
}

// --- NEW/MODIFIED FUNCTIONS FOR PERSISTENCE ---

/**
 * Generates a unique key for storing student data based on the logged-in user's account identifier.
 * Using a unique key prevents data collision between different user accounts.
 */
function getUserStorageKey() {
    // Assuming 'loggedInUser' contains a unique identifier like a username or email.
    // Replace 'username' with the actual unique key from your loggedInUser object if different.
    const userIdentifier = loggedInUser.username; 
    return `students_${userIdentifier}`;
}

/**
 * Saves the current students array to localStorage under a user-specific key.
 */
function saveStudents() {
    try {
        const key = getUserStorageKey();
        localStorage.setItem(key, JSON.stringify(students));
    } catch (e) {
        console.error("Error saving students to localStorage:", e);
    }
}

/**
 * Loads the students array from localStorage for the currently logged-in user.
 * Initializes the global 'students' array.
 */
function loadStudents() {
    try {
        const key = getUserStorageKey();
        const storedStudents = localStorage.getItem(key);
        return storedStudents ? JSON.parse(storedStudents) : [];
    } catch (e) {
        console.error("Error loading students from localStorage:", e);
        return []; // Return empty array on error
    }
}

// Initialize students by loading saved data for the current user
const students = loadStudents(); 
// --- END NEW/MODIFIED FUNCTIONS ---

const form = document.getElementById('studentForm');
const subjectsContainer = document.getElementById('subjectsContainer');
const addSubjectRowBtn = document.getElementById('addSubjectRow');
const searchInput = document.getElementById('searchInput');
const errorDiv = document.getElementById('error');
const logoutBtn = document.getElementById('logoutBtn');

// ... (createSubjectRow, addInitialRowIfEmpty, addSubjectRowBtn.addEventListener remain unchanged) ...

function createSubjectRow() {
    const row = document.createElement('div');
    row.className = 'subject-row';

    const subjectInput = document.createElement('input');
    subjectInput.type = 'text';
    subjectInput.placeholder = 'Subject';
    subjectInput.className = 'subject-name';

    const markInput = document.createElement('input');
    markInput.type = 'number';
    markInput.placeholder = 'Marks Obtained (0-100)';
    markInput.min = '0';
    markInput.max = '100';
    markInput.className = 'subject-mark';

    const fullMarkInput = document.createElement('input');
    fullMarkInput.type = 'number';
    fullMarkInput.placeholder = 'Full Marks (Default 100)';
    fullMarkInput.min = '1';
    fullMarkInput.value = '100';
    fullMarkInput.className = 'subject-fullmark';

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.textContent = 'Remove';
    removeBtn.className = 'remove-row';
    removeBtn.addEventListener('click', () => {
        subjectsContainer.removeChild(row);
        if (subjectsContainer.children.length === 0) {
            addInitialRowIfEmpty();
        }
    });

    row.appendChild(subjectInput);
    row.appendChild(markInput);
    row.appendChild(fullMarkInput);
    row.appendChild(removeBtn);

    return row;
}

function addInitialRowIfEmpty() {
    if (subjectsContainer.children.length === 0) {
        subjectsContainer.appendChild(createSubjectRow());
    }
}

addInitialRowIfEmpty();

addSubjectRowBtn.addEventListener('click', () => {
    subjectsContainer.appendChild(createSubjectRow());
});


form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('studentName').value.trim();
    const id = Number(document.getElementById('studentId').value);

    if (!name || !id) {
        errorDiv.textContent = 'Please enter student name and ID.';
        return;
    }

    const rows = Array.from(subjectsContainer.querySelectorAll('.subject-row'));
    const subjects = [];

    for (const row of rows) {
        const subjectName = row.querySelector('.subject-name').value.trim();
        const markValue = Number(row.querySelector('.subject-mark').value);
        const fullMarkValue = Number(row.querySelector('.subject-fullmark').value);

        if (
            !subjectName &&
            row.querySelector('.subject-mark').value === '' &&
            row.querySelector('.subject-fullmark').value === ''
        ) {
            continue;
        }

        if (
            !subjectName ||
            Number.isNaN(markValue) ||
            markValue < 0 ||
            markValue > fullMarkValue ||
            Number.isNaN(fullMarkValue) ||
            fullMarkValue <= 0
        ) {
            errorDiv.textContent =
                'Please fill all subject rows correctly (subject, marks ≤ full marks, full marks > 0).';
            return;
        }

        subjects.push({
            subject: subjectName,
            mark: markValue,
            fullMark: fullMarkValue,
        });
    }

    if (subjects.length === 0) {
        errorDiv.textContent = 'Please add at least one subject.';
        return;
    }

    let student = students.find((s) => s.id === id);
    if (!student) {
        student = { name, id, subjects: [] };
        students.push(student);
    } else {
        student.name = name;
        student.subjects = [];
    }

    student.subjects = subjects;

    // --- MODIFICATION: Save data after successful addition/update ---
    saveStudents(); 

    errorDiv.textContent = '';
    updateTable();
    form.reset();
    subjectsContainer.innerHTML = '';
    addInitialRowIfEmpty();
});

function calcTotal(subjects) {
    return subjects.reduce((sum, s) => sum + s.mark, 0);
}

function calcFullMarks(subjects) {
    return subjects.reduce((sum, s) => sum + s.fullMark, 0);
}

function calcPercentage(subjects) {
    if (!subjects.length) return 0;
    const total = calcTotal(subjects);
    const fullMarks = calcFullMarks(subjects);
    return ((total / fullMarks) * 100).toFixed(2);
}

function calcCGPA(percentage) {
    // Note: CGPA calculation is highly dependent on the grading system.
    // This formula (Percentage / 9.5) is a common approximation for CBSE/ICSE in India.
    return (Number(percentage) / 9.5).toFixed(2);
}

function getGrade(percentage) {
    const p = Number(percentage);
    if (p >= 90) return 'A+'
    if (p >= 80) return 'A';
    if (p >= 70) return 'B';
    if (p >= 60) return 'C';
    if (p >= 50) return 'D';
    return 'F';
}

function updateTable(filter = '') {
    const tbody = document.getElementById('studentsTable');
    tbody.innerHTML = '';

    const f = filter.toLowerCase();

    students.forEach((student) => {
        if (
            student.name.toLowerCase().includes(f) ||
            student.id.toString().includes(f)
        ) {
            const tr = document.createElement('tr');

            const total = calcTotal(student.subjects);
            const fullMarks = calcFullMarks(student.subjects);
            const percentage = calcPercentage(student.subjects);
            const cgpa = calcCGPA(percentage);
            const grade = getGrade(percentage);

            const subjectsStr = student.subjects
                .map((s) => `${s.subject}: ${s.mark}/${s.fullMark}`)
                .join(', ');

            tr.innerHTML = `
                <td>${student.name}</td>
                <td>${student.id}</td>
                <td>${subjectsStr}</td>
                <td>${total}</td>
                <td>${fullMarks}</td>
                <td>${percentage}%</td>
                <td>${cgpa}</td>
                <td>${grade}</td>
                <td><button class="delete" onclick="deleteStudent(${student.id})">Delete</button></td>
            `;
            tbody.appendChild(tr);
        }
    });

    updateStatistics();
}

function deleteStudent(id) {
    const index = students.findIndex((s) => s.id === id);
    if (index > -1) {
        students.splice(index, 1);
        // --- MODIFICATION: Save data after deletion ---
        saveStudents(); 
        updateTable();
    }
}

// ... (updateStatistics, logoutBtn.addEventListener, searchInput.addEventListener remain unchanged) ...

function updateStatistics() {
    const allMarks = students.flatMap((s) => s.subjects.map((sub) => sub.mark));
    const statsDiv = document.getElementById('statistics');

    if (!allMarks.length) {
        statsDiv.textContent = '';
        return;
    }

    const total = allMarks.reduce((a, b) => a + b, 0);
    const avg = (total / allMarks.length).toFixed(2);

    statsDiv.textContent = `Class Average Mark: ${avg}`;
}

logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('loggedInUser');
    window.location.href = 'login.html';
});

searchInput.addEventListener('input', (e) => {
    updateTable(e.target.value);
});

window.deleteStudent = deleteStudent;

// Initial call to updateTable remains, ensuring data is displayed on load
updateTable();


let students = JSON.parse(localStorage.getItem("students")) || [];
let attendance = JSON.parse(localStorage.getItem("attendance")) || [];
let marksRecords = JSON.parse(localStorage.getItem("marks")) || [];

let editId = null;

const studentForm = document.getElementById("studentForm");

// Save all data
function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
    localStorage.setItem("attendance", JSON.stringify(attendance));
    localStorage.setItem("marks", JSON.stringify(marksRecords));
}

// Prevent HTML injection when displaying user input
function safe(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// ADD AND EDIT STUDENT
studentForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const roll = document.getElementById("roll").value.trim();
    const email = document.getElementById("email").value.trim();
    const department = document.getElementById("department").value;
    const year = document.getElementById("year").value;

    if (students.some(s => s.roll.toLowerCase() === roll.toLowerCase()
        && s.roll !== editId)) {
        alert("Student ID already exists!");
        return;
    }

    if (editId) {
        const student = students.find(s => s.roll === editId);

        if (student) {
            student.name = name;
            student.roll = roll;
            student.email = email;
            student.department = department;
            student.year = year;
        }

        alert("Student updated successfully!");
        editId = null;

    } else {
        students.push({
            name,
            roll,
            email,
            department,
            year
        });

        alert("Student added successfully!");
    }

    saveData();
    studentForm.reset();
    document.getElementById("formTitle").textContent = "Add New Student";
    document.getElementById("submitBtn").textContent = "Add Student";
    document.getElementById("cancelEdit").hidden = true;

    displayAll();
});

// VIEW STUDENTS
function displayStudents(data = students) {

    const list = document.getElementById("studentList");
    list.innerHTML = "";

    data.forEach(student => {
        list.innerHTML += `
            <tr>
                <td>${safe(student.roll)}</td>
                <td>${safe(student.name)}</td>
                <td>${safe(student.email)}</td>
                <td>${safe(student.department)}</td>
                <td>${safe(student.year)}</td>
                <td>
                    <button class="edit-btn"
                        data-edit="${safe(student.roll)}">
                        Edit
                    </button>

                    <button class="delete-btn"
                        data-delete="${safe(student.roll)}">
                        Delete
                    </button>
                </td>
            </tr>
        `;
    });
}

// EDIT STUDENT
document.getElementById("studentList").addEventListener("click", function (event) {

    const roll = event.target.dataset.edit;

    if (!roll) return;

    const student = students.find(s => s.roll === roll);

    if (!student) return;

    editId = student.roll;

    document.getElementById("name").value = student.name;
    document.getElementById("roll").value = student.roll;
    document.getElementById("email").value = student.email;
    document.getElementById("department").value = student.department;
    document.getElementById("year").value = student.year;

    document.getElementById("formTitle").textContent = "Edit Student";
    document.getElementById("submitBtn").textContent = "Update Student";
    document.getElementById("cancelEdit").hidden = false;

    document.getElementById("add").scrollIntoView();
});

// CANCEL EDIT
document.getElementById("cancelEdit").addEventListener("click", function () {
    editId = null;
    studentForm.reset();

    document.getElementById("formTitle").textContent = "Add New Student";
    document.getElementById("submitBtn").textContent = "Add Student";
    this.hidden = true;
});

// DELETE STUDENT
document.getElementById("studentList").addEventListener("click", function (event) {

    const roll = event.target.dataset.delete;

    if (!roll) return;

    if (confirm("Are you sure you want to delete this student?")) {

        students = students.filter(s => s.roll !== roll);

        attendance = attendance.filter(a => a.roll !== roll);

        marksRecords = marksRecords.filter(m => m.roll !== roll);

        saveData();
        displayAll();

        alert("Student deleted successfully!");
    }
});

// SEARCH STUDENT
document.getElementById("search").addEventListener("input", function () {

    const value = this.value.toLowerCase();

    const filtered = students.filter(s =>
        s.name.toLowerCase().includes(value) ||
        s.roll.toLowerCase().includes(value)
    );

    displayStudents(filtered);
});

// UPDATE STUDENT DROPDOWNS
function updateDropdowns() {

    const options = students.map(s =>
        `<option value="${safe(s.roll)}">${safe(s.name)} (${safe(s.roll)})</option>`
    ).join("");

    document.getElementById("attendanceStudent").innerHTML =
        options || '<option value="">No students available</option>';

    document.getElementById("marksStudent").innerHTML =
        options || '<option value="">No students available</option>';
}

// ATTENDANCE
document.getElementById("attendanceForm").addEventListener("submit", function (event) {

    event.preventDefault();

    const roll = document.getElementById("attendanceStudent").value;
    const date = document.getElementById("attendanceDate").value;
    const status = document.getElementById("attendanceStatus").value;

    if (!students.some(s => s.roll === roll)) {
        alert("Please add a student first!");
        return;
    }

    const existing = attendance.find(a =>
        a.roll === roll && a.date === date
    );

    if (existing) {
        existing.status = status;
    } else {
        attendance.push({ roll, date, status });
    }

    saveData();
    displayAll();

    alert("Attendance saved successfully!");
});

// DISPLAY ATTENDANCE
function displayAttendance() {

    const list = document.getElementById("attendanceList");
    list.innerHTML = "";

    attendance.forEach(a => {

        const student = students.find(s => s.roll === a.roll);

        if (!student) return;

        list.innerHTML += `
            <tr>
                <td>${safe(a.roll)}</td>
                <td>${safe(student.name)}</td>
                <td>${safe(a.date)}</td>
                <td>${safe(a.status)}</td>
            </tr>
        `;
    });
}

// CALCULATE GRADE
function calculateGrade(marks) {

    if (marks >= 90) return "A+";
    if (marks >= 80) return "A";
    if (marks >= 70) return "B";
    if (marks >= 60) return "C";
    if (marks >= 50) return "D";
    if (marks >= 40) return "E";

    return "F";
}

// SAVE MARKS
document.getElementById("marksForm").addEventListener("submit", function (event) {

    event.preventDefault();

    const roll = document.getElementById("marksStudent").value;
    const subject = document.getElementById("subject").value;
    const score = Number(document.getElementById("marks").value);

    if (!students.some(s => s.roll === roll)) {
        alert("Please add a student first!");
        return;
    }

    if (!Number.isFinite(score) || score < 0 || score > 100) {
        alert("Enter marks between 0 and 100!");
        return;
    }

    const existing = marksRecords.find(m =>
        m.roll === roll && m.subject === subject
    );

    if (existing) {
        existing.score = score;
        existing.grade = calculateGrade(score);
    } else {
        marksRecords.push({
            roll,
            subject,
            score,
            grade: calculateGrade(score)
        });
    }

    saveData();
    displayAll();

    this.reset();

    alert("Marks saved successfully!");
});

// DISPLAY MARKS
function displayMarks() {

    const list = document.getElementById("marksList");
    list.innerHTML = "";

    marksRecords.forEach(m => {

        const student = students.find(s => s.roll === m.roll);

        if (!student) return;

        list.innerHTML += `
            <tr>
                <td>${safe(m.roll)}</td>
                <td>${safe(student.name)}</td>
                <td>${safe(m.subject)}</td>
                <td>${m.score}/100</td>
                <td>${safe(m.grade)}</td>
            </tr>
        `;
    });
}

// DASHBOARD STATISTICS
function updateDashboard() {

    const today = new Date().toLocaleDateString("en-CA");

    const todayAttendance = attendance.filter(a => a.date === today);

    document.getElementById("totalStudents").textContent =
        students.length;

    document.getElementById("presentCount").textContent =
        todayAttendance.filter(a => a.status === "Present").length;

    document.getElementById("absentCount").textContent =
        todayAttendance.filter(a => a.status === "Absent").length;

    document.getElementById("marksCount").textContent =
        marksRecords.length;
}

// DISPLAY EVERYTHING
function displayAll() {
    displayStudents();
    displayAttendance();
    displayMarks();
    updateDropdowns();
    updateDashboard();
}

// SET TODAY'S DATE
document.getElementById("attendanceDate").value =
    new Date().toLocaleDateString("en-CA");

// INITIAL DISPLAY
displayAll();

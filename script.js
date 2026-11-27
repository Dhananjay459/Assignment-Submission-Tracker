const quotes = [
    "Due tomorrow? Sounds like a tomorrow problem. 💀",
    "Academic weapon loading... 🔥",
    "Future you will thank you for submitting this early. ✨",
    "Why do today what can be panic-finished at 11:57 PM? 😭",
    "Deadline detected. Anxiety activated. 🚨",
    "Coffee ☕ + Assignments 📚 + Panic 💀",
    "You're not late... you're dramatically on time. 😌",
    "One assignment down = one less thing haunting you. 👻",
    "You had 7 days. You chose the last 7 hours. Respect. 💀",
    "Procrastination level: professionally trained. 🏆",
    "Opening the assignment counts as progress... right? 👀",
    "Currently fighting for my GPA. ⚔️",
    "Powered by caffeine and last-minute motivation. ☕",
    "Student mode: ON. Sanity mode: OFF. 💀",
    "48 hours left? Plenty of time. Probably. 👀",
    "Nothing motivates like a deadline. 🔥",
    "Small progress is still progress. 💪",
    "Congratulations! You opened the tracker instead of Instagram. 🎉",
    "Plot twist: You actually submitted it early. 👀✨",
    "Look at you being responsible! Who are you? 😭👏",
    "No panic. No all-nighter. Just vibes. ✨",
    "Main character energy: assignment submitted. 👑",
    "Remember: Ctrl + S is your best friend. 💾",
    "Let's turn that 'Pending' into a beautiful 'Submitted'. ✅"
];

const STORAGE_KEY = "assignmentTasks";

const sampleTasks = [
    {
        id: 1,
        name: "Digital Electronics Assignment",
        subject: "Digital Electronics",
        deadline: "2026-10-05T23:59",
        priority: "high",
        submitted: false
    },
    {
        id: 2,
        name: "C Programming Lab",
        subject: "Programming in C",
        deadline: "2026-10-07T23:59",
        priority: "medium",
        submitted: false
    },
    {
        id: 3,
        name: "Environmental Science Report",
        subject: "EVS",
        deadline: "2026-10-09T23:59",
        priority: "low",
        submitted: true
    },
    {
        id: 4,
        name: "Mathematics Tutorial",
        subject: "Mathematics",
        deadline: "2026-10-11T23:59",
        priority: "medium",
        submitted: false
    }
];

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || sampleTasks;

function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Demo credentials: change these values before presenting the project.
const TEACHER_LOGIN_ID = "teacher";
const TEACHER_LOGIN_PASSWORD = "teacher123";
let currentRole = "student";
let signedInUser = null;
let selectedLoginRole = "student";

function setLoginRole(role) {
    selectedLoginRole = role === "instructor" ? "instructor" : "student";
    document.getElementById("loginStudentTab").classList.toggle("active", selectedLoginRole === "student");
    document.getElementById("loginTeacherTab").classList.toggle("active", selectedLoginRole === "instructor");
    document.getElementById("loginIdLabel").textContent = selectedLoginRole === "student" ? "Student ID" : "Teacher username";
    document.getElementById("loginId").placeholder = selectedLoginRole === "student" ? "Enter your student ID" : "Enter teacher username";
    document.getElementById("loginPassword").placeholder = selectedLoginRole === "student" ? "Enter your password" : "Enter teacher password";
    document.getElementById("loginHint").textContent = selectedLoginRole === "student"
        ? "Student demo: enter any student ID and password to open the student dashboard."
        : "Demo teacher login: username teacher · password teacher123";
    document.getElementById("loginError").style.display = "none";
}

function handleLogin(event) {
    event.preventDefault();
    const userId = document.getElementById("loginId").value.trim();
    const password = document.getElementById("loginPassword").value;
    const error = document.getElementById("loginError");

    if (!userId || !password) {
        error.textContent = "Please enter your login ID and password.";
        error.style.display = "block";
        return;
    }

    if (selectedLoginRole === "instructor" &&
        (userId !== TEACHER_LOGIN_ID || password !== TEACHER_LOGIN_PASSWORD)) {
        error.textContent = "Invalid teacher username or password.";
        error.style.display = "block";
        return;
    }

    currentRole = selectedLoginRole;
    signedInUser = userId;
    localStorage.setItem("assignmentSession", JSON.stringify({ role: currentRole, user: signedInUser }));
    enterWorkspace();
}

function enterWorkspace() {
    document.getElementById("loginScreen").style.display = "none";
    document.getElementById("assignmentApp").classList.remove("auth-hidden");
    document.querySelectorAll("#mainNavigation button[data-role]").forEach(btn => {
        btn.hidden = btn.dataset.role !== currentRole;
    });
    const description = document.getElementById("roleDescription");
    description.innerHTML = currentRole === "student"
        ? "<strong>Student Mode 🎓</strong>Manage assignments, deadlines and submissions."
        : "<strong>Instructor Mode 🧑‍🏫</strong>Review student work and provide feedback.";
    document.getElementById("sessionUserLabel").textContent =
        (currentRole === "student" ? "Student: " : "Teacher: ") + signedInUser;
    openPage(currentRole === "student" ? "home" : "instructorHome");
    renderInstructor();
}

function logoutUser() {
    localStorage.removeItem("assignmentSession");
    signedInUser = null;
    currentRole = "student";
    document.getElementById("assignmentApp").classList.add("auth-hidden");
    document.getElementById("loginScreen").style.display = "grid";
    document.getElementById("loginForm").reset();
    setLoginRole("student");
}

function openPage(pageId, button) {
    const instructorPages = ["instructorHome", "instructor"];
    if (currentRole === "student" && instructorPages.includes(pageId)) return;
    if (currentRole === "instructor" && !instructorPages.includes(pageId)) return;

    document.querySelectorAll(".page").forEach(page => page.classList.remove("active"));
    const page = document.getElementById(pageId);
    if (page) page.classList.add("active");

    document.querySelectorAll(".navigation button").forEach(btn => btn.classList.remove("active"));
    const activeButton = button || document.querySelector(`#mainNavigation button[onclick*="openPage('${pageId}'"]`);
    if (activeButton) activeButton.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(window.toastTimer);
    window.toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2200);
}

function escapeHTML(text) {
    return String(text)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function getStatus(task) {
    if (task.submitted) return "submitted";

    const deadline = new Date(task.deadline);
    if (deadline.getTime() < Date.now()) return "overdue";

    return "pending";
}

function formatDate(dateString) {
    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) return "No deadline";

    return date.toLocaleString([], {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function renderTasks() {
    const container = document.getElementById("taskRows");
    if (!container) return;

    const search = (document.getElementById("searchInput")?.value || "").toLowerCase();
    const filter = document.getElementById("filterSelect")?.value || "all";

    let filtered = tasks.filter(task => {
        const matchesSearch =
            task.name.toLowerCase().includes(search) ||
            task.subject.toLowerCase().includes(search);

        const status = getStatus(task);
        const matchesFilter = filter === "all" || status === filter;

        return matchesSearch && matchesFilter;
    });

    filtered.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

    if (filtered.length === 0) {
        container.innerHTML = `
            <div style="padding:35px;text-align:center;color:#64748b;">
                No assignments found.
            </div>
        `;
        return;
    }

    container.innerHTML = filtered.map(task => {
        const status = getStatus(task);

        return `
            <div class="task-row">
                <div class="task-name">${escapeHTML(task.name)}</div>
                <div class="task-subject">${escapeHTML(task.subject)}</div>
                <div class="task-date">${formatDate(task.deadline)}</div>
                <div>
                    <span class="status ${status}">
                        ${status === "submitted" ? "Submitted" :
                          status === "overdue" ? "Overdue" : "Pending"}
                    </span>
                </div>
                <div class="task-actions">
                    ${status !== "submitted"
                        ? `<button class="action-btn" onclick="submitTask(${task.id})">✓</button>`
                        : `<button class="action-btn" onclick="submitTask(${task.id})">↩</button>`}
                    <button class="action-btn delete" onclick="deleteTask(${task.id})">🗑</button>
                </div>
            </div>
        `;
    }).join("");
}

function submitTask(id) {
    const task = tasks.find(item => item.id === id);
    if (!task) return;

    task.submitted = !task.submitted;
    if (!task.submitted) {
        task.submittedAt = null;
        task.fileName = "";
        task.fileData = "";
        task.submissionLink = "";
        task.reviewStatus = "not-reviewed";
        task.feedback = "";
        task.marks = "";
    }
    saveTasks();
    updateAll();
    renderSubmissionCentre();
    renderInstructor();
    refreshNotifications();

    showToast(task.submitted ? "Assignment marked submitted." : "Assignment marked pending.");
}

function deleteTask(id) {
    const task = tasks.find(item => item.id === id);
    if (!task) return;

    if (!confirm(`Delete "${task.name}"?`)) return;

    tasks = tasks.filter(item => item.id !== id);
    saveTasks();
    updateAll();

    showToast("Assignment deleted.");
}

document.getElementById("taskForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("taskName").value.trim();
    const subject = document.getElementById("taskSubject").value.trim();
    const deadline = document.getElementById("taskDeadline").value;
    const priority = document.getElementById("taskPriority").value;

    if (!name || !subject || !deadline) {
        showToast("Please fill all fields.");
        return;
    }

    tasks.push({
        id: Date.now(),
        name,
        subject,
        deadline,
        priority,
        submitted: false,
        submittedAt: null,
        fileName: "",
        fileData: "",
        submissionLink: "",
        reviewStatus: "not-reviewed",
        feedback: "",
        marks: ""
    });

    saveTasks();
    this.reset();
    setPriority("medium");

    updateAll();
    openPage("tasks");
    showToast("Assignment added successfully! 📚");
});

function updateStats() {
    const total = tasks.length;
    const submitted = tasks.filter(task => task.submitted).length;
    const pending = tasks.filter(task => !task.submitted && getStatus(task) !== "overdue").length;
    const overdue = tasks.filter(task => getStatus(task) === "overdue").length;

    document.getElementById("totalCount").textContent = total;
    document.getElementById("pendingCount").textContent = pending;
    document.getElementById("submittedCount").textContent = submitted;
    document.getElementById("overdueCount").textContent = overdue;
}

function updateProgress() {
    const total = tasks.length;
    const submitted = tasks.filter(task => task.submitted).length;
    const percent = total ? Math.round((submitted / total) * 100) : 0;

    document.getElementById("homeProgressText").textContent = percent + "%";
    document.getElementById("homeProgressPercent").textContent = percent + "%";
    document.getElementById("homeProgressFill").style.width = percent + "%";

    document.getElementById("bigProgressNumber").textContent = percent + "%";
    document.getElementById("bigProgressLabel").textContent = percent + "%";
    document.getElementById("bigProgressFill").style.width = percent + "%";

    const description = document.getElementById("bigProgressDescription");

    if (percent === 100) {
        description.textContent = "Everything is submitted! You're officially an academic weapon. 👑";
    } else if (percent >= 75) {
        description.textContent = "Almost there! Keep pushing. 🔥";
    } else if (percent >= 50) {
        description.textContent = "Halfway there. Keep the momentum going! 💪";
    } else {
        description.textContent = "Keep going — every submitted assignment counts!";
    }
}

function renderUpcoming() {
    const container = document.getElementById("upcomingList");

    const upcoming = tasks
        .filter(task => !task.submitted)
        .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
        .slice(0, 4);

    if (!upcoming.length) {
        container.innerHTML = `
            <p style="color:#64748b;font-size:13px;">
                No pending assignments. 🎉
            </p>
        `;
        return;
    }

    container.innerHTML = upcoming.map(task => `
        <div class="upcoming-item">
            <div>
                <div class="upcoming-name">${escapeHTML(task.name)}</div>
                <div class="upcoming-subject">${escapeHTML(task.subject)}</div>
            </div>
            <div class="deadline-small">${formatDate(task.deadline)}</div>
        </div>
    `).join("");
}

function updateAchievements() {
    const submitted = tasks.filter(task => task.submitted).length;

    const requirements = [1, 3, 5, 10, 15, 20];

    requirements.forEach((required, index) => {
        const badge = document.getElementById("badge" + (index + 1));

        if (!badge) return;

        if (
            (index === 0 && tasks.length >= required) ||
            (index > 0 && submitted >= required)
        ) {
            badge.classList.remove("locked");
        } else {
            badge.classList.add("locked");
        }
    });
}

function resetData() {
    if (!confirm("Reset all assignments to the demo data?")) return;

    tasks = JSON.parse(JSON.stringify(sampleTasks));
    saveTasks();
    updateAll();

    showToast("Demo data restored.");
}

function toggleDarkMode() {
    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");
    localStorage.setItem("assignmentDarkMode", isDark ? "true" : "false");
}

function loadDarkMode() {
    if (localStorage.getItem("assignmentDarkMode") === "true") {
        document.body.classList.add("dark");
    }
}


/* =====================================================
   GLIDE-STYLE PRIORITY SELECT
===================================================== */

const prioritySelect = document.getElementById("prioritySelect");
const priorityTrigger = document.getElementById("priorityTrigger");
const priorityInput = document.getElementById("taskPriority");
const priorityOptions = document.querySelectorAll(".glide-option");

const priorityData = {
    high: { label: "High", tag: "Important" },
    medium: { label: "Medium", tag: "Normal" },
    low: { label: "Low", tag: "Flexible" }
};

function setPriority(value) {
    if (!priorityData[value]) return;

    priorityInput.value = value;

    const data = priorityData[value];

    priorityTrigger.querySelector(".glide-current").innerHTML = `
        <span class="priority-dot ${value}"></span>
        <span>
            <strong>${data.label}</strong>
            <small>${data.tag}</small>
        </span>
    `;

    priorityOptions.forEach(option => {
        option.classList.toggle(
            "selected",
            option.dataset.value === value
        );
    });
}

priorityTrigger.addEventListener("click", (event) => {
    event.stopPropagation();

    const isOpen = prioritySelect.classList.toggle("open");
    priorityTrigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
});

priorityOptions.forEach(option => {
    option.addEventListener("click", () => {
        setPriority(option.dataset.value);
        prioritySelect.classList.remove("open");
        priorityTrigger.setAttribute("aria-expanded", "false");
    });
});

document.addEventListener("click", (event) => {
    if (!prioritySelect.contains(event.target)) {
        prioritySelect.classList.remove("open");
        priorityTrigger.setAttribute("aria-expanded", "false");
    }
});


/* =====================================================
   ACADEMIC CALENDAR
===================================================== */

const academicEvents = [
    {
        start: "2026-07-27", end: "2026-07-27",
        title: "Commencement of Classes", type: "academic",
        desc: "Autumn Term (Term-I) classes begin."
    },
    {
        start: "2026-08-29", end: "2026-08-29",
        title: "Last Date for Reappear Examination Application", type: "academic",
        desc: "Last date for applying for Reappear Examination."
    },
    {
        start: "2026-09-05", end: "2026-09-05",
        title: "Reappear Examination Begins", type: "exam",
        desc: "Reappear examinations start and continue as scheduled."
    },
    {
        start: "2026-10-01", end: "2026-10-09",
        title: "Mid Term Test (MTT)", type: "exam",
        desc: "Mid Term Test window."
    },
    {
        start: "2026-11-07", end: "2026-11-10",
        title: "Term Break for Students", type: "break",
        desc: "Student term break."
    },
    {
        start: "2026-11-14", end: "2026-11-14",
        title: "Advance Registration Deadline", type: "academic",
        desc: "Completion of advance registration for elective/minor courses for Spring Term."
    },
    {
        start: "2026-12-11", end: "2026-12-11",
        title: "Close of Autumn Term", type: "academic",
        desc: "Autumn Term (Term-I) closes."
    },
    {
        start: "2026-12-13", end: "2026-12-13",
        title: "Preparatory Leave for ETE", type: "academic",
        desc: "Preparatory leave before End Term Examination."
    },
    {
        start: "2026-12-14", end: "2026-12-30",
        title: "End Term Examination (ETE)", type: "exam",
        desc: "End Term Examination window. LPU notes dates are tentative."
    },
    {
        start: "2026-12-31", end: "2027-01-10",
        title: "Winter Vacation", type: "break",
        desc: "Winter vacation for students."
    },
    {
        start: "2027-01-11", end: "2027-01-11",
        title: "Spring Term Classes Begin", type: "academic",
        desc: "Commencement of classes for Spring Term (Term-II)."
    },
    {
        start: "2027-01-12", end: "2027-01-12",
        title: "Publication of Result", type: "academic",
        desc: "Publication of result."
    },
    {
        start: "2027-01-14", end: "2027-01-16",
        title: "Scrutiny of Answer Sheets", type: "academic",
        desc: "Scrutiny by students on the listed dates."
    },
    {
        start: "2027-01-27", end: "2027-01-27",
        title: "Online Grade Sheet Available", type: "academic",
        desc: "Availability of online grade sheet."
    }
];

let calendarCursor = new Date(2026, 9, 1);
let selectedCalendarDate = null;

function dateKey(date) {
    return date.toISOString().slice(0, 10);
}

function parseDateKey(key) {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d);
}

function eventCoversDate(event, key) {
    return key >= event.start && key <= event.end;
}

function eventsForDate(key) {
    return academicEvents.filter(event => eventCoversDate(event, key));
}

function formatEventRange(event) {
    const start = parseDateKey(event.start);
    const end = parseDateKey(event.end);

    const sameDay = event.start === event.end;
    if (sameDay) {
        return start.toLocaleDateString("en-IN", {
            day: "numeric", month: "short", year: "numeric"
        });
    }

    return start.toLocaleDateString("en-IN", {
        day: "numeric", month: "short"
    }) + " – " + end.toLocaleDateString("en-IN", {
        day: "numeric", month: "short", year: "numeric"
    });
}

function renderCalendar() {
    const grid = document.getElementById("calendarGrid");
    const title = document.getElementById("calendarMonthTitle");
    if (!grid || !title) return;

    const year = calendarCursor.getFullYear();
    const month = calendarCursor.getMonth();

    title.textContent = calendarCursor.toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric"
    });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const previousMonthDays = new Date(year, month, 0).getDate();

    grid.innerHTML = "";

    for (let i = firstDay - 1; i >= 0; i--) {
        const day = previousMonthDays - i;
        const date = new Date(year, month - 1, day);
        grid.appendChild(makeCalendarDay(date, true));
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        grid.appendChild(makeCalendarDay(date, false));
    }

    const totalCells = Math.ceil(grid.children.length / 7) * 7;
    let nextDay = 1;
    while (grid.children.length < totalCells) {
        const date = new Date(year, month + 1, nextDay++);
        grid.appendChild(makeCalendarDay(date, true));
    }

    renderUpcomingCalendarEvents();
}

function makeCalendarDay(date, muted) {
    const key = dateKey(date);
    const events = eventsForDate(key);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "calendar-day" + (muted ? " muted-day" : "");

    const todayKey = dateKey(new Date());
    if (key === todayKey) button.classList.add("today");
    if (key === selectedCalendarDate) button.classList.add("selected");

    button.innerHTML = `
        <div class="calendar-day-number">${date.getDate()}</div>
        ${events.slice(0, 2).map(e =>
            `<div class="calendar-event-dot ${e.type}" title="${e.title}"></div>`
        ).join("")}
    `;

    button.onclick = () => {
        selectedCalendarDate = key;
        renderCalendar();
        renderSelectedCalendarDate(key);
    };

    return button;
}

function renderSelectedCalendarDate(key) {
    const box = document.getElementById("selectedCalendarEvents");
    if (!box) return;

    const date = parseDateKey(key);
    const events = eventsForDate(key);

    if (!events.length) {
        box.innerHTML = `
            <div class="event-detail-empty">
                <strong>${date.toLocaleDateString("en-IN", {day:"numeric", month:"long", year:"numeric"})}</strong><br>
                No official academic event is listed for this date.
            </div>`;
        return;
    }

    box.innerHTML = `
        <div style="margin:10px 0 12px;font-weight:800;">
            ${date.toLocaleDateString("en-IN", {weekday:"long", day:"numeric", month:"long", year:"numeric"})}
        </div>
        <div class="calendar-event-list">
            ${events.map(e => `
                <div class="calendar-event ${e.type}">
                    <div class="calendar-event-date">${formatEventRange(e)}</div>
                    <div class="calendar-event-title">${e.title}</div>
                    <div class="calendar-event-desc">${e.desc}</div>
                </div>
            `).join("")}
        </div>
    `;
}

function renderUpcomingCalendarEvents() {
    const box = document.getElementById("calendarUpcomingEvents");
    if (!box) return;

    const today = new Date();
    const todayKey = dateKey(today);

    const upcoming = academicEvents
        .filter(e => e.end >= todayKey)
        .sort((a, b) => a.start.localeCompare(b.start))
        .slice(0, 5);

    box.innerHTML = upcoming.map(e => `
        <div class="calendar-event ${e.type}">
            <div class="calendar-event-date">${formatEventRange(e)}</div>
            <div class="calendar-event-title">${e.title}</div>
            <div class="calendar-event-desc">${e.desc}</div>
        </div>
    `).join("");
}

function changeCalendarMonth(direction) {
    calendarCursor = new Date(
        calendarCursor.getFullYear(),
        calendarCursor.getMonth() + direction,
        1
    );
    selectedCalendarDate = null;
    renderCalendar();
    const box = document.getElementById("selectedCalendarEvents");
    if (box) {
        box.innerHTML = `<div class="event-detail-empty">Select a date to see academic events.</div>`;
    }
}


// =====================================================
// ASSIGNMENT SUBMISSION TRACKER: submissions, reviews & alerts
// =====================================================

function saveExtendedTasks() {
    saveTasks();
    updateAll();
    renderSubmissionCentre();
    renderInstructor();
    refreshNotifications();
}

function renderSubmissionCentre() {
    const taskSelect = document.getElementById("submissionTask");
    const history = document.getElementById("submissionHistory");
    const total = document.getElementById("submissionTotal");
    if (!taskSelect || !history) return;

    const available = tasks.filter(t => !t.submitted);
    taskSelect.innerHTML = available.length
        ? available.map(t => `<option value="${t.id}">${escapeHTML(t.name)} — ${escapeHTML(t.subject)}</option>`).join("")
        : `<option value="">No pending assignments</option>`;

    const submitted = tasks.filter(t => t.submitted).sort((a,b) => new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0));
    total.textContent = `${submitted.length} record${submitted.length === 1 ? "" : "s"}`;
    history.innerHTML = submitted.length ? submitted.map(t => `
        <div class="feature-item">
            <div>
                <strong>${escapeHTML(t.name)}</strong>
                <p>${escapeHTML(t.subject)} · Submitted ${t.submittedAt ? new Date(t.submittedAt).toLocaleString() : "date not recorded"}</p>
                <p>${t.fileName ? `File: ${escapeHTML(t.fileName)}` : "No file attached"} ${t.submissionLink ? `· <a href="${escapeHTML(t.submissionLink)}" target="_blank" rel="noopener">Open submitted link</a>` : ""}</p>
                <p>Review: <span class="status-pill ${t.reviewStatus === "reviewed" ? "good" : t.reviewStatus === "correction" ? "warn" : ""}">${t.reviewStatus === "reviewed" ? "Approved" : t.reviewStatus === "correction" ? "Needs correction" : "Awaiting review"}</span>
                ${t.marks !== "" && t.marks != null ? ` · Marks: ${escapeHTML(t.marks)}/100` : ""}</p>
                ${t.feedback ? `<p><b>Feedback:</b> ${escapeHTML(t.feedback)}</p>` : ""}
            </div>
            <div class="feature-item-actions">
                ${t.fileData ? `<a download="${escapeHTML(t.fileName || "submission")}" href="${t.fileData}">Download file</a>` : ""}
                <button class="text-btn" onclick="reopenSubmission(${t.id})">Reopen</button>
            </div>
        </div>`).join("") : `<div class="empty-feature">No submissions yet. Choose an assignment above to submit your work.</div>`;
}

document.getElementById("submissionForm")?.addEventListener("submit", async function(event) {
    event.preventDefault();
    const id = Number(document.getElementById("submissionTask").value);
    const task = tasks.find(t => t.id === id);
    const fileInput = document.getElementById("submissionFile");
    const file = fileInput.files[0];
    const link = document.getElementById("submissionLink").value.trim();

    if (!task) return showToast("Please add a pending assignment first.");
    if (!file && !link) return showToast("Attach a file or paste a submission link.");
    if (file && file.size > 2 * 1024 * 1024) return showToast("File is larger than 2 MB. Please use a cloud link instead.");
    if (link && !/^https?:\/\//i.test(link)) return showToast("Please enter a valid http or https link.");

    if (file) {
        const reader = new FileReader();
        reader.onload = () => {
            task.fileName = file.name;
            task.fileData = reader.result;
            finishSubmission(task, link);
        };
        reader.onerror = () => showToast("Could not read that file. Try again.");
        reader.readAsDataURL(file);
    } else {
        task.fileName = "";
        task.fileData = "";
        finishSubmission(task, link);
    }
});

function finishSubmission(task, link) {
    task.submitted = true;
    task.submittedAt = new Date().toISOString();
    task.submissionLink = link;
    task.reviewStatus = "not-reviewed";
    task.feedback = "";
    task.marks = "";
    saveExtendedTasks();
    document.getElementById("submissionForm").reset();
    showToast("Work submitted successfully! 🎉");
}

function reopenSubmission(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    if (!confirm("Reopen this assignment? Its current submission and review will be cleared.")) return;
    task.submitted = false;
    task.submittedAt = null;
    task.fileName = "";
    task.fileData = "";
    task.submissionLink = "";
    task.reviewStatus = "not-reviewed";
    task.feedback = "";
    task.marks = "";
    saveExtendedTasks();
    showToast("Assignment reopened.");
}

function renderInstructor() {
    const queue = document.getElementById("instructorQueue");
    const select = document.getElementById("reviewTask");
    const count = document.getElementById("reviewPendingCount");
    if (!queue || !select) return;
    const submitted = tasks.filter(t => t.submitted);
    const awaiting = submitted.filter(t => t.reviewStatus !== "reviewed");
    const reviewed = submitted.length - awaiting.length;
    count.textContent = `${awaiting.length} pending`;
    const totalEl = document.getElementById("instructorTotal");
    const pendingEl = document.getElementById("instructorPending");
    const reviewedEl = document.getElementById("instructorReviewed");
    const recentEl = document.getElementById("instructorRecent");
    if (totalEl) totalEl.textContent = submitted.length;
    if (pendingEl) pendingEl.textContent = awaiting.length;
    if (reviewedEl) reviewedEl.textContent = reviewed;
    if (recentEl) recentEl.innerHTML = submitted.length ? [...submitted].sort((a,b) => new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0)).slice(0,5).map(t => `
        <div class="feature-item"><div><strong>${escapeHTML(t.name)}</strong><p>${escapeHTML(t.subject)} · ${t.submittedAt ? new Date(t.submittedAt).toLocaleString() : "Submission date unavailable"}</p></div><span class="status-pill ${t.reviewStatus === "reviewed" ? "good" : t.reviewStatus === "correction" ? "warn" : ""}">${t.reviewStatus === "reviewed" ? "Reviewed" : t.reviewStatus === "correction" ? "Correction needed" : "Awaiting review"}</span></div>`).join("") : `<div class="empty-feature">No student submissions yet.</div>`;
    queue.innerHTML = awaiting.length ? awaiting.map(t => `
        <div class="feature-item">
            <div><strong>${escapeHTML(t.name)}</strong><p>${escapeHTML(t.subject)} · ${t.submittedAt ? new Date(t.submittedAt).toLocaleString() : "Submission date unavailable"}</p>
            <p>${t.fileName ? `File: ${escapeHTML(t.fileName)}` : "No file"} ${t.submissionLink ? `· <a href="${escapeHTML(t.submissionLink)}" target="_blank" rel="noopener">Open link</a>` : ""}</p></div>
            <span class="status-pill ${t.reviewStatus === "correction" ? "warn" : ""}">${t.reviewStatus === "correction" ? "Correction needed" : "Awaiting review"}</span>
        </div>`).join("") : `<div class="empty-feature">Everything is reviewed. No submissions are waiting.</div>`;

    select.innerHTML = submitted.length
        ? submitted.map(t => `<option value="${t.id}">${escapeHTML(t.name)} — ${escapeHTML(t.subject)}</option>`).join("")
        : `<option value="">No submitted assignments</option>`;
}

document.getElementById("reviewForm")?.addEventListener("submit", function(event) {
    event.preventDefault();
    const id = Number(document.getElementById("reviewTask").value);
    const task = tasks.find(t => t.id === id && t.submitted);
    if (!task) return showToast("Select a submitted assignment.");
    const marksText = document.getElementById("reviewMarks").value;
    const feedback = document.getElementById("reviewFeedback").value.trim();
    if (marksText !== "" && (Number(marksText) < 0 || Number(marksText) > 100)) return showToast("Marks must be between 0 and 100.");
    task.marks = marksText === "" ? "" : Number(marksText);
    task.feedback = feedback;
    task.reviewStatus = document.getElementById("reviewStatus").value;
    saveExtendedTasks();
    showToast("Instructor review saved.");
});

function refreshNotifications() {
    const list = document.getElementById("notificationList");
    if (!list) return;
    const now = Date.now();
    const alerts = [];
    tasks.forEach(t => {
        if (t.submitted && t.feedback) {
            alerts.push({type:"good", title:`Feedback received: ${t.name}`, detail:t.feedback, time:t.submittedAt || ""});
        } else if (!t.submitted) {
            const remaining = new Date(t.deadline).getTime() - now;
            if (remaining < 0) alerts.push({type:"bad", title:`Overdue: ${t.name}`, detail:`Deadline was ${formatDate(t.deadline)}.`, time:t.deadline});
            else if (remaining <= 48 * 60 * 60 * 1000) alerts.push({type:"warn", title:`Due soon: ${t.name}`, detail:`Deadline: ${formatDate(t.deadline)}.`, time:t.deadline});
        }
    });
    alerts.sort((a,b) => new Date(a.time || 0) - new Date(b.time || 0));
    list.innerHTML = alerts.length ? alerts.map(a => `<div class="feature-item"><div><strong>${escapeHTML(a.title)}</strong><p>${escapeHTML(a.detail)}</p></div><span class="status-pill ${a.type}">${a.type === "bad" ? "Overdue" : a.type === "warn" ? "Due soon" : "Feedback"}</span></div>`).join("") : `<div class="empty-feature">You're all caught up. No urgent assignment alerts.</div>`;
}

function enableBrowserNotifications() {
    if (!("Notification" in window)) return showToast("This browser does not support notifications.");
    Notification.requestPermission().then(permission => {
        if (permission === "granted") {
            new Notification("Assignment Manager", {body:"Browser alerts are enabled. Check the Notifications page for current deadlines."});
            showToast("Browser notification permission enabled.");
        } else showToast("Notification permission was not granted.");
    });
}

function updateQuote() {
    const quote = quotes[Math.floor(Math.random() * quotes.length)];
    document.getElementById("quote").textContent = quote;
}

function updateAll() {
    updateStats();
    renderTasks();
    renderUpcoming();
    updateProgress();
    updateAchievements();
    renderSubmissionCentre();
    renderInstructor();
    refreshNotifications();
}

loadDarkMode();
updateQuote();
updateAll();
renderCalendar();

// Restore the demo session on this browser, if one exists.
const savedSession = JSON.parse(localStorage.getItem("assignmentSession") || "null");
if (savedSession && (savedSession.role === "student" || savedSession.role === "instructor") && savedSession.user) {
    currentRole = savedSession.role;
    signedInUser = savedSession.user;
    enterWorkspace();
} else {
    document.getElementById("loginScreen").style.display = "grid";
    document.getElementById("assignmentApp").classList.add("auth-hidden");
}

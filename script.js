
// ==========================================
// COLLEGE EVENT MANAGEMENT SYSTEM
// JavaScript Functionality
// ==========================================

const getData = (key, fallback = []) => {
    try {
        return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch {
        return fallback;
    }
};

let events = getData("cems_events");
let registrations = getData("cems_registrations");
let proposals = getData("cems_proposals");
let venues = getData("cems_venues");
let schedules = getData("cems_schedules");
let volunteers = getData("cems_volunteers");
let attendance = getData("cems_attendance");
let feedback = getData("cems_feedback");
let notifications = getData("cems_notifications");
let currentUser = getData("cems_user", null);

function saveData() {
    localStorage.setItem("cems_events", JSON.stringify(events));
    localStorage.setItem("cems_registrations", JSON.stringify(registrations));
    localStorage.setItem("cems_proposals", JSON.stringify(proposals));
    localStorage.setItem("cems_venues", JSON.stringify(venues));
    localStorage.setItem("cems_schedules", JSON.stringify(schedules));
    localStorage.setItem("cems_volunteers", JSON.stringify(volunteers));
    localStorage.setItem("cems_attendance", JSON.stringify(attendance));
    localStorage.setItem("cems_feedback", JSON.stringify(feedback));
    localStorage.setItem("cems_notifications", JSON.stringify(notifications));
}

function showMessage(message) {
    alert(message);
}

function addNotification(message) {
    notifications.unshift({
        id: Date.now(),
        message,
        date: new Date().toLocaleString()
    });
    saveData();
    renderNotifications();
}

function safeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// ==========================================
// LOGIN AND LOGOUT
// ==========================================

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("userName").value.trim();
    const role = document.getElementById("userRole").value;

    if (!name || !role) {
        showMessage("Please enter your name and select a role.");
        return;
    }

    currentUser = { name, role };
    localStorage.setItem("cems_user", JSON.stringify(currentUser));

    showMessage("Welcome " + name + "! You are logged in as " + role + ".");
    updateDashboard();
});

document.getElementById("logoutBtn").addEventListener("click", function () {
    currentUser = null;
    localStorage.removeItem("cems_user");
    showMessage("You have logged out.");
    document.getElementById("userName").value = "";
    document.getElementById("userRole").value = "";
});

// ==========================================
// DASHBOARD
// ==========================================

function updateDashboard() {
    const dashboard = document.getElementById("dashboard");

    if (currentUser) {
        dashboard.querySelector("h3").textContent =
            "Welcome, " + currentUser.name + "!";
    } else {
        dashboard.querySelector("h3").textContent = "Welcome to campus events";
    }

    renderEvents();
    renderRegistrations();
    renderProposals();
    renderSchedules();
    renderVolunteers();
    renderAttendance();
    renderNotifications();
    renderAdmin();
    renderFeedback();
    updateSelectOptions();
}

function renderFeaturedEvents() {
    const container = document.getElementById("featuredEvents");

    container.innerHTML = events.slice(0, 3).map(event => `
        <article class="event-card">
            <h3>${safeText(event.name)}</h3>
            <p>Category: ${safeText(event.category)}</p>
            <p>Date: ${safeText(event.date)}</p>
            <p>${safeText(event.description)}</p>
        </article>
    `).join("") || "<p>No featured events available.</p>";
}

// ==========================================
// EVENT MANAGEMENT
// ==========================================

document.getElementById("eventForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const event = {
        id: Date.now(),
        name: document.getElementById("eventName").value.trim(),
        category: document.getElementById("eventCategory").value,
        date: document.getElementById("eventDate").value,
        limit: Number(document.getElementById("participantLimit").value),
        description: document.getElementById("eventDescription").value.trim()
    };

    if (!event.name || !event.category || !event.date ||
        event.limit < 1 || !event.description) {
        showMessage("Please enter valid event details.");
        return;
    }

    events.push(event);
    saveData();

    this.reset();
    updateDashboard();
    addNotification("New event published: " + event.name);
    showMessage("Event added successfully!");
});

function renderEvents() {
    const container = document.getElementById("eventsList");
    const category = document.getElementById("categoryFilter").value;
    const availability = document.getElementById("availabilityFilter").value;

    const filtered = events.filter(event => {
        const registered = registrations.filter(
            r => r.eventId === event.id
        ).length;

        const isFull = registered >= event.limit;

        return (category === "All" || event.category === category) &&
            (availability === "All" ||
             (availability === "Full" && isFull) ||
             (availability === "Available" && !isFull));
    });

    container.innerHTML = filtered.map(event => {
        const count = registrations.filter(
            r => r.eventId === event.id
        ).length;

        const full = count >= event.limit;

        return `
            <article class="event-card">
                <h3>${safeText(event.name)}</h3>
                <p>Category: ${safeText(event.category)}</p>
                <p>Date: ${safeText(event.date)}</p>
                <p>Participants: ${count} / ${event.limit}</p>
                <p>${safeText(event.description)}</p>
                <span class="status ${full ? "full" : "available"}">
                    ${full ? "Full" : "Seats Available"}
                </span>
            </article>
        `;
    }).join("") || "<p>No events found.</p>";

    renderFeaturedEvents();
}

document.getElementById("categoryFilter").addEventListener("change", renderEvents);
document.getElementById("availabilityFilter").addEventListener("change", renderEvents);

// ==========================================
// EVENT REGISTRATION
// ==========================================

document.getElementById("registrationForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const studentName = document.getElementById("studentName").value.trim();
    const rollNumber = document.getElementById("rollNumber").value.trim();
    const eventId = Number(document.getElementById("eventSelect").value);

    const event = events.find(item => item.id === eventId);

    if (!event) {
        showMessage("Please select a valid event.");
        return;
    }

    const duplicate = registrations.some(r =>
        r.rollNumber.toLowerCase() === rollNumber.toLowerCase() &&
        r.eventId === eventId
    );

    if (duplicate) {
        showMessage("You have already registered for this event.");
        return;
    }

    const count = registrations.filter(r => r.eventId === eventId).length;

    if (count >= event.limit) {
        showMessage("Sorry! This event is full.");
        return;
    }

    registrations.push({
        id: Date.now(),
        studentName,
        rollNumber,
        eventId,
        status: "Registered"
    });

    saveData();
    this.reset();
    updateDashboard();

    addNotification(studentName + " registered for " + event.name);
    showMessage("Registration successful!");
});

function renderRegistrations() {
    const container = document.getElementById("myRegistrationsList");

    container.innerHTML = registrations.map(reg => {
        const event = events.find(e => e.id === reg.eventId);

        return `
            <article class="record-card">
                <h3>${safeText(event?.name || "Event unavailable")}</h3>
                <p>Student: ${safeText(reg.studentName)}</p>
                <p>Roll Number: ${safeText(reg.rollNumber)}</p>
                <p>Status: ${safeText(reg.status)}</p>
                <button type="button" onclick="cancelRegistration(${reg.id})">
                    Cancel Registration
                </button>
            </article>
        `;
    }).join("") || "<p>No registrations yet.</p>";
}

function cancelRegistration(id) {
    if (!confirm("Are you sure you want to cancel this registration?")) return;

    registrations = registrations.filter(r => r.id !== id);
    saveData();
    updateDashboard();
    showMessage("Registration cancelled.");
}

// ==========================================
// EVENT PROPOSALS
// ==========================================

document.getElementById("proposalForm").addEventListener("submit", function (e) {
    e.preventDefault();

    proposals.push({
        id: Date.now(),
        name: document.getElementById("proposalName").value.trim(),
        category: document.getElementById("proposalCategory").value,
        date: document.getElementById("proposalDate").value,
        participants: Number(document.getElementById("expectedParticipants").value),
        venue: document.getElementById("preferredVenue").value.trim(),
        description: document.getElementById("proposalDescription").value.trim(),
        status: "Pending"
    });

    saveData();
    this.reset();
    renderProposals();
    addNotification("A new event proposal has been submitted.");
    showMessage("Proposal submitted successfully!");
});

function renderProposals() {
    const container = document.getElementById("proposalsList");

    container.innerHTML = proposals.map(proposal => `
        <article class="record-card">
            <h3>${safeText(proposal.name)}</h3>
            <p>Category: ${safeText(proposal.category)}</p>
            <p>Date: ${safeText(proposal.date)}</p>
            <p>Expected participants: ${proposal.participants}</p>
            <p>Preferred venue: ${safeText(proposal.venue)}</p>
            <p>Description: ${safeText(proposal.description)}</p>
            <p>Status: <strong>${safeText(proposal.status)}</strong></p>
            ${proposal.status === "Pending" ? `
                <button type="button" onclick="approveProposal(${proposal.id})">
                    Approve
                </button>
                <button type="button" class="danger"
                    onclick="rejectProposal(${proposal.id})">
                    Reject
                </button>
            ` : ""}
        </article>
    `).join("") || "<p>No event proposals submitted.</p>";
}

function approveProposal(id) {
    const proposal = proposals.find(p => p.id === id);
    if (!proposal) return;

    proposal.status = "Approved";

    events.push({
        id: Date.now(),
        name: proposal.name,
        category: proposal.category,
        date: proposal.date,
        limit: proposal.participants,
        description: proposal.description
    });

    saveData();
    updateDashboard();
    addNotification("Event proposal approved: " + proposal.name);
    showMessage("Proposal approved and event published!");
}

function rejectProposal(id) {
    const proposal = proposals.find(p => p.id === id);
    if (!proposal) return;

    proposal.status = "Rejected";
    saveData();
    renderProposals();
    addNotification("Event proposal rejected: " + proposal.name);
    showMessage("Proposal rejected.");
}

// ==========================================
// VENUE MANAGEMENT
// ==========================================

document.getElementById("venueForm").addEventListener("submit", function (e) {
    e.preventDefault();

    venues.push({
        id: Date.now(),
        name: document.getElementById("venueName").value.trim(),
        location: document.getElementById("venueLocation").value.trim(),
        capacity: Number(document.getElementById("venueCapacity").value)
    });

    saveData();
    this.reset();
    updateDashboard();
    showMessage("Venue added successfully!");
});

function renderVenues() {
    const container = document.getElementById("venueList");

    container.innerHTML = venues.map(venue => `
        <article class="record-card">
            <h3>${safeText(venue.name)}</h3>
            <p>Location: ${safeText(venue.location)}</p>
            <p>Capacity: ${venue.capacity}</p>
            <button type="button" class="danger"
                onclick="deleteVenue(${venue.id})">Delete Venue</button>
        </article>
    `).join("") || "<p>No venues added.</p>";
}

function deleteVenue(id) {
    if (!confirm("Delete this venue?")) return;

    venues = venues.filter(v => v.id !== id);
    saveData();
    updateDashboard();
}

// ==========================================
// SCHEDULE MANAGEMENT
// ==========================================

document.getElementById("scheduleForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const start = document.getElementById("startDateTime").value;
    const end = document.getElementById("endDateTime").value;

    if (new Date(end) <= new Date(start)) {
        showMessage("End date and time must be after the start date and time.");
        return;
    }

    const eventId = Number(document.getElementById("scheduleEvent").value);
    const venueId = Number(document.getElementById("scheduleVenue").value);

    const event = events.find(e => e.id === eventId);
    const venue = venues.find(v => v.id === venueId);

    if (!event || !venue) {
        showMessage("Please select a valid event and venue.");
        return;
    }

    schedules.push({
        id: Date.now(),
        eventId,
        venueId,
        start,
        end
    });

    saveData();
    this.reset();
    updateDashboard();
    addNotification("Schedule saved for " + event.name);
    showMessage("Schedule saved successfully!");
});

function renderSchedules() {
    const container = document.getElementById("savedSchedules");

    container.innerHTML = schedules.map(schedule => {
        const event = events.find(e => e.id === schedule.eventId);
        const venue = venues.find(v => v.id === schedule.venueId);

        return `
            <article class="record-card">
                <h3>${safeText(event?.name || "Event unavailable")}</h3>
                <p>Venue: ${safeText(venue?.name || "Venue unavailable")}</p>
                <p>Start: ${safeText(schedule.start)}</p>
                <p>End: ${safeText(schedule.end)}</p>
                <button type="button" class="danger"
                    onclick="deleteSchedule(${schedule.id})">Delete Schedule</button>
            </article>
        `;
    }).join("") || "<p>No schedules saved.</p>";
}

function deleteSchedule(id) {
    schedules = schedules.filter(s => s.id !== id);
    saveData();
    updateDashboard();
}

// ==========================================
// VOLUNTEER MANAGEMENT
// ==========================================

document.getElementById("volunteerForm").addEventListener("submit", function (e) {
    e.preventDefault();

    volunteers.push({
        id: Date.now(),
        eventId: Number(document.getElementById("volunteerEvent").value),
        name: document.getElementById("volunteerName").value.trim(),
        roll: document.getElementById("volunteerRoll").value.trim(),
        responsibility: document.getElementById("responsibility").value.trim()
    });

    saveData();
    this.reset();
    updateDashboard();
    showMessage("Volunteer assigned successfully!");
});

function renderVolunteers() {
    const container = document.getElementById("volunteerList");

    container.innerHTML = volunteers.map(volunteer => {
        const event = events.find(e => e.id === volunteer.eventId);

        return `
            <article class="record-card">
                <h3>${safeText(volunteer.name)}</h3>
                <p>Roll Number: ${safeText(volunteer.roll)}</p>
                <p>Event: ${safeText(event?.name || "Event unavailable")}</p>
                <p>Responsibility: ${safeText(volunteer.responsibility)}</p>
            </article>
        `;
    }).join("") || "<p>No volunteers assigned.</p>";
}

// ==========================================
// ATTENDANCE MANAGEMENT
// ==========================================

document.getElementById("attendanceEvent").addEventListener("change", renderAttendance);

function renderAttendance() {
    const eventId = Number(document.getElementById("attendanceEvent").value);
    const container = document.getElementById("attendanceList");

    if (!eventId) {
        container.innerHTML = "<p>Select an event to manage attendance.</p>";
        return;
    }

    const participants = registrations.filter(r => r.eventId === eventId);

    container.innerHTML = participants.map(reg => {
        const record = attendance.find(a =>
            a.eventId === eventId && a.rollNumber === reg.rollNumber
        );

        return `
            <article class="record-card">
                <p>${safeText(reg.studentName)} (${safeText(reg.rollNumber)})</p>
                <p>Attendance: ${record?.present ? "Present" : "Not marked"}</p>
                <button type="button"
                    onclick="markAttendance(${eventId}, '${encodeURIComponent(reg.rollNumber)}', true)">
                    Mark Present
                </button>
                <button type="button" class="secondary"
                    onclick="markAttendance(${eventId}, '${encodeURIComponent(reg.rollNumber)}', false)">
                    Mark Absent
                </button>
            </article>
        `;
    }).join("") || "<p>No registered participants for this event.</p>";
}

function markAttendance(eventId, encodedRoll, present) {
    const rollNumber = decodeURIComponent(encodedRoll);

    const existing = attendance.find(a =>
        a.eventId === eventId && a.rollNumber === rollNumber
    );

    if (existing) {
        existing.present = present;
    } else {
        attendance.push({ eventId, rollNumber, present });
    }

    saveData();
    renderAttendance();
    showMessage("Attendance updated.");
}

// ==========================================
// FEEDBACK MANAGEMENT
// ==========================================

document.getElementById("feedbackForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const eventId = Number(document.getElementById("feedbackEvent").value);
    const event = events.find(e => e.id === eventId);

    if (!event) {
        showMessage("Please select an event.");
        return;
    }

    feedback.push({
        id: Date.now(),
        eventId,
        rating: Number(document.getElementById("rating").value),
        comments: document.getElementById("comments").value.trim()
    });

    saveData();
    this.reset();
    updateDashboard();
    addNotification("New feedback received for " + event.name);
    showMessage("Thank you for your feedback!");
});

function renderFeedback() {
    const container = document.getElementById("feedbackReport");

    container.innerHTML = feedback.map(item => {
        const event = events.find(e => e.id === item.eventId);

        return `
            <article class="record-card">
                <h3>${safeText(event?.name || "Event unavailable")}</h3>
                <p>Rating: ${item.rating} / 5</p>
                <p>Comments: ${safeText(item.comments || "No comments")}</p>
            </article>
        `;
    }).join("") || "<p>No feedback received yet.</p>";
}

// ==========================================
// NOTIFICATIONS
// ==========================================

function renderNotifications() {
    const container = document.getElementById("notificationList");

    container.innerHTML = notifications.map(item => `
        <article class="record-card">
            <p>${safeText(item.message)}</p>
            <small>${safeText(item.date)}</small>
        </article>
    `).join("") || "<p>No notifications available.</p>";
}

// ==========================================
// ADMIN DASHBOARD
// ==========================================

function renderAdmin() {
    const container = document.getElementById("manageEvents");

    container.innerHTML = events.map(event => `
        <article class="record-card">
            <h3>${safeText(event.name)}</h3>
            <p>Category: ${safeText(event.category)}</p>
            <p>Date: ${safeText(event.date)}</p>
            <p>Participant limit: ${event.limit}</p>
            <button type="button" class="danger"
                onclick="deleteEvent(${event.id})">Delete Event</button>
        </article>
    `).join("") || "<p>No events available.</p>";

    document.getElementById("registeredParticipants").innerHTML =
        registrations.map(reg => {
            const event = events.find(e => e.id === reg.eventId);

            return `
                <article class="record-card">
                    <p>Name: ${safeText(reg.studentName)}</p>
                    <p>Roll Number: ${safeText(reg.rollNumber)}</p>
                    <p>Event: ${safeText(event?.name || "Event unavailable")}</p>
                </article>
            `;
        }).join("") || "<p>No registered participants.</p>";

    renderVenues();
    renderFeedback();
}

function deleteEvent(id) {
    if (!confirm("Are you sure you want to delete this event?")) return;

    events = events.filter(e => e.id !== id);
    registrations = registrations.filter(r => r.eventId !== id);
    schedules = schedules.filter(s => s.eventId !== id);
    volunteers = volunteers.filter(v => v.eventId !== id);
    attendance = attendance.filter(a => a.eventId !== id);
    feedback = feedback.filter(f => f.eventId !== id);

    saveData();
    updateDashboard();
    showMessage("Event deleted successfully.");
}

// ==========================================
// DROPDOWN OPTIONS
// ==========================================

function updateSelectOptions() {
    const eventDropdowns = [
        "eventSelect",
        "scheduleEvent",
        "volunteerEvent",
        "attendanceEvent",
        "feedbackEvent"
    ];

    eventDropdowns.forEach(id => {
        const select = document.getElementById(id);
        const previousValue = select.value;

        select.innerHTML = '<option value="">Select event</option>' +
            events.map(event => `
                <option value="${event.id}">${safeText(event.name)}</option>
            `).join("");

        if (events.some(event => String(event.id) === previousValue)) {
            select.value = previousValue;
        }
    });

    const venueDropdown = document.getElementById("scheduleVenue");
    const previousVenue = venueDropdown.value;

    venueDropdown.innerHTML = '<option value="">Select venue</option>' +
        venues.map(venue => `
            <option value="${venue.id}">${safeText(venue.name)}</option>
        `).join("");

    if (venues.some(venue => String(venue.id) === previousVenue)) {
        venueDropdown.value = previousVenue;
    }
}

// ==========================================
// EXPORT REGISTRATIONS AS CSV
// ==========================================

document.getElementById("exportBtn").addEventListener("click", function () {
    if (registrations.length === 0) {
        showMessage("There are no registrations to export.");
        return;
    }

    const rows = [
        ["Student Name", "Roll Number", "Event", "Status"],
        ...registrations.map(reg => {
            const event = events.find(e => e.id === reg.eventId);
            return [
                reg.studentName,
                reg.rollNumber,
                event?.name || "Event unavailable",
                reg.status
            ];
        })
    ];

    const csv = rows.map(row =>
        row.map(value =>
            '"' + String(value).replace(/"/g, '""') + '"'
        ).join(",")
    ).join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "College_Event_Registrations.csv";
    link.click();

    URL.revokeObjectURL(url);
});

// ==========================================
// INITIAL PAGE LOAD
// ==========================================

document.addEventListener("DOMContentLoaded", function () {
    updateDashboard();

    if (currentUser) {
        document.getElementById("userName").value = currentUser.name;
        document.getElementById("userRole").value = currentUser.role;
    }
});

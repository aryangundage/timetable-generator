// ===============================
// AI TIMETABLE CHATBOT
// ===============================

function toggleChatbot() {

    const box = document.getElementById("chatbotBox");

    if (box.style.display === "block") {
        box.style.display = "none";
    } else {
        box.style.display = "block";
    }
}


function sendMessage() {

    const input = document.getElementById("chatInput");
    const message = input.value.trim();

    if (message === "") {
        return;
    }

    // Show user message
    addMessage(message, "user");

    input.value = "";

    // Generate bot response
    setTimeout(function () {

        const response = getBotResponse(message);

        addMessage(response, "bot");

    }, 500);
}


function addMessage(message, sender) {

    const chatMessages = document.getElementById("chatMessages");

    const messageDiv = document.createElement("div");

    if (sender === "user") {
        messageDiv.className = "user-message";
    } else {
        messageDiv.className = "bot-message";
    }

    messageDiv.innerHTML = message;

    chatMessages.appendChild(messageDiv);

    chatMessages.scrollTop = chatMessages.scrollHeight;
}


// =================================
// BOT KNOWLEDGE
// =================================

function getBotResponse(message) {

    message = message.toLowerCase();


    // Greeting
    if (
        message.includes("hello") ||
        message.includes("hi") ||
        message.includes("hey")
    ) {
        return "Hello! 👋 How can I help you with the timetable?";
    }


    // Generate timetable
    if (
        message.includes("generate") &&
        message.includes("timetable")
    ) {
        return `
        To generate a timetable:<br><br>
        1️⃣ Add the required rooms.<br>
        2️⃣ Add faculty, subjects and classes.<br>
        3️⃣ Enter sessions per week.<br>
        4️⃣ Select Theory or Lab.<br>
        5️⃣ Click <b>Generate Automatic Timetable</b>.<br><br>
        The system will automatically select the day, period and room.
        `;
    }


    // Faculty
    if (
        message.includes("faculty") ||
        message.includes("teacher")
    ) {
        return `
        Enter the faculty member who teaches the subject.
        For example:<br><br>
        <b>Subject:</b> Java<br>
        <b>Faculty:</b> Rahul<br>
        <b>Sessions:</b> 4 per week
        `;
    }


    // Sessions
    if (
        message.includes("session") ||
        message.includes("classes per week")
    ) {
        return `
        Sessions per week means how many times a subject should be taught
        during one week.<br><br>
        Example: If Java has <b>4 sessions</b>, the timetable will schedule
        Java four times per week.
        `;
    }


    // Lab
    if (
        message.includes("lab") ||
        message.includes("laboratory")
    ) {
        return `
        A laboratory session occupies <b>2 consecutive periods</b>.
        Make sure you have a room whose type is <b>Lab</b>.
        `;
    }


    // Room
    if (
        message.includes("room") ||
        message.includes("classroom")
    ) {
        return `
        Add your available rooms first.<br><br>
        <b>Theory rooms</b> are used for theory subjects.<br>
        <b>Lab rooms</b> are used for laboratory subjects.
        `;
    }


    // Automatic scheduling
    if (
        message.includes("automatic") ||
        message.includes("choose time") ||
        message.includes("choose day")
    ) {
        return `
        Yes! 👍 You don't need to select the time or day for every subject.
        The scheduling algorithm automatically chooses an available
        day, period and room.
        `;
    }


    // Conflict
    if (
        message.includes("conflict") ||
        message.includes("clash")
    ) {
        return `
        The system checks for:<br><br>
        ✅ Faculty conflicts<br>
        ✅ Class conflicts<br>
        ✅ Room conflicts<br>
        ✅ Lab availability<br>
        ✅ Consecutive lab periods
        `;
    }


    // Timetable problem
    if (
        message.includes("not generated") ||
        message.includes("cannot generate") ||
        message.includes("error")
    ) {
        return `
        If the timetable cannot be generated, check:<br><br>
        1️⃣ Enough rooms are available.<br>
        2️⃣ Lab subjects have lab rooms.<br>
        3️⃣ Faculty workloads are possible.<br>
        4️⃣ Sessions per week are reasonable.<br>
        5️⃣ There are enough periods in the week.
        `;
    }


    // PDF
    if (
        message.includes("pdf") ||
        message.includes("print")
    ) {
        return `
        After generating the timetable, click
        <b>🖨 Print / Save PDF</b>.<br><br>
        Then select <b>Save as PDF</b> from the browser's print window.
        `;
    }


    // Help
    if (
        message.includes("help") ||
        message.includes("what can you do")
    ) {
        return `
        I can help you with:<br><br>
        📅 Timetable generation<br>
        👨‍🏫 Faculty information<br>
        📚 Subjects<br>
        🏫 Rooms<br>
        🧪 Labs<br>
        ⚠️ Scheduling conflicts<br>
        🖨 PDF generation
        `;
    }


    // Default
    return `
    I'm not sure about that yet. 🤔<br><br>
    Try asking:<br>
    • How do I generate a timetable?<br>
    • How do I add a faculty?<br>
    • What are sessions per week?<br>
    • How does automatic scheduling work?<br>
    • How are conflicts avoided?<br>
    • How do I save the timetable as PDF?
    `;
}
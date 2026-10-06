/* ==========================================
   AUTOMATIC TIMETABLE GENERATOR
========================================== */

let rooms = [];
let requirements = [];


/* DAYS */

const ALL_DAYS = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
];


/* ==========================================
   ROOM MANAGEMENT
========================================== */

function addRoom() {

    const name =
        document.getElementById("roomName")
        .value.trim();

    const type =
        document.getElementById("roomType")
        .value;


    if (!name) {

        alert("Enter room name.");

        return;
    }


    if (
        rooms.some(
            r =>
                r.name.toLowerCase()
                === name.toLowerCase()
        )
    ) {

        alert("This room already exists.");

        return;
    }


    rooms.push({
        name,
        type
    });


    document.getElementById("roomName").value = "";

    displayRooms();
}


function displayRooms() {

    const list =
        document.getElementById("roomList");


    list.innerHTML = "";


    rooms.forEach((room, index) => {

        const div =
            document.createElement("div");


        div.className = "room";


        div.innerHTML = `
            ${room.name} (${room.type})

            <button onclick="deleteRoom(${index})">
                ×
            </button>
        `;


        list.appendChild(div);

    });
}


function deleteRoom(index) {

    rooms.splice(index, 1);

    displayRooms();
}


/* ==========================================
   REQUIREMENTS
========================================== */

function addRequirement() {

    const className =
        document.getElementById("className")
        .value.trim();


    const subject =
        document.getElementById("subject")
        .value.trim();


    const faculty =
        document.getElementById("faculty")
        .value.trim();


    const sessions =
        parseInt(
            document.getElementById("sessions")
            .value
        );


    const type =
        document.getElementById("subjectType")
        .value;


    if (
        !className ||
        !subject ||
        !faculty ||
        !sessions
    ) {

        alert(
            "Please enter all teaching requirements."
        );

        return;
    }


    requirements.push({

        id:
            Date.now() +
            Math.random(),

        className,

        subject,

        faculty,

        sessions,

        type

    });


    document.getElementById("className").value = "";

    document.getElementById("subject").value = "";

    document.getElementById("faculty").value = "";

    document.getElementById("sessions").value = "";


    displayRequirements();
}


function displayRequirements() {

    const table =
        document.getElementById(
            "requirementsTable"
        );


    table.innerHTML = "";


    requirements.forEach(
        (r, index) => {

            const row =
                document.createElement("tr");


            row.innerHTML = `

                <td>${r.className}</td>

                <td>${r.subject}</td>

                <td>${r.faculty}</td>

                <td>${r.sessions}</td>

                <td>${r.type}</td>

                <td>

                    <button
                        class="delete"
                        onclick="deleteRequirement(${index})">

                        Delete

                    </button>

                </td>

            `;


            table.appendChild(row);

        }
    );
}


function deleteRequirement(index) {

    requirements.splice(index, 1);

    displayRequirements();
}


/* ==========================================
   GET SETTINGS
========================================== */

function getSettings() {

    const dayCount =
        parseInt(
            document.getElementById("days").value
        );


    const periods =
        parseInt(
            document.getElementById("periods").value
        );


    const duration =
        parseInt(
            document.getElementById("duration").value
        );


    const lunchAfter =
        parseInt(
            document.getElementById("lunch").value
        );


    const start =
        document.getElementById("startTime").value;


    return {

        days:
            ALL_DAYS.slice(0, dayCount),

        periods,

        duration,

        lunchAfter,

        start

    };

}


/* ==========================================
   CREATE TIME
========================================== */

function createTimeSlots(settings) {

    let current =
        toMinutes(settings.start);


    const slots = [];


    for (
        let period = 1;
        period <= settings.periods;
        period++
    ) {

        /*
           Lunch does not consume a period
           in the timetable numbering.
        */

        if (
            period ===
            settings.lunchAfter + 1
        ) {

            current += 60;

        }


        const start = current;

        const end =
            current +
            settings.duration;


        slots.push({

            period,

            start:
                formatTime(start),

            end:
                formatTime(end)

        });


        current = end;

    }


    return slots;
}


function toMinutes(time) {

    const parts =
        time.split(":");


    return (
        parseInt(parts[0]) * 60 +
        parseInt(parts[1])
    );

}


function formatTime(minutes) {

    let hour =
        Math.floor(minutes / 60);


    const minute =
        minutes % 60;


    const ampm =
        hour >= 12
            ? "PM"
            : "AM";


    if (hour > 12) {

        hour -= 12;

    }


    if (hour === 0) {

        hour = 12;

    }


    return (
        hour +
        ":" +
        String(minute).padStart(2, "0") +
        " " +
        ampm
    );

}


/* ==========================================
   CREATE EMPTY TIMETABLE
========================================== */

function createTimetables(
    classes,
    settings
) {

    const data = {};


    classes.forEach(className => {

        data[className] = {};


        settings.days.forEach(day => {

            data[className][day] = {};


            for (
                let p = 1;
                p <= settings.periods;
                p++
            ) {

                data[className][day][p] = null;

            }

        });

    });


    return data;

}


/* ==========================================
   AUTOMATIC GENERATION
========================================== */

function generateTimetable() {

    clearMessage();


    if (requirements.length === 0) {

        showError(
            "Add at least one subject requirement."
        );

        return;
    }


    if (rooms.length === 0) {

        showError(
            "Add at least one classroom or laboratory."
        );

        return;
    }


    const settings =
        getSettings();


    const slots =
        createTimeSlots(settings);


    const classes =
        [
            ...new Set(
                requirements.map(
                    r => r.className
                )
            )
        ];


    /*
       Create timetable for each class.
    */

    const timetable =
        createTimetables(
            classes,
            settings
        );


    /*
       Track faculty.
    */

    const facultyBusy = {};


    /*
       Track rooms.
    */

    const roomBusy = {};


    settings.days.forEach(day => {

        facultyBusy[day] = {};

        roomBusy[day] = {};


        for (
            let p = 1;
            p <= settings.periods;
            p++
        ) {

            facultyBusy[day][p] =
                new Set();


            roomBusy[day][p] =
                new Set();

        }

    });


    /*
       Convert requirements into
       individual sessions.
    */

    let tasks = [];


    requirements.forEach(r => {

        for (
            let i = 0;
            i < r.sessions;
            i++
        ) {

            tasks.push({

                id:
                    r.id +
                    "_" +
                    i,

                className:
                    r.className,

                subject:
                    r.subject,

                faculty:
                    r.faculty,

                type:
                    r.type,

                requirementId:
                    r.id

            });

        }

    });


    /*
       LABS FIRST.

       Lab requires two consecutive
       periods.
    */

    tasks.sort((a, b) => {

        if (
            a.type === "lab" &&
            b.type !== "lab"
        ) {

            return -1;

        }


        if (
            a.type !== "lab" &&
            b.type === "lab"
        ) {

            return 1;

        }


        return 0;

    });


    /*
       Try to place every task.
    */

    const failed = [];


    for (const task of tasks) {

        let placed = false;


        /*
           Generate all possible positions.
        */

        let positions = [];


        settings.days.forEach(day => {

            for (
                let p = 1;
                p <= settings.periods;
                p++
            ) {

                positions.push({

                    day,

                    period: p

                });

            }

        });


        /*
           Random order gives different
           timetables every time.
        */

        shuffle(positions);


        for (const pos of positions) {

            /*
               LAB
            */

            if (task.type === "lab") {

                /*
                   Need two consecutive periods.
                */

                if (
                    pos.period >=
                    settings.periods
                ) {

                    continue;

                }


                const p1 =
                    pos.period;


                const p2 =
                    pos.period + 1;


                /*
                   Don't cross lunch.
                */

                if (
                    p1 ===
                    settings.lunchAfter
                    ||
                    p2 ===
                    settings.lunchAfter
                    ||
                    p1 ===
                    settings.lunchAfter + 1
                    ||
                    p2 ===
                    settings.lunchAfter + 1
                ) {

                    continue;

                }


                /*
                   Class conflict.
                */

                if (
                    timetable[
                        task.className
                    ][pos.day][p1]
                    ||
                    timetable[
                        task.className
                    ][pos.day][p2]
                ) {

                    continue;

                }


                /*
                   Faculty conflict.
                */

                if (
                    facultyBusy[
                        pos.day
                    ][p1].has(task.faculty)
                    ||
                    facultyBusy[
                        pos.day
                    ][p2].has(task.faculty)
                ) {

                    continue;

                }


                /*
                   Find laboratory.
                */

                const lab =
                    findAvailableRoom(
                        "lab",
                        pos.day,
                        p1,
                        roomBusy
                    );


                if (!lab) {

                    continue;

                }


                /*
                   Assign LAB.
                */

                timetable[
                    task.className
                ][pos.day][p1] = {

                    subject:
                        task.subject,

                    faculty:
                        task.faculty,

                    room:
                        lab.name,

                    type:
                        "lab",

                    taskId:
                        task.id,

                    labPart: 1

                };


                timetable[
                    task.className
                ][pos.day][p2] = {

                    subject:
                        task.subject,

                    faculty:
                        task.faculty,

                    room:
                        lab.name,

                    type:
                        "lab",

                    taskId:
                        task.id,

                    labPart: 2

                };


                facultyBusy[
                    pos.day
                ][p1].add(task.faculty);


                facultyBusy[
                    pos.day
                ][p2].add(task.faculty);


                roomBusy[
                    pos.day
                ][p1].add(lab.name);


                roomBusy[
                    pos.day
                ][p2].add(lab.name);


                placed = true;

                break;

            }


            /*
               THEORY
            */

            else {

                const p =
                    pos.period;


                /*
                   Lunch.
                */

                if (
                    p ===
                    settings.lunchAfter + 1
                ) {

                    continue;

                }


                /*
                   Class busy?
                */

                if (
                    timetable[
                        task.className
                    ][pos.day][p]
                ) {

                    continue;

                }


                /*
                   Faculty busy?
                */

                if (
                    facultyBusy[
                        pos.day
                    ][p].has(task.faculty)
                ) {

                    continue;

                }


                /*
                   Find theory room.
                */

                const room =
                    findAvailableRoom(
                        "theory",
                        pos.day,
                        p,
                        roomBusy
                    );


                if (!room) {

                    continue;

                }


                /*
                   Assign.
                */

                timetable[
                    task.className
                ][pos.day][p] = {

                    subject:
                        task.subject,

                    faculty:
                        task.faculty,

                    room:
                        room.name,

                    type:
                        "theory",

                    taskId:
                        task.id

                };


                facultyBusy[
                    pos.day
                ][p].add(task.faculty);


                roomBusy[
                    pos.day
                ][p].add(room.name);


                placed = true;

                break;

            }

        }


        if (!placed) {

            failed.push(task);

        }

    }


    /*
       Display generated timetable.
    */

    displayTimetable(
        timetable,
        classes,
        settings,
        slots
    );


    if (failed.length === 0) {

        showSuccess(
            "✓ Timetable generated successfully. All requirements were scheduled automatically."
        );

    } else {

        showError(
            "⚠ " +
            failed.length +
            " session(s) could not be scheduled. Try adding more rooms or increasing the number of periods."
        );

    }

}


/* ==========================================
   FIND ROOM
========================================== */

function findAvailableRoom(
    type,
    day,
    period,
    roomBusy
) {

    const suitable =
        rooms.filter(
            room =>
                room.type === type
        );


    /*
       Try every suitable room.
    */

    for (const room of suitable) {

        if (
            !roomBusy[day][period]
                .has(room.name)
        ) {

            return room;

        }

    }


    return null;

}


/* ==========================================
   SHUFFLE
========================================== */

function shuffle(array) {

    for (
        let i = array.length - 1;
        i > 0;
        i--
    ) {

        const j =
            Math.floor(
                Math.random() *
                (i + 1)
            );


        [
            array[i],
            array[j]
        ] =
        [
            array[j],
            array[i]
        ];

    }


    return array;

}


/* ==========================================
   DISPLAY TIMETABLE
========================================== */

function displayTimetable(
    timetable,
    classes,
    settings,
    slots
) {

    const container =
        document.getElementById(
            "timetable"
        );


    container.innerHTML = "";


    classes.forEach(className => {

        const box =
            document.createElement("div");


        box.className =
            "timetable-box";


        let html = `

            <div class="class-title">

                Class: ${className}

            </div>

            <table class="timetable">

                <thead>

                    <tr>

                        <th>Time</th>

        `;


        settings.days.forEach(day => {

            html += `
                <th>${day}</th>
            `;

        });


        html += `

                    </tr>

                </thead>

                <tbody>

        `;


        slots.forEach(slot => {

            const p =
                slot.period;


            html += `

                <tr>

                    <td class="time">

                        ${slot.start}
                        -
                        ${slot.end}

                    </td>

            `;


            /*
               Lunch row.
            */

            if (
                p ===
                settings.lunchAfter + 1
            ) {

                html += `

                    <td
                        colspan="${settings.days.length}"
                        class="lunch">

                        🍴 LUNCH BREAK

                    </td>

                `;

            }


            else {

                settings.days.forEach(day => {

                    const lesson =
                        timetable[
                            className
                        ][day][p];


                    if (!lesson) {

                        html += `

                            <td>
                                —
                            </td>

                        `;

                    }


                    else {

                        html += `

                            <td>

                                <div class="lesson">

                                    <strong>
                                        ${lesson.subject}
                                    </strong>

                                    <small>
                                        👨‍🏫
                                        ${lesson.faculty}
                                    </small>

                                    <small>
                                        🏫
                                        ${lesson.room}
                                    </small>

                                </div>

                            </td>

                        `;

                    }

                });

            }


            html += `

                </tr>

            `;

        });


        html += `

                </tbody>

            </table>

        `;


        box.innerHTML = html;


        container.appendChild(box);

    });


    document.getElementById(
        "result"
    ).style.display = "block";


    document.getElementById(
        "resultText"
    ).textContent =
        classes.length +
        " class timetable(s) generated automatically.";

}


/* ==========================================
   MESSAGES
========================================== */

function showSuccess(message) {

    document.getElementById(
        "message"
    ).innerHTML = `

        <div class="success">
            ${message}
        </div>

    `;

}


function showError(message) {

    document.getElementById(
        "message"
    ).innerHTML = `

        <div class="error">
            ${message}
        </div>

    `;

}


function clearMessage() {

    document.getElementById(
        "message"
    ).innerHTML = "";

}


/* ==========================================
   PDF
========================================== */

function savePDF() {

    window.print();

}


/* ==========================================
   RESET
========================================== */

function resetAll() {

    rooms = [];

    requirements = [];


    displayRooms();

    displayRequirements();


    document.getElementById(
        "timetable"
    ).innerHTML = "";


    document.getElementById(
        "result"
    ).style.display = "none";


    clearMessage();

}
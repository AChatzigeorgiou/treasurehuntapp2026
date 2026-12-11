// |Session Setup|
const session =
    new URLSearchParams(window.location.search).get("session") ||
    localStorage.getItem("session");

let currentQuestionRequiresLocation = false;
let lastLocationUpdateTime = 0;

// |Question Display|
// -TextBox-
function showAnswerArea(type) {

    const area =
        document.getElementById("answerArea");

    const submitBtn =
        document.getElementById("submitBtn");

    submitBtn.style.display = "inline";

    if (type === "BOOLEAN") {

        area.innerHTML = `<button onclick="submitValue('true')">True</button>
                            <button onclick="submitValue('false')">False</button>`;

        submitBtn.style.display = "none";

    } else if (type === "MCQ") {

        area.innerHTML = ["A", "B", "C", "D"]
            .map(letter =>
                `<button onclick="submitValue('${letter}')">${letter}</button>`
            )
            .join(" ");

        submitBtn.style.display = "none";

    } else if (type === "INTEGER") {
        area.innerHTML = `<input type="number" id="answer" step="1" placeholder="Whole number">`;

    } else if (type === "NUMERIC") {
        area.innerHTML = `<input type="number" id="answer" step="any" placeholder="Number">`;

    } else {
        area.innerHTML = `<input type="text" id="answer" placeholder="Your answer">`;
    }
}

// -Score-
async function updateScore() {
    try {
        const response = await fetch(
            `https://codecyprus.org/th/api/score?session=${encodeURIComponent(session)}`
        );
        const data = await response.json();

        // Check response status
        if (data.status === "OK") {
            document.getElementById("score").textContent =
                "Score: " + data.score;
        }
    } catch (error) {
        console.error(error);
    }
}

// -Current Question-
async function loadQuestion() {
    console.log("Session being used:", session);
    try {

        const response = await fetch(
            `https://codecyprus.org/th/api/question?session=${encodeURIComponent(session)}`
        );

        const data = await response.json();

        if (data.status !== "OK") {
            document.getElementById("progress").textContent =
                "Error";

            document.getElementById("question").textContent =
                data.errorMessages?.join(", ") || "Unable to load question.";

            return;
        }

        // Check if all questions have been answered
        if (data.completed) {
            currentQuestionRequiresLocation = false;

            document.getElementById("progress").textContent =
                "DONE!";

            document.getElementById("question").textContent =
                "You answered all the questions!";

            document.getElementById("answerArea").innerHTML =
                "";

            document.getElementById("submitBtn").style.display =
                "none";

            document.getElementById("skipBtn").style.display =
                "none";

            await updateScore();


            setTimeout(() => {
                window.location.href = "leaderboard.html";
            }, 3000);

            return;
        }




        // Question number, total questions, question text, type, skippable
        document.getElementById("progress").textContent =
            "Question " +
            (data.currentQuestionIndex + 1) +
            " of " +
            data.numOfQuestions;

        document.getElementById("question").innerHTML =
            data.questionText;

        // Check whether this question requires the player's location
        currentQuestionRequiresLocation =
            data["requires-location"] === true;

        showAnswerArea(data.questionType);

        document.getElementById("skipBtn").style.display =
            data.canBeSkipped ? "inline" : "none";  //https://www.w3schools.com/typescript/typescript_conditional_types.php

        await updateScore();
        // https://www.w3schools.com/js/js_errors.asp
    } catch (error) {
        console.error("Question loading error:", error);

        document.getElementById("progress").textContent =
            "Error";

        document.getElementById("question").textContent =
            "Could not load question: " + error.message;
    }

}


// |Geolocation|
// -Perms and Coords-
function getCurrentPosition() {

    return new Promise((resolve, reject) => {

        if (!navigator.geolocation) {
            reject(new Error("Geolocation is not supported by this browser."));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            resolve,
            reject,
            {
                enableHighAccuracy: true,
                timeout: 60000,
                maximumAge: 0
            }
        );
    });
}

// -Update API-
async function sendLocation() {

    // The API asks clients to allow at least 30 seconds between location updates
    const now = Date.now();
    const thirtySeconds = 30 * 1000;

    if (now - lastLocationUpdateTime < thirtySeconds) {
        return;
    }

    // Ask browser for current location
    const position = await getCurrentPosition();

    const latitude =
        position.coords.latitude;

    const longitude =
        position.coords.longitude;

    // Send location to API
    const response = await fetch(`https://codecyprus.org/th/api/location?session=${encodeURIComponent(session)}&latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}`);

    const data = await response.json();

    if (data.status !== "OK") {
        throw new Error(
            data.errorMessages?.join(", ") ||
            data.message ||
            "Could not send your location."
        );
    }

    lastLocationUpdateTime = Date.now();

    // Show confirmation when the page includes a location status element
    const locationStatusElement =
        document.getElementById("locationStatus");

    if (locationStatusElement) {
        locationStatusElement.textContent = "Location updated!";
    }
}

// -Periodic Location Updates-
// Periodically refresh location while a location-required question is active
async function periodicallyUpdateLocation() {
    if (!currentQuestionRequiresLocation) {
        return;
    }

    try {
        await sendLocation();
    } catch (error) {
        console.error("Periodic location update error:", error);

        const locationStatusElement =
            document.getElementById("locationStatus");

        if (locationStatusElement) {
            locationStatusElement.textContent =
                "Could not update location: " + error.message;
        }
    }
}

const repeatUpdateLocation = setInterval(periodicallyUpdateLocation, 60000);
// To stop periodic updates, call: clearInterval(repeatUpdateLocation);


// |Buttons|
// -Submit-
async function submitAnswer() {

    const answer =
        document.getElementById("answer");

    if (answer) {
        await submitValue(answer.value);
    }
}

async function submitValue(answer) {

    try {

        // Send location first if question requires it
        if (currentQuestionRequiresLocation) {
            await sendLocation();
        }

        const response = await fetch(
            `https://codecyprus.org/th/api/answer?session=${encodeURIComponent(session)}&answer=${encodeURIComponent(answer)}`
        );

        const data = await response.json();


        document.getElementById("feedback").textContent =
            data.message;

        if (data.correct) {
            await loadQuestion();
        } else {
            await updateScore();
        }

    } catch (error) {
        console.error("Location or answer error:", error);
        document.getElementById("feedback").textContent =
            "Error: " + error.message;
    }

}

// -Skip-
async function skipQuestion() {

    try {
        const response = await fetch(
            `https://codecyprus.org/th/api/skip?session=${encodeURIComponent(session)}`
        );

        const data = await response.json();

        document.getElementById("feedback").textContent =
            data.message;

        if (data.status === "OK") {
            await loadQuestion();
        }

    } catch (error) {
        console.error(error);

        document.getElementById("feedback").textContent =
            "Unable to skip this question.";
    }
}

loadQuestion();


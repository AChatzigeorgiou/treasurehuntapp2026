// const playerName =
//     localStorage.getItem("playerName");
//
// const treasureHuntId =
//     localStorage.getItem("treasureHuntId");
//
// console.log(playerName);
// console.log(treasureHuntId);
//
//
// document.cookie
//
//
//
// function getGeolocation() {
//     if (navigator.geolocation) {
//
//         navigator.geolocation.getCurrentPosition(showPosition);
//
//     } else {
//
//         alert("Geolocation is not supported by your browser.");
//
//     }
//
// }
//
// function showPosition(position) {
//
//     console.log("Latitude: " + position.coords.latitude + ", Longitude: " +
//         position.coords.longitude);
// }
//
//
// getGeolocation();                    // run once immediately
// setInterval(getGeolocation, 10000);

const session =
    new URLSearchParams(window.location.search).get("session");

function showAnswerArea(type) {

    const area =
        document.getElementById("answerArea");

    const submitBtn =
        document.getElementById("submitBtn");

    submitBtn.style.display = "inline";

    if (type === "BOOLEAN") {

        area.innerHTML = `
            <button onclick="submitValue('true')">True</button>
            <button onclick="submitValue('false')">False</button>
        `;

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

async function loadQuestion() {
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

        //Check if all questions have been answered
        if (data.completed) {
            document.getElementById("progress").textContent =
                "!";
            document.getElementById("question").textContent =
                "You answered all the questions.";
            document.getElementById("answerArea").innerHTML =
                "";
            document.getElementById("submitBtn").style.display =
                "none";
            document.getElementById("skipBtn").style.display =
                "none";

            await updateScore();

            return;
        }

        // question number, total questions, question text, type, skippable
        document.getElementById("progress").textContent =
            "Question " +
            (data.currentQuestionIndex + 1) +
            " of " +
            data.numOfQuestions;

        document.getElementById("question").innerHTML =
            data.questionText;
        showAnswerArea(data.questionType);

        document.getElementById("skipBtn").style.display =
            data.canBeSkipped ? "inline" : "none";

        await updateScore();

    } catch (error) {
        console.error(error);

        // https://www.w3schools.com/js/js_errors.asp
        document.getElementById("progress").textContent =
            "Error";
        document.getElementById("question").textContent =
            "Unable to connect to the Treasure Hunt API.";
    }
}

function submitAnswer() {

    const answer =
        document.getElementById("answer");

    if (answer) {
        submitValue(answer.value);
    }
}

async function submitValue(answer) {

    try {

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

        console.error(error);

        document.getElementById("feedback").textContent =
            "Unable to submit your answer.";
    }
}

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

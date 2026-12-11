const apiBase = "https://codecyprus.org/th/test-api";
const resultsBody = document.getElementById("results-body");
const runMessage = document.getElementById("run-message");
const previewType = document.getElementById("preview-type");
const answerControl = document.getElementById("answer-control");
const answerLabel = document.getElementById("preview-answer-label");
const formatResult = document.getElementById("format-result");

function addResult(testName, expected, actual, passed) {
    const row = document.createElement("tr");

    const testCell = document.createElement("td");
    const expectedCell = document.createElement("td");
    const actualCell = document.createElement("td");
    const resultCell = document.createElement("td");
    const responseText = document.createElement("pre");

    testCell.textContent = testName;
    expectedCell.textContent = expected;
    responseText.textContent = actual;
    actualCell.appendChild(responseText);

    if (passed) {
        resultCell.textContent = "PASS";
        resultCell.className = "result-pass";
    } else {
        resultCell.textContent = "FAIL";
        resultCell.className = "result-fail";
    }

    row.append(testCell, expectedCell, actualCell, resultCell);
    resultsBody.prepend(row);
}

function runApiTest(testName, endpoint, options, expected, checkResponse) {
    const query = new URLSearchParams(options).toString();
    const url = apiBase + "/" + endpoint + "?" + query;

    runMessage.textContent = "Running " + testName + "...";

    fetch(url)
        .then(response => response.json())
        .then(data => {
            const passed = checkResponse(data);

            addResult(
                testName,
                expected,
                JSON.stringify(data, null, 2),
                passed
            );

            runMessage.textContent = testName + " finished.";
        })
        .catch(error => {
            console.error("Error running " + testName + ":", error);

            addResult(
                testName,
                expected,
                "Could not complete the request.",
                false
            );

            runMessage.textContent = testName + " could not run.";
        });
}

// Create an answer control for the selected type.
function createAnswerControl() {
    answerControl.textContent = "";

    const type = previewType.value;
    let control;

    if (type === "BOOLEAN" || type === "MCQ") {
        control = document.createElement("select");

        const choices = type === "BOOLEAN" ? ["true", "false"] : ["A", "B", "C", "D"];

        choices.forEach(choice => {
            const option = document.createElement("option");
            option.value = choice;
            option.textContent = choice;
            control.appendChild( option );
        });
    }else {
        control = document.createElement("input");

        if(type=== "INTEGER" || type === "NUMERIC") {
            control.type = "number";

            if (type === "INTEGER") {
                control.step = "1";
            } else {
                control.step = "any";
            }
        } else {
            control.type = "text";
        }

        control.placeholder = "Enter an answer";
    }

    control.id = "preview-answer";
    control.required = true;
    control.setAttribute("aria-label", "Answer");

    // Connect the label to the newly created control.
    answerLabel.htmlFor = control.id;
    answerControl.appendChild(control);
}

function checkAnswerFormat(){
    const type=previewType.value;
    const control=document.getElementById("preview-answer");
    const value=control.value.trim();
    let passed=true;
    let message="";

    if (value === ""){
        passed = false;
        message = "Enter an answer first.";
    } else if (type === "INTEGER") {
        if (!control.validity.valid || !Number.isInteger(Number(value))) {
            passed = false;
            message = "Enter a whole number.";
        }
    } else if (type === "NUMERIC") {
        if (!control.validity.valid || !Number.isFinite(Number(value))) {
            passed = false;
            message = "Enter a valid number.";
        }
    }

    if (passed) {
        message = "Valid " + type + " answer: " + value;
    }

    formatResult.textContent = message;

    addResult(
        "Answer format: " + type,
        "A valid " + type + " answer",
        message,
        passed
    );
}

function addOption(options, name, checked) {
    if (checked) {
        options[name] = "true";
    }
}

// Check the requested number of hunts.
document.getElementById("run-list").addEventListener("click", () => {
    const countInput = document.getElementById("list-count");
    const count = Number(countInput.value);

    if (!countInput.validity.valid || !Number.isInteger(count) || count < 0) {
        addResult("List hunts", "A non-negative whole number", countInput.value, false);
        return;
    }

    runApiTest(
        "List hunts",
        "list",
        { "number-of-ths": count },
        "status OK and " + count + " hunts",
        data => data.status === "OK" &&
            Array.isArray(data.treasureHunts) &&
            data.treasureHunts.length === count
    );
});

// Check the chosen question type and flags.
document.getElementById("run-question").addEventListener("click", () => {
    const type = document.getElementById("question-type").value;
    const skippable = document.getElementById("question-skippable").checked;
    const locationRequired = document.getElementById("question-location").checked;
    const completed = document.getElementById("question-completed").checked;

    const options = { "question-type": type };
    addOption(options, "can-be-skipped", skippable);
    addOption(options, "requires-location", locationRequired);
    addOption(options, "completed", completed);

    const expected = "status OK, type " + type +
        ", skippable " + skippable +
        ", location required " + locationRequired;

    runApiTest(
        "Question",
        "question",
        options,
        expected,
        data => {
            const typeMatches =
                type === "RANDOM" || data.questionType === type;

            return data.status === "OK" &&
                typeMatches &&
                data.canBeSkipped === skippable &&
                data.requiresLocation === locationRequired;
        }
    );
});

// Check the simulated answer response.
document.getElementById("run-answer").addEventListener("click", () => {
    const correct = document.getElementById("answer-outcome").value === "correct";
    const completed = document.getElementById("answer-completed").checked;
    const expired = document.getElementById("answer-expired").checked;

    const options = {};
    addOption(options, "correct", correct);
    addOption(options, "completed", completed);
    addOption(options, "expired", expired);

    let expected;
    let checkResponse;

    if (expired) {
        expected = "An error response for an expired session";
        checkResponse = data => data.status !== "OK";
    } else {
        expected = "status OK and correct " + correct;
        checkResponse = data =>
            data.status === "OK" && data.correct === correct;
    }

    runApiTest("Answer response", "answer", options, expected, checkResponse);
});

// Check the configured score.
document.getElementById("run-score").addEventListener("click", () => {
    const scoreInput = document.getElementById("score-value");
    const score = Number(scoreInput.value);

    if (!scoreInput.validity.valid || !Number.isFinite(score)) {
        addResult("Score", "A valid number", scoreInput.value, false);
        return;
    }

    runApiTest(
        "Score",
        "score",
        { score: score },
        "status OK and score " + score,
        data => data.status === "OK" && data.score === score
    );
});

// Check the requested leaderboard size.
document.getElementById("run-leaderboard").addEventListener("click", () => {
    const sizeInput = document.getElementById("leaderboard-size");
    const size = Number(sizeInput.value);

    if (!sizeInput.validity.valid || !Number.isInteger(size) || size < 0) {
        addResult("Leaderboard", "A non-negative whole number", sizeInput.value, false);
        return;
    }

    const options = { size: size };
    addOption(
        options,
        "sorted",
        document.getElementById("leaderboard-sorted").checked
    );
    addOption(
        options,
        "hasPrize",
        document.getElementById("leaderboard-prize").checked
    );

    runApiTest(
        "Leaderboard",
        "leaderboard",
        options,
        "status OK and " + size + " entries",
        data => data.status === "OK" &&
            Array.isArray(data.leaderboard) &&
            data.leaderboard.length === size
    );
});

previewType.addEventListener("change", createAnswerControl);

document.getElementById("check-answer-format")
    .addEventListener("click", checkAnswerFormat);

document.getElementById("clear-output").addEventListener("click", () => {
    resultsBody.textContent = "";
    runMessage.textContent = "Output cleared.";
    formatResult.textContent = "No format check has been run.";
});

createAnswerControl();

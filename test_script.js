const unitResults = document.getElementById("unit-results");
const apiResults = document.getElementById("api-results");
const apiSummary = document.getElementById("api-summary");
const apiResponse = document.getElementById("api-response");
const runButton = document.getElementById("run-api");

let passedTests = 0;
let finishedTests = 0;
const totalTests = 7;

// Turn the answer into the text string sent to the server
function formatAnswer(type, value) {
    const text = String(value).trim();

    if (type === "BOOLEAN") {
        if (text.toLowerCase() === "true") return "True";
        if (text.toLowerCase() === "false") return "False";
        throw new Error("Enter True or False.");
    }

    if (type === "MCQ") {
        const letter = text.toUpperCase();

        if (letter.length === 1 && "ABCD".indexOf(letter) !== -1) {
            return letter;
        }

        throw new Error("Choose A, B, C, or D.");
    }

    if (type === "INTEGER") {
        if (text !== "" && !isNaN(text) && Number(text) % 1 === 0) {
            return text;
        }

        throw new Error("Enter a whole number.");
    }

    if (type === "NUMERIC") {
        if (text !== "" && !isNaN(text)) {
            return text;
        }

        throw new Error("Enter a valid number.");
    }

    if (type === "TEXT" && text !== "") {
        return text;
    }

    throw new Error("Enter an answer.");
}

// Add one result to the unit-test table
function addUnitResult(name, expected, actual, passed) {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    const expectedCell = document.createElement("td");
    const actualCell = document.createElement("td");
    const resultCell = document.createElement("td");

    nameCell.textContent = name;
    expectedCell.textContent = expected;
    actualCell.textContent = actual;
    resultCell.textContent = passed ? "PASS" : "FAIL";
    resultCell.className = passed ? "status pass" : "status fail";

    row.appendChild(nameCell);
    row.appendChild(expectedCell);
    row.appendChild(actualCell);
    row.appendChild(resultCell);

    unitResults.appendChild(row);
}

// Run one unit test
function testAnswer(name, type, value, expected) {
    let actual;
    let passed; //=false is redundant

    try {
        actual = formatAnswer(type, value);
        passed = actual === expected;
    } catch (error) {
        actual = "Error";
        passed = actual === expected;
    }

    addUnitResult(name, expected, actual, passed);
}

// Run the answer-formatting tests
function runUnitTests() {
    testAnswer("Boolean true", "BOOLEAN", "true", "True");
    testAnswer("Boolean false", "BOOLEAN", "False", "False");
    testAnswer("MCQ lowercase", "MCQ", "b", "B");
    testAnswer("Integer", "INTEGER", "-4", "-4");
    testAnswer("Numeric", "NUMERIC", "2.3", "2.3");
    testAnswer("Text with spaces", "TEXT", " Cyprus ", "Cyprus");
    testAnswer("Reject invalid MCQ", "MCQ", "E", "Error");
}

// Add one result to the API-test table
function addApiResult(name, passed, details) {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    const resultCell = document.createElement("td");
    const detailsCell = document.createElement("td");

    nameCell.textContent = name;
    resultCell.textContent = passed ? "PASS" : "FAIL";
    resultCell.className = passed ? "status pass" : "status fail";
    detailsCell.textContent = details;

    row.appendChild(nameCell);
    row.appendChild(resultCell);
    row.appendChild(detailsCell);

    apiResults.appendChild(row);

    if (passed){
        passedTests++;
    }

    finishedTests++;
    apiSummary.textContent = passedTests + "/" + finishedTests + " checks passed.";

    if(finishedTests === totalTests) {
        runButton.disabled = false;
    }
}

// Request a test response and check it
function testApi(name, url, checkResponse) {
    fetch(url)
        .then(response => response.json())
        .then(data => {
            apiResponse.textContent = JSON.stringify(data, null, 2);

            const passed = checkResponse(data);
            const details = "status=" + data.status;

            addApiResult(name, passed, details);
        })
        .catch(error => {
            addApiResult(name, false, error.message);
        });
}

// Run the Testing API checks
function runApiTests() {
    passedTests= 0;
    finishedTests = 0;

    apiResults.innerHTML = "";
    apiSummary.textContent = "Running…";
    apiResponse.textContent = "Waiting for API responses...";
    runButton.disabled = true;

    testApi(
        "List returns two hunts",
        "https://codecyprus.org/th/test-api/list?number-of-ths=2",
        data => data.status === "OK" &&
            data.treasureHunts &&
            data.treasureHunts.length === 2
    );

    testApi(
        "Question type and flags",
        "https://codecyprus.org/th/test-api/question?question-type=BOOLEAN&can-be-skipped=true&requires-location=true",
        data => data.status === "OK" &&
            data.questionType === "BOOLEAN" &&
            data.canBeSkipped === true &&
            data.requiresLocation === true
    );

    testApi(
        "Correct-answer response",
        "https://codecyprus.org/th/test-api/answer?correct=true&completed=false",
        data => data.status === "OK" && data.correct === true
    );

    testApi(
        "Incorrect-answer response",
        "https://codecyprus.org/th/test-api/answer?correct=false&completed=false",
        data => data.status === "OK" && data.correct === false
    );

    testApi (
        " Score is configurable ",
        "https://codecyprus.org/th/test-api/score?score=42",
        data => data.status === "OK" && Number(data.score) === 42
    );

    testApi(
        "Leaderboard returns five entries",
        "https://codecyprus.org/th/test-api/leaderboard?size=5&sorted=true",
        data => data.status === "OK" &&
            data.leaderboard &&
            data.leaderboard.length === 5
    );
}

// Run the unit tests when the page loads
runUnitTests();

// Run the API tests when the button is clicked
runButton.addEventListener("click", runApiTests);

// Clear the API results
document.getElementById("clear-api").addEventListener("click", () => {
    apiResults.innerHTML = "<tr><td colspan='3'>Not run yet.</td></tr>";
    apiSummary.textContent = "";
    apiResponse.textContent = "No response yet.";
});

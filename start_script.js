async function startAdventure() {

    const playerName =
        document.getElementById("playerName").value.trim();

    if (playerName === "") {
        alert("Please enter your pirate name!");
        return;
    }

    // Get the treasure hunt UUID from the URL
    const params =
        new URLSearchParams(window.location.search);

    const treasureHuntId =
        params.get("uuid");

    console.log("UUID:", treasureHuntId);

    if (!treasureHuntId) {
        alert("No treasure hunt was selected.");
        return;
    }

    try {

        const response = await fetch(
            `https://codecyprus.org/th/api/start?player=${encodeURIComponent(playerName)}&app=LostUnFound&treasure-hunt-id=${treasureHuntId}`
        );

        const data = await response.json();

        console.log(data);

        if (data.status === "OK") {

            // Save for later pages
            localStorage.setItem(
                "playerName",
                playerName
            );

            localStorage.setItem(
                "treasureHuntId",
                treasureHuntId
            );

            localStorage.setItem(
                "session",
                data.session
            );

            // Go to questions page
            window.location.href =
                "questions.html";

        } else {

            alert(
                data.errorMessages?.join(", ")
                || "Unable to start treasure hunt."
            );

        }

    } catch (error) {

        console.error(error);

        alert(
            "Unable to connect to Treasure Hunt API."
        );
    }
}
function startAdventure() {

    let playerName =
        document.getElementById("playerName").value;

    if(playerName === ""){

        alert("Please enter your pirate name!");

        return;
    }

    localStorage.setItem("playerName", playerName);

    window.location.href = "questions.html";
}
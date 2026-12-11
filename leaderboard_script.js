 console.log("SCRIPT LOADED");

async function loadLeaderboard() {

    console.log("FUNCTION STARTED");

    const session =
        localStorage.getItem("session");

    console.log("SESSION:", session);

    try {

        const response = await fetch(
            `https://codecyprus.org/th/api/leaderboard?session=${session}`
        );

        const data = await response.json();
        console.log("DATA:", data);

        const board = document.getElementById("leaderboard");

        board.innerHTML = "";
        const sortedPlayers = [...(data.leaderboard ?? [])]
            .sort((a, b) => Number(b.score) - Number(a.score))
            .slice(0, 10);

        sortedPlayers.forEach((player, index) => {
            const row = document.createElement("div");
            row.className = "player";

            const rank = document.createElement("div");
            rank.className = "rank";
            rank.textContent = `#${index + 1}`;

            const name = document.createElement("div");
            name.className = "name";
            name.textContent = player.player;

            const score = document.createElement("div");
            score.className = "score";
            score.textContent = player.score;

            row.append(rank, name, score);
            board.appendChild(row);
        });

    }

    catch(error) {

        console.error("ERROR:", error);

    }
}

loadLeaderboard();
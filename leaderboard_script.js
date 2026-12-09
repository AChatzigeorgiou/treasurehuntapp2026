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

        const board =
            document.getElementById("leaderboard");

        data.leaderboard.slice(0,10).forEach((player,index) => {

            board.innerHTML += `
        <div class="player">

            <div class="rank">
                #${index + 1}
            </div>

            <div class="name">
                ${player.player}
            </div>

            <div class="score">
                ${player.score}
            </div>

        </div>
    `;

        });

    }
    catch(error) {

        console.error("ERROR:", error);

    }
}

loadLeaderboard();
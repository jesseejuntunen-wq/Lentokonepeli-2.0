
console.log("Play page loaded!");

document.addEventListener("DOMContentLoaded", function () {

    const buttons = document.querySelectorAll(".continent-btn");
    const gameInfo = document.querySelector("#game-info");
    const continentSelection = document.querySelector("#continent-selection");

    buttons.forEach(function (button) {

        button.addEventListener("click", async function () {

            const continent = button.dataset.continent;

            try {
                const response = await fetch(
                    "http://127.0.0.1:5000/api/start",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            continent: continent
                        })
                    }
                );

                const data = await response.json();

                if (data.status === "success") {

                    continentSelection.style.display = "none";

                    gameInfo.innerHTML = `
                        <h2>Game started!</h2>
                        <p>Continent: ${data.continent}</p>
                        <p>Starting airport: ${data.airport}</p>
                        <p>Country: ${data.country}</p>
                        <p>Days: ${data.days}</p>
                        <p>Score: ${data.score}</p>
                    `;

                } else {
                    gameInfo.textContent = data.message;
                }

            } catch (error) {
                console.error("Connection error:", error);
                gameInfo.textContent = "Could not connect to the game server.";
            }

        });

    });

});

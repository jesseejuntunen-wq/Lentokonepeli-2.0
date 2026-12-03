
console.log("Play page loaded!");

document.addEventListener("DOMContentLoaded", function () {

    const buttons = document.querySelectorAll(".continent-btn");
    const gameInfo = document.querySelector("#game-info");
    const continentSelection = document.querySelector("#continent-selection");

    let currentAirport = null;
    let days = 30;
    let score = 0;

    buttons.forEach(function (button) {

        button.addEventListener("click", async function () {

            const continent = button.dataset.continent;

            try {
                // Start game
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

                    currentAirport = {
                        airport: data.airport,
                        country: data.country,
                        latitude: data.latitude,
                        longitude: data.longitude
                    };

                    days = data.days;
                    score = data.score;

                    continentSelection.style.display = "none";

                    gameInfo.innerHTML = `
                        <h2>Game started!</h2>
                        <p>Continent: ${data.continent}</p>
                        <p>Starting airport: ${data.airport}</p>
                        <p>Country: ${data.country}</p>
                        <p>Days: ${data.days}</p>
                        <p>Score: ${data.score}</p>
                        <h2>Choose your next destination</h2>
                        <p>Loading airports...</p>
                    `;

                    // Get destination airports
                    const choicesResponse = await fetch(
                        "http://127.0.0.1:5000/api/choices",
                        {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                latitude: data.latitude,
                                longitude: data.longitude
                            })
                        }
                    );

                    const choicesData = await choicesResponse.json();

                    if (choicesData.status === "success") {

                        let choicesHTML = "<h2>Choose your next destination</h2>";

                        choicesData.choices.forEach(function (choice, index) {

                            choicesHTML += `
                                <button class="airport-choice" data-index="${index}">
                                    <h3>Option ${index + 1}</h3>
                                    <p>Airport: ${choice.airport}</p>
                                    <p>Country: ${choice.country}</p>
                                    <p>Distance: ${choice.distance} km</p>
                                    <p>Days: -${choice.days}</p>
                                </button>
                            `;

                        });

                        gameInfo.innerHTML += choicesHTML;

                        const airportButtons = document.querySelectorAll(".airport-choice");

                        airportButtons.forEach(function (airportButton) {

                            airportButton.addEventListener("click", async function () {

                                const index = airportButton.dataset.index;
                                const selectedAirport = choicesData.choices[index];

                                // Update current airport
                                currentAirport = selectedAirport;

                                // Deduct travel days
                                days = days - selectedAirport.days;

                                // Show updated game information
                                gameInfo.innerHTML = `
                                <h2>You have arrived!</h2>
                                 <p>Airport: ${currentAirport.airport}</p>
                                 <p>Country: ${currentAirport.country}</p>
                                 <p>Days remaining: ${days}</p>
                                 <p>Score: ${score}</p>
                               `;

                            });

                        });

                    } else {
                        gameInfo.innerHTML += `
                            <p>${choicesData.message}</p>
                        `;
                    }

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

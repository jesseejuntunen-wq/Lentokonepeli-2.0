console.log("Play page loaded!");

document.addEventListener("DOMContentLoaded", function () {

    const buttons = document.querySelectorAll(".continent-btn");
    const gameInfo = document.querySelector("#game-info");
    const continentSelection = document.querySelector("#continent-selection");
    const mainMenu = document.querySelector("#main-menu");
    const newGameBtn = document.querySelector("#new-game-btn");
    const continueGameBtn = document.getElementById("continue-game-btn");
    continueGameBtn.addEventListener("click", function () {
        resumeGame();
    });

    const SCORE_KEY = "villapaitaScores";

    newGameBtn.addEventListener("click", function () {
        mainMenu.style.display = "none";
        continentSelection.style.display = "block";
    });

    let gameId = localStorage.getItem("game_id");

    let currentAirport = null;
    let days = 30;
    let score = 0;

    function haeScores() {
        return JSON.parse(localStorage.getItem(SCORE_KEY) || "[]");
    }

    function tallennaTulos(nimi, pisteet) {
        const scores = haeScores();
        const puhdasNimi = nimi.trim() || "Nimetön";
        const lopullinenScore = Number(pisteet) || 0;

        const vanha = scores.find(
            t => t.nimi.toLowerCase() === puhdasNimi.toLowerCase()
        );

        if (vanha) {
            vanha.pisteet = Math.max(vanha.pisteet, lopullinenScore);
        } else {
            scores.push({ nimi: puhdasNimi, pisteet: lopullinenScore });
        }

        scores.sort((a, b) => b.pisteet - a.pisteet);
        localStorage.setItem(SCORE_KEY, JSON.stringify(scores));
    }

    function paivitaEndScoreboard() {
        const scores = haeScores();
        scores.sort((a, b) => b.pisteet - a.pisteet);

        const pelaajatEl = document.getElementById("end-pelaajat");
        const ennatysEl = document.getElementById("end-ennatys");
        const listaEl = document.getElementById("end-lista");

        if (!listaEl) return;

        pelaajatEl.textContent = "Players: " + scores.length;
        ennatysEl.textContent = "Highscore: " + (scores[0]?.pisteet || 0);

        listaEl.innerHTML = "";

        if (scores.length === 0) {
            listaEl.innerHTML = "<li>No scores yet</li>";
            return;
        }

        scores.slice(0, 10).forEach(tulos => {
            const kohta = document.createElement("li");
            kohta.textContent = `${tulos.nimi} - ${tulos.pisteet} pistettä`;
            listaEl.appendChild(kohta);
        });
    }


    function getDaysMessage() {

        if (days >= 3) {
            return `
                <p>
                    You can choose destinations requiring
                    1, 2 or 3 days.
                </p>
            `;
        }

        else if (days === 2) {
            return `
                <p style="color: #F54927;">
                    Attention! You have only 2 days remaining.
                    You can choose destinations requiring
                    1 or 2 days.
                </p>
            `;
        }

        else if (days === 1) {
            return `
                <p style="color: red;">
                    Last day! You can only choose
                    destinations requiring 1 day.
                </p>
            `;
        }

        else {
            return `
                <p>Game over! No days remaining.</p>
            `;
        }
    }


    function showGameState() {

        mainMenu.style.display = "none";
        continentSelection.style.display = "none";

        gameInfo.innerHTML = `
            <h2>Game resumed!</h2>
           <p><strong>Airport:</strong> ${currentAirport.airport}</p>
           <p><strong>Country:</strong> ${currentAirport.country}</p>
           <p><strong>Days remaining:</strong> ${days}</p>
           <p><strong>Score:</strong> ${score}</p>
`;
    }

    function getWeatherDescription(weather) {
        if (!weather) {
            return "🌤️ Weather unavailable";
        }

        const code = weather.weather_code;

        let description = "🌤️ Current weather";

        if (code === 0) description = "☀️ Clear sky";
        else if (code === 1 || code === 2) description = "🌤️ Partly cloudy";
        else if (code === 3) description = "☁️ Cloudy";
        else if (code >= 45 && code <= 48) description = "🌫️ Fog";
        else if (code >= 51 && code <= 67) description = "🌧️ Rain";
        else if (code >= 71 && code <= 77) description = "❄️ Snow";
        else if (code >= 80 && code <= 82) description = "🌦️ Rain showers";
        else if (code >= 95) description = "⛈️ Thunderstorm";

        return `<p class="weather-info">${description} · ${weather.temperature} °C</p>`;
    }


    async function resumeGame() {

        if (!gameId) {
            return;
        }

        try {

            const response = await fetch(
                "http://127.0.0.1:5000/api/resume",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        game_id: gameId
                    })
                }
            );

            const data = await response.json();

            if (data.status !== "success") {

                localStorage.removeItem("game_id");
                gameId = null;

                gameInfo.innerHTML = `
                    <p>${data.message}</p>
                `;

                return;
            }

            currentAirport = {
                airport: data.airport,
                country: data.country,
                latitude: data.latitude,
                longitude: data.longitude
            };

            days = data.days;
            score = data.score;

            showGameState();

            await loadChoices();

        } catch (error) {

            console.error("Error resuming game:", error);

            gameInfo.innerHTML = `
                <p>Could not recover the saved game.</p>
                <p>Please check if the Flask server is running.</p>
            `;
        }
    }


    async function loadChoices(arrivalHTML = null) {

        try {

            const response = await fetch(
                "http://127.0.0.1:5000/api/choices",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        game_id: gameId
                    })
                }
            );

            const data = await response.json();

            if (data.status !== "success") {

                gameInfo.innerHTML += `
                    <p>${data.message}</p>
                `;

                return;
            }
            if (typeof drawTurnMarkers === "function") {
                drawTurnMarkers(currentAirport, data.choices);
            }
            let choicesHTML = `
                <h2>Choose your next destination</h2>
                ${getDaysMessage()}
            `;

            data.choices.forEach(function (choice, index) {

                choicesHTML += `
                    <button class="airport-choice" data-index="${index}">
                        <h3>✈️ Destination ${index + 1}</h3>
                       <p><strong>Airport:</strong> ${choice.airport}</p>
                       <p><strong>Country:</strong> ${choice.country}</p>
                        <p><strong>Distance:</strong> ${choice.distance} km</p>
                       <p><strong>Days:</strong> -${choice.days}</p>
                        ${getWeatherDescription(choice.weather)}
                    </button>
                `;

            });

            choicesHTML += `
                <div class="game-controls">
                    <button id="quit-game-btn">QUIT GAME</button>
                </div>
            `;

            if (arrivalHTML !== null) {
                gameInfo.innerHTML = arrivalHTML + choicesHTML;
            } else {
                gameInfo.innerHTML += choicesHTML;
            }

            const airportButtons = document.querySelectorAll(".airport-choice");

            airportButtons.forEach(function (airportButton) {

                airportButton.addEventListener("click", async function () {

                    const index = airportButton.dataset.index;
                    const selectedAirport = data.choices[index];

                    await travel(selectedAirport);

                });

            });

            const quitGameBtn = document.getElementById("quit-game-btn");

            quitGameBtn.addEventListener("click", function () {

                const confirmationHTML = `
                    <div id="quit-confirmation">
                        <h2>Do you want to quit the game?</h2>
                        <p>Your progress will be saved.</p>

                        <button id="confirm-quit-btn">QUIT GAME</button>
                        <button id="continue-playing-btn">CONTINUE PLAYING</button>
                    </div>
                `;

                gameInfo.insertAdjacentHTML("beforeend", confirmationHTML);

                document.getElementById("confirm-quit-btn").addEventListener("click", function () {

                    window.location.href = "../sivusto.html";

                });

                document.getElementById("continue-playing-btn").addEventListener("click", function () {

                    document.getElementById("quit-confirmation").remove();

                });

            });

        } catch (error) {

            console.error("Error loading choices:", error);

            gameInfo.innerHTML += `
                <p>Could not load destination choices.</p>
            `;
        }
    }


    async function travel(destination) {

        const startAirport = currentAirport;

        try {

            const response = await fetch(
                "http://127.0.0.1:5000/api/travel",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        game_id: gameId,
                        destination: destination
                    })
                }
            );

            const data = await response.json();

            if (data.status !== "success") {

                gameInfo.innerHTML = `
                    <p>${data.message}</p>
                `;

                return;
            }

            currentAirport = {
                airport: data.airport,
                country: data.country,
                latitude: data.latitude,
                longitude: data.longitude
            };

            if (typeof drawFlightRoute === "function") {
                drawFlightRoute(startAirport, currentAirport);
            }

            days = data.days;
            score = data.score;

            let eventHTML = "";

            if (data.event) {

                const eventColor =
                    data.event.type === "positive" ? "green" : "red";

                eventHTML = `
                    <h3>Event: ${data.event.name}</h3>
                    <p style="color: ${eventColor}">
                        ${data.event.type === "positive"
                        ? "Positive event"
                        : "Negative event"
                    }
                    </p>
                    <p class="points-change">Points change: ${data.event.score_change}</p>
                `;

            } else {

                eventHTML = "<p>No event occurred.</p>";
            }


            if (days > 0) {
                const arrivalHTML = `
                <h2>You have arrived!</h2>
                <p><strong>Airport:</strong> ${currentAirport.airport}</p>
                <p><strong>Country:</strong> ${currentAirport.country}</p>
                <p><strong>Days remaining:</strong> ${days}</p>
                <p><strong>Score:</strong> ${score}</p>
                ${eventHTML}
            `;
                await loadChoices(arrivalHTML);
            }

            if (days <= 0) {

                const carbon = data.carbon_footprint;
                const finalScore = score;
                const hasCarbon = carbon !== null && carbon !== undefined;

                gameInfo.innerHTML = `
                   <h2>😭 You Have Run Out of Days!</h2>
                   <p>Final score: ${finalScore}</p>

                   <div id="end-scoreboard-section">
                       <h2>🏆 Scoreboard</h2>
                       <input type="text" id="scoreboard-name" placeholder="Enter your name" maxlength="25" />
                       <button id="save-score-btn" type="button">Save your score</button>
                       <p id="scoreboard-msg"></p>

                       <h3>Scores</h3>
                       <p id="end-pelaajat">Players: 0</p>
                       <p id="end-ennatys">Highscore: 0</p>

                       <h3>TOP 10</h3>
                       <ol id="end-lista"></ol>
                       <button id="end-tyhjenna" type="button">Clear score</button>
                   </div>

                   ${hasCarbon ? `
                   <h2>Your Environmental Impact 🌍</h2>
                   <p>Total distance travelled: ${carbon.total_distance_km} km</p>
                   <p>Estimated flight CO₂ emissions: ${carbon.flight_co2_kg} kg</p>
                  <p>Short flight travelled distance: ${carbon.short_flight_distance_km} km</p>
                  <p>Train CO₂ emissions: ${carbon.train_co2_kg} kg</p>
                  <p>Potential CO₂ savings: ${carbon.potential_co2_savings_kg} kg</p>
                  <p>${carbon.message}</p>
                  <p>${carbon.train_message}</p>
                  ` : `
                <h2>Your Environmental Impact 🌍</h2>
                <p>Environmental data is temporarily unavailable.</p>
                `}

                 <button id="play-again-btn">Play Again</button>
                 <button id="main-menu-btn">Go Back to Main Menu</button>
                 `;

                localStorage.removeItem("game_id");
                gameId = null;

                paivitaEndScoreboard();

                document.getElementById("save-score-btn").addEventListener("click", function () {
                    const nameInput = document.getElementById("scoreboard-name");
                    const msgEl = document.getElementById("scoreboard-msg");
                    const saveBtn = document.getElementById("save-score-btn");

                    tallennaTulos(nameInput.value, finalScore);
                    paivitaEndScoreboard();

                    msgEl.textContent = `Tallennettu ${finalScore} pistettä!`;
                    nameInput.disabled = true;
                    saveBtn.disabled = true;
                });

                document.getElementById("end-tyhjenna").addEventListener("click", function () {
                    if (confirm("Poistetaanko kaikki pisteet?")) {
                        localStorage.removeItem(SCORE_KEY);
                        paivitaEndScoreboard();
                    }
                });

                document.getElementById("play-again-btn").addEventListener("click", function () {
                    gameInfo.innerHTML = "";
                    mainMenu.style.display = "none";
                    continentSelection.style.display = "block";
                });

                document.getElementById("main-menu-btn").addEventListener("click", function () {
                    window.location.href = "../sivusto.html";
                });

                return;
            }



        } catch (error) {

            console.error("Travel error:", error);

            gameInfo.innerHTML = `
                <p>Could not complete the journey.</p>
            `;
        }
    }


    buttons.forEach(function (button) {

        button.addEventListener("click", async function () {

            const continent = button.dataset.continent;

            if (typeof resetFlightMap === "function") {
                resetFlightMap();
            }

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

                if (data.status !== "success") {

                    gameInfo.textContent = data.message;
                    return;
                }

                gameId = data.game_id;

                localStorage.setItem("game_id", gameId);

                currentAirport = {
                    airport: data.airport,
                    country: data.country,
                    latitude: data.latitude,
                    longitude: data.longitude
                };

                days = data.days;
                score = data.score;

                mainMenu.style.display = "none";
                continentSelection.style.display = "none";

                gameInfo.innerHTML = `
                    <h2>Game started!</h2>
                    <p>Continent: ${data.continent}</p>
                    <p>Starting airport: ${data.airport}</p>
                    <p>Country: ${data.country}</p>
                    <p>Days: ${days}</p>
                    <p>Score: ${score}</p>
                `;

                await loadChoices();

            } catch (error) {

                console.error("Connection error:", error);

                gameInfo.textContent = `
                    Could not connect to the game server.
                `;
            }

        });

    });


    if (gameId) {
        mainMenu.style.display = "block";
        continentSelection.style.display = "none";
    } else {
        mainMenu.style.display = "none";
        continentSelection.style.display = "block";
    }

});

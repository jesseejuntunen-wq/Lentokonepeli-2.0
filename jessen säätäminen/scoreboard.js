
const avain = "villapaitaScores";

function paivitaScoreboard() {
    const scores = JSON.parse(localStorage.getItem(avain) || "[]");

    scores.sort((a, b) => b.pisteet - a.pisteet);

    document.getElementById("pelaajat").textContent =
        "Players: " + scores.length;

    document.getElementById("ennatys").textContent =
        "High Score: " + (scores[0]?.pisteet || 0);

    const lista = document.getElementById("lista");
    lista.innerHTML = "";

    scores.slice(0, 10).forEach(tulos => {
        const kohta = document.createElement("li");
        kohta.textContent = `${tulos.nimi} - ${tulos.pisteet} points`;
        lista.appendChild(kohta);
    });

    if (scores.length === 0) {
        lista.innerHTML = "<li>No scores yet</li>";
    }
}

document.getElementById("tyhjenna").onclick = () => {
    if (confirm("Clear all scores?")) {
        localStorage.removeItem(avain);
        paivitaScoreboard();
    }
};

paivitaScoreboard();


const avain = "villapaitaScores";

function paivitaScoreboard() {
    const scores = JSON.parse(localStorage.getItem(avain) || "[]");

    scores.sort((a, b) => b.pisteet - a.pisteet);

    document.getElementById("pelaajat").textContent =
        "Pelaajia: " + scores.length;

    document.getElementById("ennatys").textContent =
        "Ennätys: " + (scores[0]?.pisteet || 0);

    const lista = document.getElementById("lista");
    lista.innerHTML = "";

    scores.slice(0, 10).forEach(tulos => {
        const kohta = document.createElement("li");
        kohta.textContent = `${tulos.nimi} - ${tulos.pisteet} pistettä`;
        lista.appendChild(kohta);
    });

    if (scores.length === 0) {
        lista.innerHTML = "<li>Ei vielä tuloksia</li>";
    }
}

document.getElementById("tyhjenna").onclick = () => {
    if (confirm("Poistetaanko kaikki pisteet?")) {
        localStorage.removeItem(avain);
        paivitaScoreboard();
    }
};

paivitaScoreboard();

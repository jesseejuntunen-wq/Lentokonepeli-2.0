
const avain = "villapaitaScores";

function haeScores() {
    return JSON.parse(localStorage.getItem(avain) || "[]");
}

function tallennaTulos(nimi, pisteet) {
    const scores = haeScores();

    const vanha = scores.find(
        t => t.nimi.toLowerCase() === nimi.toLowerCase()
    );

    if (vanha) {
        vanha.pisteet = Math.max(vanha.pisteet, pisteet);
    } else {
        scores.push({ nimi, pisteet });
    }

    scores.sort((a, b) => b.pisteet - a.pisteet);
    localStorage.setItem(avain, JSON.stringify(scores));
}

function pelaaPeli() {
    let pisteet = 0;

    // TÄHÄN TULEE PELIKOODI

    return pisteet;
}

document.getElementById("play").onclick = () => {
    const pisteet = pelaaPeli();
    const nimi = prompt("Anna käyttäjänimesi:")?.trim() || "Nimetön";

    tallennaTulos(nimi, pisteet);
};

document.getElementById("pisteet").onclick = () => {
    window.open("scoreboard.html", "Leaderboard", "width=600,height=700");
};


const avain = "villapaitaScores";

// Haetaan tallennetut tulokset
function haeScores() {
    return JSON.parse(localStorage.getItem(avain) || "[]");
}

// Tallennetaan uusi tulos
function tallennaTulos(nimi, pisteet) {
    const scores = haeScores();

    scores.push({
        nimi: nimi,
        pisteet: Number(pisteet)
    });

    scores.sort((a, b) => b.pisteet - a.pisteet);

    localStorage.setItem(avain, JSON.stringify(scores));
}

// Varsinainen peli
function pelaaPeli() {
    let pisteet = 0;

    // TÄHÄN LISÄTÄÄN VARSINAINEN PELIKOODI

    return pisteet;
}

// Avataan scoreboard omaan ikkunaan
function avaaScoreboard() {
    const ikkuna = window.open(
        "",
        "Leaderboard",
        "width=600,height=700"
    );

    if (!ikkuna) {
        alert("Salli ponnahdusikkunat!");
        return;
    }

    const scores = haeScores();

    const lista = scores
        .sort((a, b) => b.pisteet - a.pisteet)
        .slice(0, 10)
        .map(t => `<li>${turvallinen(t.nimi)} - ${Number(t.pisteet)} pistettä</li>`)
        .join("");

    ikkuna.document.open();

    ikkuna.document.write(`
        <!DOCTYPE html>
        <html lang="fi">
        <head>
            <meta charset="UTF-8">
            <title>Scoreboard</title>
            <link rel="stylesheet"
            href="${new URL("sivu copy.css", location.href).href}">
        </head>
        <body>
            <h1> Jessen vitun hieno scoreboard</h1>

            <h2>Tilastot</h2>
            <p>Pelejä: ${scores.length}</p>
            <p>Ennätys: ${scores[0]?.pisteet || 0}</p>

            <h2>TOP 10</h2>
            <ol id="lista">
                ${lista || "<li>Ei vielä tuloksia</li>"}
            </ol>

            <button id="tyhjenna">Tyhjennä pisteet</button>
        </body>
        </html>
    `);

    ikkuna.document.close();

    ikkuna.document.getElementById("tyhjenna").onclick = () => {
        localStorage.removeItem(avain);
        ikkuna.location.reload();
    };
}

// Estetään HTML-koodin lisääminen pelaajan nimellä
function turvallinen(teksti) {
    const div = document.createElement("div");
    div.textContent = teksti;
    return div.innerHTML;
}

// Play-nappi
document.getElementById("play").onclick = () => {
    const pisteet = pelaaPeli();

    const nimi = prompt("Peli ohi! Nimesi:")?.trim() || "Nimetön";

    tallennaTulos(nimi, pisteet);
};

// Scoreboard-nappi
document.getElementById("pisteet").onclick = avaaScoreboard;

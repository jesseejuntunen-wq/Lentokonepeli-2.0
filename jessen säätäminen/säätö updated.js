
const play = document.querySelector("#play");
const pisteet = document.querySelector("#pisteet");

const hae = () => JSON.parse(localStorage.getItem("villapaitaScores") || "[]");
const tallenna = lista => localStorage.setItem("villapaitaScores", JSON.stringify(lista));

function pelaaPeli() {
    return 450;
}

// PELAA
play.onclick = () => {
    const lista = hae();
    const tulos = pelaaPeli();
    const nimi = prompt("Nimesi:")?.trim().slice(0, 20) || "Nimetön";

    lista.push({
        nimi,
        pisteet: tulos,
       
    });

    tallenna(lista);
    alert("Pisteet tallennettu!");
};

// SCOREBOARD
pisteet.onclick = () => {
    const lista = hae().sort((a, b) => b.pisteet - a.pisteet);
    const top = lista.slice(0, 10);
    const ennatys = lista[0]?.pisteet || 0;

    const turvallinen = s => String(s ?? "").replace(/[&<>"']/g, c =>
        ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])
    );

    const ikkuna = window.open("", "Scoreboard", "width=750,height=850");
    if (!ikkuna) return alert("Selain esti ikkunan avaamisen!");

    ikkuna.document.write(`
        <!DOCTYPE html>
        <html lang="fi">
        <head>
            <meta charset="UTF-8">
            <title>Scoreboard</title>
            <link rel="stylesheet" href="${new URL("sivu%20copy.css", location.href).href}">
        </head>

        <body class="scoreboard">

            <h1> JESSEN VITUN HIENO SCOREBOARD</h1>

            <div class="tilastot">
                <div class="kortti">
                    Pelit
                    <h2>${lista.length}</h2>
                </div>

                <div class="kortti">
                    Ennätys
                    <h2>${ennatys}</h2>
                </div>
            </div>

            <h2> TOP 3</h2>

            <div class="podium">
                ${top.slice(0, 3).map((t, i) => `
                    <div class="kortti ${["ykkonen","kakkonen","kolmonen"][i]}">
                        <h1>${["🥇","🥈","🥉"][i]}</h1>
                        ${turvallinen(t.nimi)}
                        <h3>${t.pisteet} P</h3>
                    </div>
                `).join("") || "Ei vielä tuloksia!"}
            </div>

            <h2> TOP 10</h2>

            <table>
                <tr>
                    <th>Sija</th>
                    <th>Nimi</th>
                    <th>Pisteet</th>
                    
                </tr>

                ${top.map((t, i) => `
                    <tr>
                        <td>${i + 1}.</td>
                        <td>${turvallinen(t.nimi)}</td>
                        <td>${t.pisteet}</td>
                        
                    </tr>
                `).join("")}
            </table>

            <button id="tyhjenna">Tyhjennä scoreboard</button>

            <script>
                document.querySelector("#tyhjenna").onclick = () => {
                    if (confirm("Poistetaanko kaikki pisteet?")) {
                        localStorage.removeItem("villapaitaScores");
                        location.reload();
                    }
                };
            <\/script>

        </body>
        </html>
    `);

    ikkuna.document.close();
};

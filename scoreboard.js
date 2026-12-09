const STORAGE_KEY = "villapaita_scoreboard_v1";

const listaEl = document.getElementById("scoreboard_lista");
const pelitEl = document.getElementById("pelit");
const ennatysEl = document.getElementById("ennatys");
const tyhjennaNappi = document.getElementById("tyhjenna_pisteet");

function lataaData() {
    try {
        const tallennettu = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (tallennettu && Array.isArray(tallennettu.scores)) {
            return {
                scores: tallennettu.scores,
                pelit: Number(tallennettu.pelit) || 0
            };
        }
    } catch (e) {
        console.warn("Scoreboardin lataus epäonnistui:", e);
    }
    return { scores: [], pelit: 0 };
}

let state = lataaData();

function tallennaData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function paivitaScoreboard() {
    const jarjestetty = [...state.scores]
        .sort((a, b) => b.pisteet - a.pisteet)
        .slice(0, 10);

    pelitEl.textContent = `Pelejä: ${state.pelit}`;
    ennatysEl.textContent = `Ennätys: ${jarjestetty.length ? jarjestetty[0].pisteet : 0}`;

    listaEl.innerHTML = jarjestetty.length
        ? jarjestetty
            .map((tulos, i) => `<li>${i + 1}. ${tulos.nimi} - ${tulos.pisteet}</li>`)
            .join("")
        : "<li>Ei vielä tuloksia</li>";
}

tyhjennaNappi.addEventListener("click", function () {
    state = { scores: [], pelit: 0 };
    tallennaData();
    paivitaScoreboard();
});

paivitaScoreboard();
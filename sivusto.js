document.getElementById("play")?.addEventListener("click", () => { window.location.href = "Aleiky_play_button/play.html"; });
document.getElementById("pisteet").addEventListener("click", function () {
    window.location.href = "jessen säätäminen/scoreboard.html";
});


document.addEventListener("DOMContentLoaded", () => {
    const ohjeetNappi = document.getElementById("ohjeet");
    const suljeOhjeetNappi = document.getElementById("sulje_ohjeet");
    const ohjeetLaatikko = document.getElementById("ohjeet_laatikko");

    if (ohjeetNappi && ohjeetLaatikko) {
        ohjeetNappi.addEventListener("click", () => {
            ohjeetLaatikko.style.display = "block";
        });
    }

    if (suljeOhjeetNappi && ohjeetLaatikko) {
        suljeOhjeetNappi.addEventListener("click", () => {
            ohjeetLaatikko.style.display = "none";
        });
    }
});

document.addEventListener("DOMContentLoaded", () => {
    const ohjeetNappi = document.getElementById("ohjeet");
    const suljeOhjeetNappi = document.getElementById("sulje_ohjeet");
    const ohjeetLaatikko = document.getElementById("ohjeet_laatikko");
    const menuLaatikko = document.querySelector(".menu_laatikko");
    const otsikko = document.querySelector("h1");

    ohjeetNappi.addEventListener("click", () => {
        menuLaatikko.style.display = "none";
        otsikko.style.display = "none";
        ohjeetLaatikko.style.display = "block";
    });

    suljeOhjeetNappi.addEventListener("click", () => {
        ohjeetLaatikko.style.display = "none";
        menuLaatikko.style.display = "flex";
        otsikko.style.display = "block";
    });
});

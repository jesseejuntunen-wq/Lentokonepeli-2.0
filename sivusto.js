document.getElementById("play")?.addEventListener("click", () => { window.location.href = "Aleiky_play_button/play.html"; });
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

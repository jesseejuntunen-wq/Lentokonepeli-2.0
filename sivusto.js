console.log("Haloo toimiiks tää paska")

const playButton = document.querySelector("#play");

playButton.addEventListener("click", function () {
    window.location.href = "Aleiky_play_button/play.html";
});


//tähän piste paskat jippii
const scores = [];

const pisteet = 450;


const syote = prompt("Peli ohi! Nimesi:");
const nimi = syote && syote.trim() ? syote.trim() : "Nimetön";

scores.push({ pisteet, nimi });

const jarjestetty = [...scores].sort((a, b) => b.pisteet - a.pisteet);

console.log("--- SCOREBOARD ---");
jarjestetty.forEach((tulos, indeksi) => {
    console.log(`${indeksi + 1}. ${tulos.nimi} - ${tulos.pisteet}`);
});


//laita loppuun miron pisteet max 10









import traceback
from flask import Flask, render_template, request, jsonify
import secrets

from peli import aloita_peli, valitse_lentokentta
from database import muodosta_yhteys

app = Flask(__name__)

# Pelit säilyvät palvelimen muistissa niin kauan kuin palvelin käy.
pelit = {}


@app.route("/")
def etusivu():
    return render_template("index.html")


@app.route("/scoreboard")
def tulostaulukko():
    return render_template("scoreboard.html")


@app.route("/api/start", methods=["POST"])
def start():
    data = request.get_json()
    maanosa = data.get("maanosa")

    try:
        tila = aloita_peli(maanosa)
        peli_id = secrets.token_urlsafe(16)
        pelit[peli_id] = tila

        return jsonify({
            "peli_id": peli_id,
            "aika": tila["aika"],
            "pisteet": tila["pisteet"],
            "paikka": tila["paikka"],
            "vaihtoehdot": tila["vaihtoehdot"]
        })

    except Exception as virhe:
        print("PELIN ALOITUSVIRHE:", repr(virhe))
        return jsonify({"virhe": str(virhe)}), 400


@app.route("/api/choose", methods=["POST"])
def choose():
    data = request.get_json()
    peli_id = data.get("peli_id")
    valinta = data.get("valinta")

    tila = pelit.get(peli_id)

    if not tila:
        return jsonify({"virhe": "Peliä ei löytynyt."}), 404

    try:
        tulos = valitse_lentokentta(tila, int(valinta))

        if tulos["peli_loppui"]:
            del pelit[peli_id]
        else:
            tulos["vaihtoehdot"] = tila["vaihtoehdot"]

        return jsonify(tulos)

    except Exception as virhe:
        return jsonify({"virhe": str(virhe)}), 400


@app.route("/api/leaderboard")
def leaderboard():
    yhteys = muodosta_yhteys()
    kursori = yhteys.cursor(dictionary=True)

    kursori.execute("""
        SELECT nimi, pisteet
        FROM leaderboard
        ORDER BY pisteet DESC
        LIMIT 10
    """)

    tulokset = kursori.fetchall()
    kursori.close()
    yhteys.close()

    return jsonify(tulokset)


@app.route("/api/score", methods=["POST"])
def save_score():
    data = request.get_json()
    nimi = str(data.get("nimi", "")).strip()
    pisteet = data.get("pisteet")

    if not nimi or len(nimi) > 30:
        return jsonify({"virhe": "Anna nimi (enintään 30 merkkiä)."}), 400

    try:
        pisteet = float(pisteet)
    except (TypeError, ValueError):
        return jsonify({"virhe": "Virheellinen pistemäärä."}), 400

    if pisteet < 0:
        return jsonify({"virhe": "Virheellinen pistemäärä."}), 400

    yhteys = muodosta_yhteys()
    kursori = yhteys.cursor()

    kursori.execute("""
        INSERT INTO leaderboard (nimi, pisteet)
        VALUES (%s, %s)
        ON DUPLICATE KEY UPDATE
        pisteet = GREATEST(pisteet, VALUES(pisteet))
    """, (nimi, pisteet))

    yhteys.commit()
    kursori.close()
    yhteys.close()

    return jsonify({"onnistui": True})


if __name__ == "__main__":
    app.run(debug=True)

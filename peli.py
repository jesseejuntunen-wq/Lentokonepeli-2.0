
import random
from geopy.distance import geodesic
from database import muodosta_yhteys


MAANOSAT = {
    "EU": "EU",
    "NA": "NA",
    "SA": "SA",
    "AS": "AS",
    "AF": "AF"
}


def hae_lentokentta(maanosa=None):
    yhteys = muodosta_yhteys()
    kursori = yhteys.cursor()

    sql = """
        SELECT airport.name, country.name,
               airport.latitude_deg, airport.longitude_deg
        FROM airport
        JOIN country ON airport.iso_country = country.iso_country
        WHERE airport.latitude_deg IS NOT NULL
          AND airport.longitude_deg IS NOT NULL
    """
    parametrit = ()

    if maanosa:
        sql += " AND country.continent = %s"
        parametrit = (maanosa,)

    sql += " ORDER BY RAND() LIMIT 1"

    kursori.execute(sql, parametrit)
    tulos = kursori.fetchone()

    kursori.close()
    yhteys.close()

    if not tulos:
        raise ValueError("Lentokenttää ei löytynyt.")

    return {
        "nimi": tulos[0],
        "maa": tulos[1],
        "lat": float(tulos[2]),
        "lon": float(tulos[3])
    }


def hae_vaihtoehdot(nykyinen):
    yhteys = muodosta_yhteys()
    kursori = yhteys.cursor()

    sql = """
        SELECT airport.name, country.name,
               airport.latitude_deg, airport.longitude_deg
        FROM airport
        JOIN country ON airport.iso_country = country.iso_country
        WHERE airport.latitude_deg IS NOT NULL
          AND airport.longitude_deg IS NOT NULL
        ORDER BY RAND()
        LIMIT 500
    """

    vaihtoehdot = None

    # Yritetään löytää kaikki kolme etäisyysluokkaa.
    for yritys in range(20):
        kursori.execute(sql)
        lentokentat = kursori.fetchall()

        luokat = [[], [], []]

        for kentta in lentokentat:
            sijainti = (float(kentta[2]), float(kentta[3]))
            nykyinen_sijainti = (nykyinen["lat"], nykyinen["lon"])

            etaisyys = geodesic(
                nykyinen_sijainti, sijainti
            ).km

            tieto = {
                "nimi": kentta[0],
                "maa": kentta[1],
                "lat": float(kentta[2]),
                "lon": float(kentta[3]),
                "etaisyys": round(etaisyys)
            }

            if 100 <= etaisyys < 1000:
                luokat[0].append(tieto)
            elif 1000 <= etaisyys < 3000:
                luokat[1].append(tieto)
            elif 3000 <= etaisyys <= 6000:
                luokat[2].append(tieto)

        if all(luokat):
            vaihtoehdot = [
                random.choice(luokka) for luokka in luokat
            ]
            break

    kursori.close()
    yhteys.close()

    if vaihtoehdot is None:
        raise ValueError("Sopivia lentokenttiä ei löytynyt.")

    return vaihtoehdot


def hae_tapahtuma():
    yhteys = muodosta_yhteys()
    kursori = yhteys.cursor()

    positiivinen = random.choice([True, False])

    if positiivinen:
        kursori.execute(
            "SELECT nimi, vaikutus FROM pos_tapahtumat "
            "ORDER BY RAND() LIMIT 1"
        )
    else:
        kursori.execute(
            "SELECT nimi, aika_muutos FROM tapahtumat "
            "ORDER BY RAND() LIMIT 1"
        )

    tapahtuma = kursori.fetchone()

    kursori.close()
    yhteys.close()

    if not tapahtuma:
        return None

    return {
        "nimi": tapahtuma[0],
        "vaikutus": float(tapahtuma[1]),
        "tyyppi": "positiivinen" if positiivinen else "negatiivinen"
    }


def aloita_peli(maanosa):
    if maanosa not in MAANOSAT:
        raise ValueError("Virheellinen maanosa.")

    paikka = hae_lentokentta(maanosa)

    tila = {
        "aika": 30,
        "pisteet": 0.0,
        "paikka": paikka,
        "vaihtoehdot": []
    }

    tila["vaihtoehdot"] = hae_vaihtoehdot(paikka)
    return tila


def valitse_lentokentta(tila, valinta):
    if valinta not in (1, 2, 3):
        raise ValueError("Valitse vaihtoehto 1, 2 tai 3.")

    paikka = tila["vaihtoehdot"][valinta - 1]
    tila["paikka"] = paikka
    tila["aika"] -= valinta

    tapahtuma = None
    vaikutus = 0.0

    if tila["aika"] > 0:
        tapahtuma = hae_tapahtuma()

        if tapahtuma:
            vaikutus = tapahtuma["vaikutus"]

            if valinta == 2:
                vaikutus *= 1.2
            elif valinta == 3:
                vaikutus *= 1.3

            vaikutus = round(vaikutus, 2)
            tila["pisteet"] = round(
                tila["pisteet"] + vaikutus, 2
            )

        tila["vaihtoehdot"] = hae_vaihtoehdot(paikka)
    else:
        tila["vaihtoehdot"] = []

    return {
        "paikka": paikka,
        "aika": tila["aika"],
        "pisteet": tila["pisteet"],
        "tapahtuma": tapahtuma,
        "tapahtuman_vaikutus": vaikutus,
        "peli_loppui": tila["aika"] <= 0
    }

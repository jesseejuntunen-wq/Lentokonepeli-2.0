
import traceback
from database import muodosta_yhteys

try:
    print("Testataan tietokantayhteyttä...")

    yhteys = muodosta_yhteys()
    print("Tietokantayhteys onnistui!")

    kursori = yhteys.cursor()

    kursori.execute("SHOW TABLES")

    print("Tietokannan taulut:")

    for taulu in kursori.fetchall():
        print(taulu)

    kursori.close()
    yhteys.close()

except Exception:
    traceback.print_exc()

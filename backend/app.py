
from flask import Flask, jsonify, request
from flask import Flask, jsonify
from flask_cors import CORS
import mysql.connector
import random


app = Flask(__name__)
CORS(app)


def get_connection():
    return mysql.connector.connect(
        host="127.0.0.1",
        port=3306,
        database="flight_game",
        user="root",
        password="Aventura050505"
    )


@app.route("/api/start", methods=["POST"])
def start_game():

    valid_continents = ["EU", "NA", "SA", "AS", "AF"]

    continent = random.choice(valid_continents)

    connection = get_connection()
    cursor = connection.cursor()

    sql = """
        SELECT airport.name, country.name
        FROM airport
        JOIN country
        ON airport.iso_country = country.iso_country
        WHERE country.continent = %s
        AND airport.latitude_deg IS NOT NULL
        AND airport.longitude_deg IS NOT NULL
        ORDER BY RAND()
        LIMIT 1
    """

    cursor.execute(sql, (continent,))
    airport = cursor.fetchone()

    cursor.close()
    connection.close()

    if airport is None:
        return jsonify({
            "status": "error",
            "message": "No airport found"
        }), 404

    return jsonify({
        "status": "success",
        "continent": continent,
        "airport": airport[0],
        "country": airport[1],
        "days": 30,
        "score": 0
    })


if __name__ == "__main__":
    app.run(debug=True)

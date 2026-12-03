
from flask import Flask, jsonify, request
from flask_cors import CORS
import mysql.connector
import random
from geopy.distance import geodesic


app = Flask(__name__)
CORS(app)

# SQL connection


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

    data = request.get_json()

    continent = data.get("continent")

    valid_continents = ["EU", "NA", "SA", "AS", "AF"]

    if continent not in valid_continents:
        return jsonify({
            "status": "error",
            "message": "Invalid continent"
        }), 400

    connection = get_connection()
    cursor = connection.cursor()

    sql = """
        SELECT airport.name, country.name,
       airport.latitude_deg, airport.longitude_deg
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
        "latitude": airport[2],
        "longitude": airport[3],
        "days": 30,
        "score": 0
    })


@app.route("/api/choices", methods=["POST"])
def get_choices():

    data = request.get_json()

    latitude = data.get("latitude")
    longitude = data.get("longitude")

    connection = get_connection()
    cursor = connection.cursor()

    sql = """
        SELECT airport.name, country.name,
               airport.latitude_deg, airport.longitude_deg
        FROM airport
        JOIN country
        ON airport.iso_country = country.iso_country
        WHERE airport.latitude_deg IS NOT NULL
        AND airport.longitude_deg IS NOT NULL
        ORDER BY RAND()
        LIMIT 500
    """

    cursor.execute(sql)
    airports = cursor.fetchall()

    cursor.close()
    connection.close()

    short_distance = []
    medium_distance = []
    long_distance = []

    for airport in airports:

        airport_latitude = airport[2]
        airport_longitude = airport[3]

        distance = geodesic(
            (latitude, longitude),
            (airport_latitude, airport_longitude)
        ).km

        if 100 <= distance <= 1000:
            short_distance.append((airport, distance))

        elif 1000 < distance <= 3000:
            medium_distance.append((airport, distance))

        elif 3000 < distance <= 6000:
            long_distance.append((airport, distance))

    if not short_distance or not medium_distance or not long_distance:
        return jsonify({
            "status": "error",
            "message": "Not enough airports in distance ranges"
        }), 404

    selected_airports = [
        random.choice(short_distance),
        random.choice(medium_distance),
        random.choice(long_distance)
    ]

    choices = []

    for airport, distance in selected_airports:
        choices.append({
            "airport": airport[0],
            "country": airport[1],
            "latitude": airport[2],
            "longitude": airport[3],
            "distance": round(distance),
            "days": 1 if distance <= 1000 else 2 if distance <= 3000 else 3
        })

    return jsonify({
        "status": "success",
        "choices": choices
    })


if __name__ == "__main__":
    app.run(debug=True)

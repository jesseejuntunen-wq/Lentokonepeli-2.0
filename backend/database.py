
import mysql.connector
from airport import Airport


class AirportDatabase:

    def get_connection(self):
        return mysql.connector.connect(
            host="127.0.0.1",
            port=3306,
            database="flight_game",
            user="root",
            password="Aventura050505"
        )

    def get_random_start_airport(self, continent):

        connection = self.get_connection()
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
        result = cursor.fetchone()

        cursor.close()
        connection.close()

        if result is None:
            return None

        return Airport(
            result[0],
            result[1],
            result[2],
            result[3]
        )

    def get_random_airports(self):

        connection = self.get_connection()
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
            LIMIT 800
        """

        cursor.execute(sql)
        results = cursor.fetchall()

        cursor.close()
        connection.close()

        airports = []

        for result in results:

            airport = Airport(
                result[0],
                result[1],
                result[2],
                result[3]
            )

            airports.append(airport)

        return airports

    def get_random_positive_event(self):

        connection = self.get_connection()
        cursor = connection.cursor()

        sql = """
            SELECT nimi, vaikutus
            FROM pos_tapahtumat
            ORDER BY RAND()
            LIMIT 1
        """

        cursor.execute(sql)
        event = cursor.fetchone()

        cursor.close()
        connection.close()

        return event

    def get_random_negative_event(self):

        connection = self.get_connection()
        cursor = connection.cursor()

        sql = """
            SELECT nimi, aika_muutos
            FROM tapahtumat
            ORDER BY RAND()
            LIMIT 1
        """

        cursor.execute(sql)
        event = cursor.fetchone()

        cursor.close()
        connection.close()

        return event

    def save_game(self, game_id, continent, airport, days, score, status="playing"):

        connection = self.get_connection()
        cursor = connection.cursor()

        sql = """
            INSERT INTO games (
                game_id,
                continent,
                current_airport,
                current_country,
                latitude,
                longitude,
                days,
                score,
                status
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)

            ON DUPLICATE KEY UPDATE
                current_airport = VALUES(current_airport),
                current_country = VALUES(current_country),
                latitude = VALUES(latitude),
                longitude = VALUES(longitude),
                days = VALUES(days),
                score = VALUES(score),
                status = VALUES(status)
        """

        values = (
            game_id,
            continent,
            airport.name,
            airport.country,
            airport.latitude,
            airport.longitude,
            days,
            score,
            status
        )

        cursor.execute(sql, values)
        connection.commit()

        cursor.close()
        connection.close()

    def get_game(self, game_id):

        connection = self.get_connection()
        cursor = connection.cursor(dictionary=True)

        sql = """
            SELECT *
            FROM games
            WHERE game_id = %s
        """

        cursor.execute(sql, (game_id,))
        result = cursor.fetchone()

        cursor.close()
        connection.close()

        return result

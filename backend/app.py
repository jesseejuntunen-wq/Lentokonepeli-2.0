
import uuid

from flask import Flask, jsonify, request, send_file
from flask_cors import CORS

from game import Game
from airport import Airport
from weather import get_weather
from carbon_footprint import CarbonFootprint


class GameAPI:

    def __init__(self):

        self.app = Flask(__name__)
        CORS(self.app)

        self.games = {}

        self.app.route(
            "/api/start",
            methods=["POST"]
        )(self.start_game)

        self.app.route(
            "/api/choices",
            methods=["POST"]
        )(self.get_choices)

        self.app.route(
            "/api/travel",
            methods=["POST"]
        )(self.travel)

        self.app.route(
            "/api/resume",
            methods=["POST"]
        )(self.resume_game)

        self.app.route(
            "/sivusto.html",
            methods=["GET"]
        )(self.main_menu)

    def main_menu(self):

        from pathlib import Path

        menu_path = Path(__file__).resolve().parent.parent / "sivusto.html"

        return send_file(menu_path)

    def load_game(self, game_id):

        game = self.games.get(game_id)

        if game is not None:
            return game

        database = Game().database
        saved_game = database.get_game(game_id)

        if saved_game is None:
            return None

        game = Game()

        game.game_id = saved_game["game_id"]
        game.continent = saved_game["continent"]

        game.current_airport = Airport(
            saved_game["current_airport"],
            saved_game["current_country"],
            saved_game["latitude"],
            saved_game["longitude"]
        )

        game.days = saved_game["days"]
        game.score = saved_game["score"]

        self.games[game_id] = game

        return game

    def resume_game(self):

        data = request.get_json() or {}
        game_id = data.get("game_id")

        if not game_id:
            return jsonify({
                "status": "error",
                "message": "Missing game ID"
            }), 400

        game = self.load_game(game_id)

        if game is None:
            return jsonify({
                "status": "error",
                "message": "Saved game not found"
            }), 404

        airport = game.current_airport

        return jsonify({
            "status": "success",
            "game_id": game.game_id,
            "continent": game.continent,
            "airport": airport.name,
            "country": airport.country,
            "latitude": airport.latitude,
            "longitude": airport.longitude,
            "days": game.days,
            "score": game.score
        })

    def start_game(self):

        data = request.get_json() or {}
        continent = data.get("continent")

        valid_continents = ["EU", "NA", "SA", "AS", "AF"]

        if continent not in valid_continents:
            return jsonify({
                "status": "error",
                "message": "Invalid continent"
            }), 400

        game_id = str(uuid.uuid4())

        game = Game()
        airport = game.start_game(continent, game_id)

        if airport is None:
            return jsonify({
                "status": "error",
                "message": "No airport found"
            }), 404

        game.database.save_game(
            game_id,
            continent,
            airport,
            game.days,
            game.score
        )

        self.games[game_id] = game

        return jsonify({
            "status": "success",
            "game_id": game_id,
            "continent": continent,
            "airport": airport.name,
            "country": airport.country,
            "latitude": airport.latitude,
            "longitude": airport.longitude,
            "days": game.days,
            "score": game.score
        })

    def get_choices(self):

        data = request.get_json() or {}
        game_id = data.get("game_id")

        if game_id:
            game = self.load_game(game_id)

            if game is None:
                return jsonify({
                    "status": "error",
                    "message": "Game not found"
                }), 404

        else:

            latitude = data.get("latitude")
            longitude = data.get("longitude")

            if latitude is None or longitude is None:
                return jsonify({
                    "status": "error",
                    "message": "Missing coordinates"
                }), 400

            game = Game()

            game.current_airport = Airport(
                "Current Airport",
                "Current Country",
                latitude,
                longitude
            )

        choices = game.get_destination_choices()

        if choices is None:
            return jsonify({
                "status": "error",
                "message": "Not enough airports in distance ranges"
            }), 404

        response_choices = []

        for choice in choices:

            airport = choice["airport"]

            weather = get_weather(
                airport.latitude,
                airport.longitude
            )

            response_choices.append({
                "airport": airport.name,
                "country": airport.country,
                "latitude": airport.latitude,
                "longitude": airport.longitude,
                "distance": choice["distance"],
                "days": choice["days"],
                "weather": weather
            })

        return jsonify({
            "status": "success",
            "choices": response_choices
        })

    def travel(self):

        data = request.get_json() or {}

        game_id = data.get("game_id")
        game = self.load_game(game_id)

        if game is None:
            return jsonify({
                "status": "error",
                "message": "Game not found"
            }), 404

        destination_data = data.get("destination")

        if not destination_data:
            return jsonify({
                "status": "error",
                "message": "Missing destination"
            }), 400

        required_fields = [
            "airport", "country", "latitude",
            "longitude", "days"
        ]

        if any(field not in destination_data for field in required_fields):
            return jsonify({
                "status": "error",
                "message": "Incomplete destination information"
            }), 400

        destination_airport = Airport(
            destination_data["airport"],
            destination_data["country"],
            destination_data["latitude"],
            destination_data["longitude"]
        )

        destination = {
            "airport": destination_airport,
            "days": destination_data["days"]
        }

        result = game.travel(destination)

        response = {
            "status": "success",
            "airport": result["airport"].name,
            "country": result["airport"].country,
            "latitude": result["airport"].latitude,
            "longitude": result["airport"].longitude,
            "days": result["days"],
            "score": result["score"],
            "event": result["event"]
        }

        if result["days"] <= 0:
            try:
                carbon = CarbonFootprint(game.flight_distances_km)
                carbon_data = carbon.calculate()

                if carbon_data:
                    response["carbon_footprint"] = carbon_data

                else:
                    response["carbon_footprint"] = None

            except Exception as error:
                print("Carbon footprint calculation failed:", error)
                response["carbon_footprint"] = None

        return jsonify(response)


if __name__ == "__main__":

    api = GameAPI()
    api.app.run(debug=True)

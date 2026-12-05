
import random

from database import AirportDatabase


class Game:

    def __init__(self):
        self.database = AirportDatabase()
        self.current_airport = None
        self.days = 30
        self.score = 0
        self.game_id = None
        self.continent = None
        self.flight_distances_km = []

    def start_game(self, continent, game_id):
        self.game_id = game_id
        self.continent = continent

        self.current_airport = (
            self.database.get_random_start_airport(continent)
        )

        self.days = 30
        self.score = 0
        self.flight_distances_km = []

        return self.current_airport

    def get_destination_choices(self):

        airports = self.database.get_random_airports()

        short_distance = []
        medium_distance = []
        long_distance = []

        for airport in airports:

            distance = self.current_airport.calculate_distance(airport)

            if 100 <= distance < 1000:
                short_distance.append(airport)

            elif 1000 <= distance < 3000:
                medium_distance.append(airport)

            elif 3000 <= distance <= 6000:
                long_distance.append(airport)

        selected_airports = []

        if self.days >= 3:

            available_categories = []

            if short_distance:
                available_categories.append(short_distance)

            if medium_distance:
                available_categories.append(medium_distance)

            if long_distance:
                available_categories.append(long_distance)

            random.shuffle(available_categories)

            for category in available_categories:

                if len(selected_airports) >= 3:
                    break

                airport = random.choice(category)

                if airport not in selected_airports:
                    selected_airports.append(airport)

        elif self.days == 2:

            random.shuffle(short_distance)
            random.shuffle(medium_distance)

            selected_airports.extend(short_distance[:2])
            selected_airports.extend(medium_distance[:2])

        elif self.days == 1:

            random.shuffle(short_distance)

            selected_airports = short_distance[:3]

        choices = []

        for airport in selected_airports:

            distance = self.current_airport.calculate_distance(airport)

            if distance < 1000:
                flight_days = 1

            elif distance < 3000:
                flight_days = 2

            else:
                flight_days = 3

            choices.append({
                "airport": airport,
                "distance": distance,
                "days": flight_days
            })

        if not choices:
            return None

        choices.sort(key=lambda choice: choice["days"])
        return choices

    def travel(self, destination):

        distance = self.current_airport.calculate_distance(
            destination["airport"]
        )

        self.flight_distances_km.append(distance)

        self.current_airport = destination["airport"]

        self.days -= destination["days"]

        event = None

        if self.days > 0:
            event = self.apply_random_event(destination["days"])

        self.database.save_game(
            self.game_id,
            self.continent,
            self.current_airport,
            self.days,
            self.score
        )

        return {
            "airport": self.current_airport,
            "days": self.days,
            "score": self.score,
            "event": event
        }

    def apply_random_event(self, flight_days):

        event_type = random.choice(["positive", "negative"])

        if event_type == "positive":
            event = self.database.get_random_positive_event()
        else:
            event = self.database.get_random_negative_event()

        if event is None:
            return None

        event_name = event[0]
        effect = float(event[1])

        if flight_days == 1:
            multiplier = 1

        elif flight_days == 2:
            multiplier = 1.2

        else:
            multiplier = 1.3

        score_change = round(effect * multiplier, 2)

        self.score = round(self.score + score_change, 2)

        return {
            "type": event_type,
            "name": event_name,
            "score_change": score_change,
            "total_score": self.score
        }

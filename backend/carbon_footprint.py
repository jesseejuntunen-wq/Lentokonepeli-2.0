class CarbonFootprint:
    def __init__(self, flight_distances_km):
        self.flight_distances_km = flight_distances_km
        self.flight_factor = 0.150
        self.train_factor = 0.035

    def calculate(self):
        total_km = sum(self.flight_distances_km)
        total_flight_co2 = round(total_km * self.flight_factor)

        short_flights = [
            distance for distance in self.flight_distances_km
            if distance < 1000

        ]

        short_flight_km = sum(short_flights)
        train_co2 = round(short_flight_km * self.train_factor)

        potential_savings = round(
            (short_flight_km * self.flight_factor) - train_co2

        )

        if short_flight_km > 0:
            message = "🌱 Small choices. Big impact."
            train_message = (
                "For short distances, taking the train is much better "
                "for the planet than flying. 🌍\n"
                f"On your short journeys, taking the train instead of "
                f"flying could have saved {potential_savings} kg of CO₂."
            )
        else:
            message = "🌱 Small choices. Big impact."
            train_message = (
                "You only took long-haul flights! for short distances, taking the train is much better "
                "for the planet than flying — cutting emissions by up to 75%! 🌍"
            )

        return {
            "total_distance_km": round(total_km),
            "flight_co2_kg": total_flight_co2,
            "short_flight_distance_km": round(short_flight_km),
            "train_co2_kg": train_co2,
            "potential_co2_savings_kg": potential_savings,
            "message": message,
            "train_message": train_message
        }

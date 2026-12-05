
from geopy.distance import geodesic


class Airport:

    def __init__(self, name, country, latitude, longitude):
        self.name = name
        self.country = country
        self.latitude = latitude
        self.longitude = longitude

    def calculate_distance(self, other_airport):

        current_location = (
            self.latitude,
            self.longitude
        )

        destination_location = (
            other_airport.latitude,
            other_airport.longitude
        )

        distance = geodesic(
            current_location,
            destination_location
        ).km

        return round(distance)

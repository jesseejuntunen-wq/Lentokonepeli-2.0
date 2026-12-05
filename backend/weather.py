

import requests


def get_weather(latitude, longitude):
    url = "https://api.open-meteo.com/v1/forecast"

    params = {
        "latitude": latitude,
        "longitude": longitude,
        "current": "temperature_2m,weather_code",
    }

    try:
        response = requests.get(url, params=params, timeout=10)
        response.raise_for_status()

        data = response.json()
        current_weather = data["current"]

        return {
            "temperature": current_weather["temperature_2m"],
            "weather_code": current_weather["weather_code"]
        }

    except (requests.RequestException, KeyError, ValueError):
        return None

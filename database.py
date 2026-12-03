
import os
import mysql.connector

def muodosta_yhteys():
    return mysql.connector.connect(
        use_pure=True,
        host="127.0.0.1",
        port=3306,
        database="flight_game",
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        autocommit=True
    )

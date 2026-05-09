from flask import Blueprint, jsonify
import requests
import os

weather_bp = Blueprint('weather', __name__)

API_KEY = os.getenv('OPENWEATHER_API_KEY')


@weather_bp.route('/<city>')
def get_weather(city):
    url = f'https://api.openweathermap.org/data/2.5/weather?q={city}&appid={API_KEY}&units=metric'
    response = requests.get(url)
    if response.status_code != 200:
        return jsonify({'error': 'City not found'}), 404

    data = response.json()
    return jsonify({
        'temperature': data['main']['temp'],
        'humidity': data['main']['humidity'],
        'weather': data['weather'][0]['description']
    })

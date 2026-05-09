from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from models import db
from routes.auth_routes import auth_bp
from routes.farm_routes import farm_bp
from routes.crop_routes import crop_bp
from routes.weather_routes import weather_bp
from routes.ai_routes import ai_bp
from routes.admin_routes import admin_bp
import os

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL')
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'devkey')

CORS(app)
db.init_app(app)
JWTManager(app)

app.register_blueprint(auth_bp, url_prefix='/auth')
app.register_blueprint(farm_bp, url_prefix='/api/farms')
app.register_blueprint(crop_bp, url_prefix='/api/crops')
app.register_blueprint(weather_bp, url_prefix='/api/weather')
app.register_blueprint(ai_bp, url_prefix='/api/ai')
app.register_blueprint(admin_bp, url_prefix='/api/admin')

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(host='0.0.0.0', port=5000, debug=True)

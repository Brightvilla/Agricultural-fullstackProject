import os
import joblib
from flask import Blueprint, request, jsonify

ai_bp = Blueprint('ai', __name__)

MODEL_PATH = os.path.join(os.path.dirname(__file__), '..', 'ai', 'yield_model.pkl')
model = None


def load_model():
    global model
    if os.path.exists(MODEL_PATH):
        model = joblib.load(MODEL_PATH)


load_model()


@ai_bp.route('/predict', methods=['POST'])
def predict_yield():
    if model is None:
        return jsonify({'error': 'Model not trained yet. Run ai/train_model.py first.'}), 503

    data = request.json
    prediction = model.predict([[data['rainfall'], data['temperature'], data['fertilizer']]])
    return jsonify({'predicted_yield_kg': round(float(prediction[0]), 2)})

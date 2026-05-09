from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
from models import db, User
from auth import hash_password, verify_password, get_user_by_email

auth_bp = Blueprint('auth', __name__)


@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.json
    if get_user_by_email(data['email']):
        return jsonify({'error': 'Email already registered'}), 409

    user = User(
        email=data['email'],
        password=hash_password(data['password']),
        role=data.get('role', 'farmer')
    )
    db.session.add(user)
    db.session.commit()
    return jsonify({'message': 'User created'}), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.json
    user = get_user_by_email(data['email'])
    if not user or not verify_password(data['password'], user.password):
        return jsonify({'error': 'Invalid credentials'}), 401

    token = create_access_token(identity=str(user.id), additional_claims={'role': user.role})
    return jsonify({'access_token': token})

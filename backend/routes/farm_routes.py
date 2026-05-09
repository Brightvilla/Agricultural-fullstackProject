from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Farm

farm_bp = Blueprint('farms', __name__)


@farm_bp.route('/', methods=['GET'])
@jwt_required()
def list_farms():
    farms = Farm.query.filter_by(owner_id=get_jwt_identity()).all()
    return jsonify([{'id': f.id, 'name': f.name, 'location': f.location} for f in farms])


@farm_bp.route('/', methods=['POST'])
@jwt_required()
def create_farm():
    data = request.json
    farm = Farm(name=data['name'], location=data.get('location'), owner_id=get_jwt_identity())
    db.session.add(farm)
    db.session.commit()
    return jsonify({'id': farm.id, 'name': farm.name}), 201


@farm_bp.route('/<int:farm_id>', methods=['DELETE'])
@jwt_required()
def delete_farm(farm_id):
    farm = Farm.query.get_or_404(farm_id)
    db.session.delete(farm)
    db.session.commit()
    return jsonify({'message': 'Deleted'})

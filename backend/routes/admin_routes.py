from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt
from models import db, User

admin_bp = Blueprint('admin', __name__)


def admin_required():
    claims = get_jwt()
    return claims.get('role') == 'admin'


@admin_bp.route('/users', methods=['GET'])
@jwt_required()
def list_users():
    if not admin_required():
        return jsonify({'error': 'Admin only'}), 403
    users = User.query.all()
    return jsonify([{'id': u.id, 'email': u.email, 'role': u.role} for u in users])


@admin_bp.route('/users/<int:user_id>/role', methods=['PATCH'])
@jwt_required()
def update_role(user_id):
    if not admin_required():
        return jsonify({'error': 'Admin only'}), 403
    user = User.query.get_or_404(user_id)
    user.role = request.json['role']
    db.session.commit()
    return jsonify({'id': user.id, 'role': user.role})


@admin_bp.route('/users/<int:user_id>', methods=['DELETE'])
@jwt_required()
def delete_user(user_id):
    if not admin_required():
        return jsonify({'error': 'Admin only'}), 403
    user = User.query.get_or_404(user_id)
    db.session.delete(user)
    db.session.commit()
    return jsonify({'message': 'Deleted'})

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Crop, Yield, Sale, Expense, Farm
from datetime import date, datetime

crop_bp = Blueprint('crops', __name__)


@crop_bp.route('/', methods=['GET'])
@jwt_required()
def list_crops():
    farm_id = request.args.get('farm_id')
    query = Crop.query.filter_by(farm_id=farm_id) if farm_id else Crop.query
    crops = query.all()
    today = date.today()
    result = []
    for c in crops:
        days = (today - c.planted_on).days if c.planted_on and not c.harvested_on else None
        overdue = days is not None and days > 120
        result.append({
            'id': c.id, 'name': c.name, 'status': c.status,
            'planted_on': str(c.planted_on), 'harvested_on': str(c.harvested_on) if c.harvested_on else None,
            'days_growing': days, 'overdue': overdue
        })
    return jsonify(result)


@crop_bp.route('/', methods=['POST'])
@jwt_required()
def create_crop():
    data = request.json
    crop = Crop(
        name=data['name'], farm_id=data['farm_id'],
        planted_on=data.get('planted_on'), status=data.get('status', 'planted')
    )
    db.session.add(crop)
    db.session.commit()
    return jsonify({'id': crop.id, 'name': crop.name}), 201


@crop_bp.route('/<int:crop_id>', methods=['PATCH'])
@jwt_required()
def update_crop(crop_id):
    crop = Crop.query.get_or_404(crop_id)
    data = request.json
    if 'status' in data:
        crop.status = data['status']
    if 'harvested_on' in data:
        crop.harvested_on = data['harvested_on']
    db.session.commit()
    return jsonify({'id': crop.id, 'status': crop.status})


@crop_bp.route('/yields', methods=['POST'])
@jwt_required()
def record_yield():
    data = request.json
    y = Yield(crop_id=data['crop_id'], quantity_kg=data['quantity_kg'])
    db.session.add(y)
    db.session.commit()
    return jsonify({'id': y.id}), 201


@crop_bp.route('/yields/<int:crop_id>', methods=['GET'])
@jwt_required()
def get_yields(crop_id):
    yields = Yield.query.filter_by(crop_id=crop_id).order_by(Yield.recorded_at).all()
    return jsonify([
        {'id': y.id, 'quantity_kg': y.quantity_kg, 'recorded_at': str(y.recorded_at)}
        for y in yields
    ])


@crop_bp.route('/expenses', methods=['POST'])
@jwt_required()
def add_expense():
    data = request.json
    e = Expense(crop_id=data['crop_id'], amount=data['amount'], category=data['category'])
    db.session.add(e)
    db.session.commit()
    return jsonify({'id': e.id}), 201


@crop_bp.route('/sales', methods=['POST'])
@jwt_required()
def add_sale():
    data = request.json
    s = Sale(crop_id=data['crop_id'], revenue=data['revenue'])
    db.session.add(s)
    db.session.commit()
    return jsonify({'id': s.id}), 201


@crop_bp.route('/profit/<int:crop_id>', methods=['GET'])
@jwt_required()
def crop_profit(crop_id):
    sales = Sale.query.filter_by(crop_id=crop_id).all()
    expenses = Expense.query.filter_by(crop_id=crop_id).all()
    total_sales = sum(s.revenue for s in sales)
    total_expenses = sum(e.amount for e in expenses)
    return jsonify({
        'profit': total_sales - total_expenses,
        'sales': total_sales,
        'expenses': total_expenses,
        'expense_breakdown': [{'category': e.category, 'amount': e.amount} for e in expenses]
    })


@crop_bp.route('/analytics', methods=['GET'])
@jwt_required()
def analytics():
    user_id = get_jwt_identity()
    farms = Farm.query.filter_by(owner_id=user_id).all()
    farm_ids = [f.id for f in farms]
    crops = Crop.query.filter(Crop.farm_id.in_(farm_ids)).all()
    crop_ids = [c.id for c in crops]

    yields = Yield.query.filter(Yield.crop_id.in_(crop_ids)).order_by(Yield.recorded_at).all()
    yield_data = {}
    for y in yields:
        month = y.recorded_at.strftime('%b %Y')
        yield_data[month] = yield_data.get(month, 0) + y.quantity_kg

    sales = Sale.query.filter(Sale.crop_id.in_(crop_ids)).all()
    revenue_data = {}
    for c in crops:
        crop_sales = [s.revenue for s in sales if s.crop_id == c.id]
        if crop_sales:
            revenue_data[c.name] = sum(crop_sales)

    return jsonify({
        'yield_trend': [{'month': k, 'yield': v} for k, v in yield_data.items()],
        'revenue_by_crop': [{'crop': k, 'revenue': v} for k, v in revenue_data.items()],
        'total_crops': len(crops),
        'active_crops': sum(1 for c in crops if not c.harvested_on),
        'total_revenue': sum(s.revenue for s in sales)
    })


@crop_bp.route('/notifications', methods=['GET'])
@jwt_required()
def notifications():
    user_id = get_jwt_identity()
    farms = Farm.query.filter_by(owner_id=user_id).all()
    farm_ids = [f.id for f in farms]
    crops = Crop.query.filter(Crop.farm_id.in_(farm_ids), Crop.harvested_on.is_(None)).all()
    today = date.today()
    alerts = []
    for c in crops:
        if c.planted_on:
            days = (today - c.planted_on).days
            if days > 120:
                alerts.append({'crop': c.name, 'message': f'Overdue for harvest ({days} days growing)', 'type': 'warning'})
            elif days > 90:
                alerts.append({'crop': c.name, 'message': f'Approaching harvest time ({days} days growing)', 'type': 'info'})
    return jsonify(alerts)

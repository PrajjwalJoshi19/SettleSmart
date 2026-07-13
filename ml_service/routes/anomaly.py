from flask import Blueprint, request, jsonify
from services.anomaly_detector import check_anomaly

anomaly_bp = Blueprint('anomaly', __name__)

@anomaly_bp.route('/check-anomaly', methods=['POST'])
def detect_anomaly():
    try:
        data = request.get_json()
        if not data:
            return jsonify({'is_anomaly': False, 'reason': 'no_body'}), 200
        result = check_anomaly(
            data.get('group_id', ''),
            data.get('category', 'other'),
            int(data.get('amount_paise', 0)),
            int(data.get('member_count', 2)),
            data.get('historical_expenses', [])
        )
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'is_anomaly': False, 'reason': 'error', 'detail': str(e)}), 200

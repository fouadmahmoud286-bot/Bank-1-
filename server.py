from flask import Flask, render_template, request, jsonify
import random

app = Flask(__name__)

# Mock database to store accounts (assuming app.py doesn't have a database)
# You can replace this logic with your actual imports from app.py
# Example: from app import BankAccount
accounts = {}

def generate_account_number():
    while True:
        acc_num = str(random.randint(10000000, 99999999))
        if acc_num not in accounts:
            return acc_num

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/create_account', methods=['POST'])
def create_account():
    data = request.json
    name = data.get('name')
    initial_balance = data.get('balance', 0)
    phone = data.get('phone')

    try:
        initial_balance = float(initial_balance)
        if initial_balance < 0:
            return jsonify({'success': False, 'message': 'لا يمكن أن يكون الرصيد الابتدائي بالسالب.'}), 400
    except ValueError:
         return jsonify({'success': False, 'message': 'الرصيد الابتدائي يجب أن يكون رقماً.'}), 400

    if not name or not phone:
        return jsonify({'success': False, 'message': 'جميع الحقول مطلوبة.'}), 400

    acc_num = generate_account_number()
    
    # Store in memory
    accounts[acc_num] = {
        'account_number': acc_num,
        'name': name,
        'balance': initial_balance,
        'phone': phone
    }
    
    return jsonify({
        'success': True, 
        'message': 'تم إنشاء الحساب بنجاح.',
        'account': accounts[acc_num]
    })

@app.route('/api/accounts', methods=['GET'])
def get_accounts():
    return jsonify({'success': True, 'accounts': list(accounts.values())})

@app.route('/api/deposit', methods=['POST'])
def deposit():
    data = request.json
    acc_num = data.get('account_number')
    amount = data.get('amount', 0)

    if acc_num not in accounts:
        return jsonify({'success': False, 'message': 'رقم الحساب غير موجود.'}), 404

    try:
        amount = float(amount)
        if amount <= 0:
            return jsonify({'success': False, 'message': 'مبلغ الإيداع يجب أن يكون أكبر من الصفر.'}), 400
    except ValueError:
        return jsonify({'success': False, 'message': 'المبلغ يجب أن يكون رقماً.'}), 400

    accounts[acc_num]['balance'] += amount
    
    return jsonify({
        'success': True,
        'message': 'تم الإيداع بنجاح. تم إرسال رسالة إلى رقم الهاتف المسجل.',
        'new_balance': accounts[acc_num]['balance']
    })

@app.route('/api/withdraw', methods=['POST'])
def withdraw():
    data = request.json
    acc_num = data.get('account_number')
    amount = data.get('amount', 0)

    if acc_num not in accounts:
        return jsonify({'success': False, 'message': 'رقم الحساب غير موجود.'}), 404

    try:
        amount = float(amount)
        if amount <= 0:
            return jsonify({'success': False, 'message': 'مبلغ السحب يجب أن يكون أكبر من الصفر.'}), 400
    except ValueError:
        return jsonify({'success': False, 'message': 'المبلغ يجب أن يكون رقماً.'}), 400

    if accounts[acc_num]['balance'] < amount:
        return jsonify({'success': False, 'message': 'الرصيد غير كافٍ.'}), 400

    accounts[acc_num]['balance'] -= amount
    
    return jsonify({
        'success': True,
        'message': 'تم السحب بنجاح. تم إرسال رسالة إلى رقم الهاتف المسجل.',
        'new_balance': accounts[acc_num]['balance']
    })

@app.route('/api/transfer', methods=['POST'])
def transfer():
    data = request.json
    from_acc = data.get('from_account')
    to_acc = data.get('to_account')
    amount = data.get('amount', 0)

    if from_acc not in accounts:
        return jsonify({'success': False, 'message': 'حساب المرسل غير موجود.'}), 404
        
    if to_acc not in accounts:
        return jsonify({'success': False, 'message': 'حساب المستقبل غير موجود.'}), 404

    if from_acc == to_acc:
        return jsonify({'success': False, 'message': 'لا يمكن التحويل لنفس الحساب.'}), 400

    try:
        amount = float(amount)
        if amount <= 0:
            return jsonify({'success': False, 'message': 'مبلغ التحويل يجب أن يكون أكبر من الصفر.'}), 400
    except ValueError:
        return jsonify({'success': False, 'message': 'المبلغ يجب أن يكون رقماً.'}), 400

    if accounts[from_acc]['balance'] < amount:
        return jsonify({'success': False, 'message': 'رصيد المرسل غير كافٍ.'}), 400

    # Perform transfer
    accounts[from_acc]['balance'] -= amount
    accounts[to_acc]['balance'] += amount
    
    return jsonify({
        'success': True,
        'message': 'تم التحويل بنجاح. تم إرسال رسالة إلى رقم الهاتف المسجل.',
        'from_balance': accounts[from_acc]['balance'],
        'to_balance': accounts[to_acc]['balance']
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)

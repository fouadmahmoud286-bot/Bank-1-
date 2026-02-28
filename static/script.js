// Tab Switching Logic
function switchTab(tabId, element) {
    // Remove active class from all tabs & nav items
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));

    // Show target tab & set active class on nav
    document.getElementById(tabId).classList.add('active');
    element.classList.add('active');

    if (tabId === 'dashboard-tab' || tabId === 'all-accounts-tab') {
        fetchAccounts();
    }
}

// Input Validation Helper (prevent letters & negative signs in num inputs)
function preventInvalidNumChars(e) {
    if (e.key === '-' || e.key === 'e' || e.key === 'E' || isNaN(String.fromCharCode(e.which)) && e.key !== '.') {
        e.preventDefault();
    }
}

// Custom Toast Notification
function showToast(title, message, isSuccess = true) {
    const toast = document.getElementById('toast');
    const toastIcon = document.getElementById('toast-icon');
    const toastTitle = document.getElementById('toast-title');
    const toastMessage = document.getElementById('toast-message');

    toastTitle.textContent = title;
    toastMessage.textContent = message;

    if (isSuccess) {
        toast.className = 'toast show';
        toastIcon.className = 'fas fa-check-circle';
    } else {
        toast.className = 'toast show error';
        toastIcon.className = 'fas fa-exclamation-circle';
    }

    // Auto-hide after 5 seconds
    setTimeout(() => {
        closeToast();
    }, 5000);
}

function closeToast() {
    document.getElementById('toast').classList.remove('show');
}

// API Calls Config
const API_BASE = '/api';

// Handle Create Account
async function handleCreateAccount(e) {
    e.preventDefault();
    const name = document.getElementById('acc-name').value;
    const balance = document.getElementById('acc-balance').value;
    const phone = document.getElementById('acc-phone').value;

    const btn = document.getElementById('btn-create-account');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الإنشاء...';
    btn.disabled = true;

    try {
        const response = await fetch(`${API_BASE}/create_account`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, balance, phone })
        });
        const data = await response.json();

        if (data.success) {
            showToast('نجاح', data.message);
            document.getElementById('create-account-form').reset();
            fetchAccounts();
        } else {
            showToast('خطأ', data.message, false);
        }
    } catch (error) {
        showToast('خطأ', 'فشل في الاتصال بالخادم.', false);
    } finally {
        btn.innerHTML = '<span>إنشاء حساب</span> <i class="fas fa-plus-circle"></i>';
        btn.disabled = false;
    }
}

// Handle Deposit & Withdraw
async function submitDepositWithdraw(action) {
    const account_number = document.getElementById('dw-acc-num').value;
    const amount = document.getElementById('dw-amount').value;

    if (!account_number || !amount) {
        showToast('خطأ', 'يرجى إدخال رقم الحساب والمبلغ.', false);
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/${action}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ account_number, amount })
        });
        const data = await response.json();

        if (data.success) {
            showToast('نجاح العملية', data.message);
            document.getElementById('dw-amount').value = '';
            fetchAccounts(); // Update UI in background
        } else {
            showToast('فشل العملية', data.message, false);
        }
    } catch (error) {
        showToast('خطأ', 'فشل في الاتصال بالخادم.', false);
    }
}

// Handle Transfer
async function handleTransfer(e) {
    e.preventDefault();
    const from_account = document.getElementById('tf-from-acc').value;
    const to_account = document.getElementById('tf-to-acc').value;
    const amount = document.getElementById('tf-amount').value;

    try {
        const response = await fetch(`${API_BASE}/transfer`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ from_account, to_account, amount })
        });
        const data = await response.json();

        if (data.success) {
            showToast('تم التحويل بنجاح', data.message);
            document.getElementById('transfer-form').reset();
            fetchAccounts();
        } else {
            showToast('خطأ', data.message, false);
        }
    } catch (error) {
        showToast('خطأ', 'فشل في الاتصال بالخادم.', false);
    }
}

// Fetch Accounts Data
async function fetchAccounts() {
    try {
        const response = await fetch(`${API_BASE}/accounts`);
        const data = await response.json();

        if (data.success) {
            renderAccounts(data.accounts);
            updateDashboardStats(data.accounts);
        }
    } catch (error) {
        console.error('Error fetching accounts:', error);
    }
}

// Render Accounts dynamically
function renderAccounts(accounts) {
    const allGrid = document.getElementById('all-accounts-grid');
    const recentGrid = document.getElementById('recent-accounts-grid');
    
    if (accounts.length === 0) {
        const emptyHTML = '<div class="empty-state">لا يوجد حسابات حالياً</div>';
        allGrid.innerHTML = emptyHTML;
        recentGrid.innerHTML = emptyHTML;
        return;
    }

    let html = '';
    
    // Sort reverse to show newest first (basic assumption based on list order)
    const reversedAccounts = [...accounts].reverse();

    reversedAccounts.forEach(acc => {
        html += `
            <div class="account-card">
                <div class="acc-header">
                    <span class="acc-name"><i class="fas fa-user-circle"></i> ${acc.name}</span>
                    <span class="acc-num">${acc.account_number}</span>
                </div>
                <div class="acc-body">
                    <span class="acc-balance">${parseFloat(acc.balance).toLocaleString('en-US', { minimumFractionDigits: 2 })} ج.م</span>
                    <span class="acc-phone"><i class="fas fa-phone-alt"></i> ${acc.phone}</span>
                </div>
            </div>
        `;
    });

    allGrid.innerHTML = html;
    
    // Only show top 3 in dashboard recent
    const recentHTML = reversedAccounts.slice(0, 3).map(acc => `
        <div class="account-card">
             <div class="acc-header">
                <span class="acc-name"><i class="fas fa-user-circle"></i> ${acc.name}</span>
                <span class="acc-num">${acc.account_number}</span>
            </div>
            <div class="acc-body">
                <span class="acc-balance">${parseFloat(acc.balance).toLocaleString('en-US', { minimumFractionDigits: 2 })} ج.م</span>
                <span class="acc-phone"><i class="fas fa-phone-alt"></i> ${acc.phone}</span>
            </div>
        </div>
    `).join('');
    
    recentGrid.innerHTML = recentHTML;
}

// Update Dashboard Statistics
function updateDashboardStats(accounts) {
    document.getElementById('total-accounts-count').textContent = accounts.length;
    
    const totalBalance = accounts.reduce((sum, acc) => sum + parseFloat(acc.balance), 0);
    document.getElementById('total-balance-count').innerHTML = `${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })} <span>ج.م</span>`;
}

// Load on start
document.addEventListener('DOMContentLoaded', () => {
    fetchAccounts();
});

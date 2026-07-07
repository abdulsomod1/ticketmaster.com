const state = {
  authMode: 'signup',
  selectedTicket: null,
  paymentMethod: null,
  user: null,
};

const STORAGE_KEYS = {
  url: 'ticketmaster_supabase_url',
  key: 'ticketmaster_supabase_key',
};

const elements = {
  openAuth: document.getElementById('openAuth'),
  openConfig: document.getElementById('openConfig'),
  heroCheckout: document.getElementById('heroCheckout'),
  authModal: document.getElementById('authModal'),
  paymentModal: document.getElementById('paymentModal'),
  configModal: document.getElementById('configModal'),
  signupForm: document.getElementById('signupForm'),
  loginForm: document.getElementById('loginForm'),
  authTitle: document.getElementById('authTitle'),
  authMessage: document.getElementById('authMessage'),
  paymentMethods: document.getElementById('paymentMethods'),
  paymentDetails: document.getElementById('paymentDetails'),
  bankTransferActions: document.getElementById('bankTransferActions'),
  paymentMessage: document.getElementById('paymentMessage'),
  bankTransferConfirm: document.getElementById('bankTransferConfirm'),
  markSentBtn: document.getElementById('markSentBtn'),
  openPayment: document.getElementById('openPayment'),
  checkoutForm: document.getElementById('checkoutForm'),
  buyerName: document.getElementById('buyerName'),
  buyerEmail: document.getElementById('buyerEmail'),
  buyerPhone: document.getElementById('buyerPhone'),
  summaryTicket: document.getElementById('summaryTicket'),
  summaryPrice: document.getElementById('summaryPrice'),
  summaryPayment: document.getElementById('summaryPayment'),
  selectedTicketBox: document.getElementById('selectedTicketBox'),
  supabaseUrl: document.getElementById('supabaseUrl'),
  supabaseKey: document.getElementById('supabaseKey'),
  saveConfigBtn: document.getElementById('saveConfigBtn'),
};

const paymentOptions = [
  { id: 'visa', label: 'Visa', badge: 'Credit card', detail: 'Fast checkout with card verification.' },
  { id: 'mastercard', label: 'Mastercard', badge: 'Credit card', detail: 'Secure card payments with instant confirmation.' },
  { id: 'amex', label: 'American Express', badge: 'Credit card', detail: 'Premium card support for eligible purchases.' },
  { id: 'paypal', label: 'PayPal', badge: 'Digital wallet', detail: 'Pay securely with your PayPal account.' },
  { id: 'applepay', label: 'Apple Pay', badge: 'Digital wallet', detail: 'Quick payment on supported Apple devices.' },
  { id: 'klarna', label: 'Klarna', badge: 'Buy now, pay later', detail: 'Flexible payment options for eligible orders.' },
  { id: 'bank-transfer', label: 'Bank transfer', badge: 'Bank transfer', detail: 'SEPA Instant available for fast settlement.' },
  { id: 'invoice', label: 'Pay by invoice', badge: 'Invoice', detail: 'Available for approved purchases only.' },
];

function showMessage(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle('error', isError);
}

function getSupabaseConfig() {
  return {
    url: localStorage.getItem(STORAGE_KEYS.url) || '',
    key: localStorage.getItem(STORAGE_KEYS.key) || '',
  };
}

function setSupabaseConfig(url, key) {
  localStorage.setItem(STORAGE_KEYS.url, url);
  localStorage.setItem(STORAGE_KEYS.key, key);
}

function openModal(modal) {
  modal.classList.remove('hidden');
}

function closeModal(modal) {
  modal.classList.add('hidden');
}

function closeAllModals() {
  closeModal(elements.authModal);
  closeModal(elements.paymentModal);
  closeModal(elements.configModal);
}

function renderPaymentOptions() {
  elements.paymentMethods.innerHTML = '';

  paymentOptions.forEach((option) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `payment-option${state.paymentMethod === option.id ? ' active' : ''}`;
    button.innerHTML = `
      <div class="payment-option-main">
        <strong>${option.label}</strong>
        <span class="payment-option-badge">${option.badge}</span>
      </div>
      <small>${option.detail}</small>
    `;
    button.addEventListener('click', () => selectPaymentMethod(option.id));
    elements.paymentMethods.appendChild(button);
  });
}

function selectPaymentMethod(methodId) {
  state.paymentMethod = methodId;
  renderPaymentOptions();
  elements.bankTransferActions.classList.add('hidden');
  elements.paymentDetails.classList.add('hidden');
  elements.paymentMessage.textContent = '';

  const selectedOption = paymentOptions.find((p) => p.id === methodId);
  elements.summaryPayment.textContent = selectedOption?.label || 'Not selected';

  if (methodId === 'bank-transfer') {
    elements.paymentDetails.innerHTML = `
      <h4>Bank transfer details</h4>
      <p><strong>Account holder:</strong> MORUFAT OLAIDE MUDASHIR</p>
      <p><strong>IBAN:</strong> MT13CFTE28004000000000006348475</p>
      <p><strong>BIC/SWIFT:</strong> CFTEMTM1XXX</p>
      <p><strong>Bank:</strong> Openpayd Financial Services Malta Ltd</p>
      <p><strong>Address:</strong> Floor 3, 137 Spinola Road, St. Julian's, STJ 3011, Malta</p>
      <p><strong>Important:</strong> Please choose SEPA Instant, use EUR, and add <em>Friends</em> as the reference.</p>
    `;
    elements.paymentDetails.classList.remove('hidden');
    elements.bankTransferActions.classList.remove('hidden');
    showMessage(elements.paymentMessage, 'Please verify the transfer details and confirm you will send it via SEPA Instant.');
  } else {
    elements.paymentDetails.innerHTML = `
      <h4>${selectedOption?.label || 'Payment method'}</h4>
      <p>${selectedOption?.detail || 'This payment method is available for checkout.'}</p>
    `;
    elements.paymentDetails.classList.remove('hidden');
    showMessage(elements.paymentMessage, `${selectedOption?.label || 'This method'} is ready for selection.`, false);
  }
}

function updateSelection(ticket) {
  state.selectedTicket = ticket;
  elements.selectedTicketBox.innerHTML = `
    <strong>${ticket.ticket}</strong><br />
    Zone: ${ticket.zone}<br />
    Row: ${ticket.row}<br />
    Seat: ${ticket.seat}
  `;
  elements.summaryTicket.textContent = ticket.ticket;
  elements.summaryPrice.textContent = `€${ticket.price}`;
}

function setAuthMode(mode) {
  state.authMode = mode;
  document.querySelectorAll('.toggle-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.authMode === mode);
  });
  elements.signupForm.classList.toggle('hidden', mode !== 'signup');
  elements.loginForm.classList.toggle('hidden', mode !== 'login');
  elements.authTitle.textContent = mode === 'signup' ? 'Create account' : 'Sign in';
}

async function signUp(event) {
  event.preventDefault();
  const fullName = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  const password = document.getElementById('signupPassword').value.trim();

  if (!fullName || !email || !password) {
    showMessage(elements.authMessage, 'Please complete all fields.', true);
    return;
  }

  state.user = { fullName, email };
  showMessage(elements.authMessage, 'Account created locally. You can continue to checkout.');
  closeModal(elements.authModal);
}

async function signIn(event) {
  event.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value.trim();

  if (!email || !password) {
    showMessage(elements.authMessage, 'Please enter your email and password.', true);
    return;
  }

  state.user = { fullName: email.split('@')[0], email };
  showMessage(elements.authMessage, 'Welcome back.');
  closeModal(elements.authModal);
}

async function saveOrder(orderData) {
  const { url, key } = getSupabaseConfig();
  if (!url || !key) {
    showMessage(elements.paymentMessage, 'Add your Supabase URL and anon key first.', true);
    return;
  }

  try {
    const response = await fetch(`${url}/rest/v1/orders`, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify(orderData),
    });

    if (!response.ok) {
      throw new Error('Your order could not be saved.');
    }

    showMessage(elements.paymentMessage, 'Order saved to Supabase. Please send your bank transfer and upload the receipt.');
  } catch (error) {
    showMessage(elements.paymentMessage, error.message, true);
  }
}

function handleCheckout(event) {
  event.preventDefault();
  if (!state.selectedTicket) {
    showMessage(elements.paymentMessage, 'Please select a ticket first.', true);
    return;
  }

  if (!elements.buyerName.value.trim() || !elements.buyerEmail.value.trim()) {
    showMessage(elements.paymentMessage, 'Please complete your name and email.', true);
    return;
  }

  if (!state.paymentMethod) {
    openModal(elements.paymentModal);
    showMessage(elements.paymentMessage, 'Select a payment method to continue.');
    return;
  }

  if (state.paymentMethod === 'bank-transfer') {
    openModal(elements.paymentModal);
    showMessage(elements.paymentMessage, 'Choose the bank transfer option and confirm when you are ready to send.');
  } else {
    showMessage(elements.paymentMessage, 'That payment option is currently unavailable. Please choose bank transfer.', true);
    openModal(elements.paymentModal);
  }
}

function handleMarkSent() {
  if (!elements.bankTransferConfirm.checked) {
    showMessage(elements.paymentMessage, 'Please confirm that you will send via SEPA Instant.', true);
    return;
  }

  const orderData = {
    buyer_name: elements.buyerName.value.trim(),
    buyer_email: elements.buyerEmail.value.trim(),
    buyer_phone: elements.buyerPhone.value.trim(),
    ticket_name: state.selectedTicket.ticket,
    ticket_price: state.selectedTicket.price,
    payment_method: 'Bank transfer',
    bank_transfer_confirmed: true,
    created_at: new Date().toISOString(),
  };

  saveOrder(orderData);
}

function initEvents() {
  document.querySelectorAll('.select-ticket').forEach((button) => {
    button.addEventListener('click', () => {
      const ticketCard = button.closest('.event-card');
      updateSelection({
        ticket: ticketCard.dataset.ticket,
        price: ticketCard.dataset.price,
        zone: ticketCard.dataset.zone,
        row: ticketCard.dataset.row,
        seat: ticketCard.dataset.seat,
      });
    });
  });

  if (elements.openAuth) {
    elements.openAuth.addEventListener('click', () => openModal(elements.authModal));
  }

  if (elements.openConfig) {
    elements.openConfig.addEventListener('click', () => openModal(elements.configModal));
  }

  if (elements.heroCheckout) {
    elements.heroCheckout.addEventListener('click', () => {
      document.getElementById('checkout').scrollIntoView({ behavior: 'smooth' });
    });
  }

  if (elements.openPayment) {
    elements.openPayment.addEventListener('click', () => {
      renderPaymentOptions();
      openModal(elements.paymentModal);
    });
  }

  if (elements.checkoutForm) {
    elements.checkoutForm.addEventListener('submit', handleCheckout);
  }

  if (elements.signupForm) {
    elements.signupForm.addEventListener('submit', signUp);
  }

  if (elements.loginForm) {
    elements.loginForm.addEventListener('submit', signIn);
  }

  if (elements.markSentBtn) {
    elements.markSentBtn.addEventListener('click', handleMarkSent);
  }

  if (elements.saveConfigBtn) {
    elements.saveConfigBtn.addEventListener('click', () => {
      const url = elements.supabaseUrl.value.trim();
      const key = elements.supabaseKey.value.trim();
      if (!url || !key) {
        showMessage(elements.paymentMessage, 'Enter your Supabase URL and anon key.', true);
        return;
      }
      setSupabaseConfig(url, key);
      showMessage(elements.paymentMessage, 'Supabase settings saved.');
      closeModal(elements.configModal);
    });
  }

  document.querySelectorAll('.toggle-btn').forEach((button) => {
    button.addEventListener('click', () => setAuthMode(button.dataset.authMode));
  });

  document.querySelectorAll('[data-close-modal]').forEach((button) => {
    button.addEventListener('click', () => closeModal(document.getElementById(button.dataset.closeModal)));
  });

  if (elements.authModal) {
    elements.authModal.addEventListener('click', (event) => {
      if (event.target === elements.authModal) closeModal(elements.authModal);
    });
  }

  if (elements.paymentModal) {
    elements.paymentModal.addEventListener('click', (event) => {
      if (event.target === elements.paymentModal) closeModal(elements.paymentModal);
    });
  }

  if (elements.configModal) {
    elements.configModal.addEventListener('click', (event) => {
      if (event.target === elements.configModal) closeModal(elements.configModal);
    });
  }

  if (elements.supabaseUrl && elements.supabaseKey) {
    const config = getSupabaseConfig();
    elements.supabaseUrl.value = config.url;
    elements.supabaseKey.value = config.key;
  }

  renderPaymentOptions();
  setAuthMode('signup');
}

initEvents();

(function(){
  function readCart() {
    var uid = (auth && auth.currentUser) ? auth.currentUser.uid : 'guest';
    var raw = localStorage.getItem('cart_' + uid);
    try { return raw ? JSON.parse(raw) : { items: {}, total: 0 }; } catch(e){ return { items: {}, total: 0 }; }
  }

  function renderSummary(cart) {
    var container = document.getElementById('order-summary');
    var totalEl = document.getElementById('order-total');
    var ids = Object.keys(cart.items);
    if (ids.length === 0) {
      container.innerHTML = '<div>Your cart is empty.</div>';
      totalEl.textContent = '₹ 0.00';
      return;
    }
    var html = ids.map(function(id){ var it = cart.items[id]; return '<div style="display:flex;justify-content:space-between;padding:.5rem 0;border-bottom:1px dashed #eee"><span>'+it.name+' × '+it.qty+'</span><span>₹ '+(it.price*it.qty).toFixed(2)+'</span></div>'; }).join('');
    container.innerHTML = html;
    totalEl.textContent = '₹ ' + (cart.total.toFixed ? cart.total.toFixed(2) : cart.total);
  }

  function collectAddress(){
    return {
      name: document.getElementById('addr-name').value.trim(),
      line1: document.getElementById('addr-line1').value.trim(),
      line2: document.getElementById('addr-line2').value.trim(),
      city: document.getElementById('addr-city').value.trim(),
      state: document.getElementById('addr-state').value.trim(),
      pincode: document.getElementById('addr-pincode').value.trim(),
      phone: document.getElementById('addr-phone').value.trim()
    };
  }

  function validateAddress(addr){ return addr.name && addr.line1 && addr.city && addr.state && addr.pincode && addr.phone; }

  function createOrder(cart, addr){
    var createOrderFn = functions.httpsCallable('createRazorpayOrder');
    return createOrderFn({ amount: Math.round(cart.total * 100), currency: 'INR', items: cart.items, address: addr }).then(function(res){ return res.data; });
  }

  function placeOrderToFirestore(payload){
    return db.collection('orders').doc(payload.orderId).set(payload, { merge: true });
  }

  function startRazorpayPayment(orderData, addr, cart){
    var user = auth.currentUser;
    var options = {
      key: orderData.key,
      amount: orderData.amount,
      currency: 'INR',
      name: 'Dhaba',
      description: 'Food Order',
      order_id: orderData.razorpayOrderId,
      prefill: {
        name: user ? (user.displayName || addr.name) : addr.name,
        email: user ? user.email : '',
        contact: addr.phone
      },
      notes: { address: addr.line1 + ', ' + addr.city },
      theme: { color: '#f54748' },
      handler: function (response) {
        var verifyFn = functions.httpsCallable('verifyRazorpaySignature');
        verifyFn({
          orderId: orderData.razorpayOrderId,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpayOrderId: response.razorpay_order_id,
          razorpaySignature: response.razorpay_signature
        }).then(function (verifyRes) {
          if (verifyRes.data && verifyRes.data.success) {
            var payload = {
              orderId: orderData.razorpayOrderId,
              uid: user ? user.uid : null,
              items: cart.items,
              total: cart.total,
              status: 'paid',
              address: addr,
              createdAt: firebase.firestore.FieldValue.serverTimestamp()
            };
            return placeOrderToFirestore(payload).then(function(){
              // track in RTDB
              if (user) rtdb.ref('orders/'+orderData.razorpayOrderId).set({ status: 'paid', stage: 'preparing', ts: Date.now() });
              localStorage.removeItem('cart_' + (user ? user.uid : 'guest'));
              window.location.href = 'profile.html?order=' + orderData.razorpayOrderId;
            });
          } else {
            alert('Payment verification failed');
          }
        }).catch(function(err){ alert(err.message); });
      }
    };
    var rzp = new Razorpay(options);
    rzp.open();
  }

  document.addEventListener('DOMContentLoaded', function(){
    if (!auth.currentUser) {
      auth.onAuthStateChanged(function(){ renderSummary(readCart()); });
    }
    renderSummary(readCart());
    var payBtn = document.getElementById('pay-btn');
    payBtn.addEventListener('click', function(){
      var cart = readCart();
      if (!auth.currentUser) { return alert('Please login to continue'); }
      if (!cart || !cart.total) { return alert('Your cart is empty'); }
      var addr = collectAddress();
      if (!validateAddress(addr)) { return alert('Please fill all required address fields'); }
      createOrder(cart, addr).then(function(orderData){ startRazorpayPayment(orderData, addr, cart); }).catch(function(err){ alert(err.message); });
    });
  });
})();



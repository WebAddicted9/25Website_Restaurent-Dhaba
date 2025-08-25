(function () {
  var cartBtn = document.getElementById('cart-btn');
  var cartModal = document.getElementById('cart-modal');
  var cartBackdrop = document.getElementById('cart-backdrop');
  var cartClose = document.getElementById('cart-close');
  var cartContent = document.getElementById('cart-modal-content');
  var cartCount = document.getElementById('cart-count');
  var cartTotalEl = document.getElementById('cart-total');

  function getCartKey() {
    var uid = (auth && auth.currentUser) ? auth.currentUser.uid : 'guest';
    return 'cart_' + uid;
  }

  function readCart() {
    try {
      var raw = localStorage.getItem(getCartKey());
      return raw ? JSON.parse(raw) : { items: {}, total: 0 };
    } catch (e) { return { items: {}, total: 0 }; }
  }

  function writeCart(cart) {
    localStorage.setItem(getCartKey(), JSON.stringify(cart));
    updateCartCount(cart);
    updateCartTotal(cart);
    renderCartDrawer(cart);
    syncCartToFirestore(cart);
  }

  function calcTotal(cart) {
    var total = 0;
    Object.keys(cart.items).forEach(function (id) {
      var item = cart.items[id];
      total += (item.price || 0) * (item.qty || 0);
    });
    cart.total = Math.round(total * 100) / 100;
  }

  function addToCart(item) {
    var cart = readCart();
    var existing = cart.items[item.id];
    if (existing) {
      existing.qty += 1;
    } else {
      cart.items[item.id] = {
        id: item.id,
        name: item.name,
        price: Number(item.price) || 0,
        image: item.image || '',
        qty: 1
      };
    }
    calcTotal(cart);
    writeCart(cart);
  }

  function setQty(itemId, qty) {
    var cart = readCart();
    if (cart.items[itemId]) {
      cart.items[itemId].qty = Math.max(0, qty);
      if (cart.items[itemId].qty === 0) delete cart.items[itemId];
      calcTotal(cart);
      writeCart(cart);
    }
  }

  function removeItem(itemId) {
    var cart = readCart();
    delete cart.items[itemId];
    calcTotal(cart);
    writeCart(cart);
  }

  function updateCartCount(cart) {
    if (!cartCount) return;
    var count = Object.values(cart.items).reduce(function (acc, it) { return acc + it.qty; }, 0);
    cartCount.textContent = String(count);
  }

  function updateCartTotal(cart) {
    if (cartTotalEl) cartTotalEl.textContent = String(cart.total.toFixed ? cart.total.toFixed(2) : cart.total);
  }

  function renderCartDrawer(cart) {
    if (!cartContent) return;
    var ids = Object.keys(cart.items);
    if (ids.length === 0) {
      cartContent.innerHTML = '<div style="padding:1rem">Your cart is empty.</div>';
      return;
    }
    var html = ids.map(function (id) {
      var it = cart.items[id];
      return (
        '<div style="display:flex;gap:12px;padding:12px;border-bottom:1px solid #eee;align-items:center">' +
        (it.image ? '<img src="' + it.image + '" alt="' + (it.name || '') + '" style="width:64px;height:64px;object-fit:cover;border-radius:8px" />' : '') +
        '<div style="flex:1">' +
        '  <div style="font-weight:600">' + it.name + '</div>' +
        '  <div style="color:#555">₹ ' + Number(it.price).toFixed(2) + '</div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:8px">' +
        '  <button class="qty-btn" data-action="dec" data-id="' + it.id + '">-</button>' +
        '  <span>' + it.qty + '</span>' +
        '  <button class="qty-btn" data-action="inc" data-id="' + it.id + '">+</button>' +
        '  <button class="qty-btn" data-action="rm" data-id="' + it.id + '">×</button>' +
        '</div>' +
        '</div>'
      );
    }).join('');
    cartContent.innerHTML = html;
  }

  function openCart() { if (cartModal) cartModal.classList.remove('hidden'); }
  function closeCart() { if (cartModal) cartModal.classList.add('hidden'); }

  function syncCartToFirestore(cart) {
    if (!auth || !auth.currentUser) return;
    var ref = db.collection('carts').doc(auth.currentUser.uid);
    ref.set({ items: cart.items, total: cart.total, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true }).catch(function () {});
  }

  function mergeCartFromFirestore() {
    if (!auth || !auth.currentUser) return Promise.resolve();
    var ref = db.collection('carts').doc(auth.currentUser.uid);
    return ref.get().then(function (doc) {
      var local = readCart();
      if (doc.exists) {
        var remote = doc.data() || { items: {} };
        Object.keys(remote.items || {}).forEach(function (id) {
          var r = remote.items[id];
          if (!local.items[id]) local.items[id] = r; else local.items[id].qty = Math.max(local.items[id].qty, r.qty || 0);
        });
        calcTotal(local);
        writeCart(local);
      } else {
        syncCartToFirestore(local);
      }
    });
  }

  if (cartBtn) cartBtn.addEventListener('click', openCart);
  if (cartBackdrop) cartBackdrop.addEventListener('click', closeCart);
  if (cartClose) cartClose.addEventListener('click', closeCart);
  if (cartContent) cartContent.addEventListener('click', function (e) {
    var target = e.target;
    if (!(target && target.classList && target.classList.contains('qty-btn'))) return;
    var id = target.getAttribute('data-id');
    var action = target.getAttribute('data-action');
    var cart = readCart();
    var currQty = (cart.items[id] && cart.items[id].qty) || 0;
    if (action === 'inc') setQty(id, currQty + 1);
    if (action === 'dec') setQty(id, currQty - 1);
    if (action === 'rm') removeItem(id);
  });

  // Expose for usage
  window.Cart = {
    add: addToCart,
    read: readCart,
    setQty: setQty,
    remove: removeItem,
    render: function () { renderCartDrawer(readCart()); },
    clear: function () { writeCart({ items: {}, total: 0 }); }
  };

  // Init
  updateCartCount(readCart());
  updateCartTotal(readCart());
  renderCartDrawer(readCart());

  if (auth) {
    auth.onAuthStateChanged(function () { mergeCartFromFirestore(); });
  }
})();



(function(){
  var userInfo = document.getElementById('user-info');
  var ordersEl = document.getElementById('orders');
  var liveEl = document.getElementById('live-tracking');

  function requireLogin(user){ if (!user){ window.location.href = 'index.html'; return false;} return true; }

  function renderUser(user){
    userInfo.textContent = user.displayName ? (user.displayName + ' (' + user.email + ')') : user.email;
  }

  function renderOrders(snapshot){
    var html = '';
    snapshot.forEach(function(doc){ var o = doc.data();
      html += '<div style="padding:.75rem 0;border-bottom:1px dashed #eee"><div><strong>#'+doc.id+'</strong> - ₹ '+Number(o.total||0).toFixed(2)+' - '+(o.status||'pending')+'</div></div>';
    });
    ordersEl.innerHTML = html || '<div>No orders yet</div>';
  }

  function maybeTrackLiveFromQuery(){
    var params = new URLSearchParams(window.location.search);
    var order = params.get('order');
    if (!order) return;
    var ref = rtdb.ref('orders/' + order);
    ref.on('value', function(snap){
      var val = snap.val();
      if (!val) { liveEl.textContent = 'No live status'; return; }
      liveEl.textContent = 'Order '+order+': '+(val.stage || val.status || 'preparing');
    });
  }

  auth.onAuthStateChanged(function(user){
    if (!requireLogin(user)) return;
    renderUser(user);
    db.collection('orders').where('uid', '==', user.uid).orderBy('createdAt','desc').onSnapshot(renderOrders);
    maybeTrackLiveFromQuery();
  });
})();



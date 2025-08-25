(function(){
  var listEl = document.getElementById('menu-list');
  var form = document.getElementById('menu-form');

  function requireAdmin(user){
    if (!user) { window.location.href = 'index.html'; return Promise.reject('not-auth'); }
    return db.collection('users').doc(user.uid).get().then(function(doc){
      if (!doc.exists || doc.data().role !== 'admin') { window.location.href = 'index.html'; return Promise.reject('not-admin'); }
      return user;
    });
  }

  function renderList(snapshot){
    var html = '';
    snapshot.forEach(function(doc){
      var it = doc.data();
      html += '<div style="display:grid;grid-template-columns:64px 1fr auto;gap:12px;align-items:center;border-bottom:1px solid #eee;padding:8px 0">' +
        (it.image ? '<img src="'+it.image+'" alt="'+(it.name||'')+'" style="width:64px;height:64px;object-fit:cover;border-radius:8px" />' : '<div style="width:64px;height:64px;background:#eee;border-radius:8px"></div>') +
        '<div><div style="font-weight:600">'+(it.name||'')+'</div><div>₹ '+Number(it.price||0).toFixed(2)+'</div></div>' +
        '<div style="display:flex;gap:8px"><button class="btn" data-action="edit" data-id="'+doc.id+'">Edit</button><button class="btn" data-action="delete" data-id="'+doc.id+'">Delete</button></div>' +
        '</div>';
    });
    listEl.innerHTML = html || '<div>No items yet</div>';
  }

  function uploadImage(file){
    if (!file) return Promise.resolve(null);
    var ref = storage.ref('menu-images/' + Date.now() + '_' + file.name);
    return ref.put(file).then(function(){ return ref.getDownloadURL(); });
  }

  function resetForm(){ form.reset(); form.setAttribute('data-editing', ''); }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    var name = document.getElementById('m-name').value.trim();
    var price = Number(document.getElementById('m-price').value);
    var category = document.getElementById('m-category').value.trim();
    var imageFile = document.getElementById('m-image').files[0];
    var editingId = form.getAttribute('data-editing');

    uploadImage(imageFile).then(function(url){
      var data = { name: name, price: price, category: category };
      if (url) data.image = url;
      if (editingId) {
        return db.collection('menuItems').doc(editingId).set(data, { merge: true });
      } else {
        return db.collection('menuItems').add(data);
      }
    }).then(function(){ resetForm(); }).catch(function(err){ alert(err.message); });
  });

  listEl.addEventListener('click', function(e){
    var btn = e.target.closest('button'); if (!btn) return;
    var id = btn.getAttribute('data-id');
    var action = btn.getAttribute('data-action');
    if (action === 'delete') {
      db.collection('menuItems').doc(id).delete().catch(function(err){ alert(err.message); });
    }
    if (action === 'edit') {
      db.collection('menuItems').doc(id).get().then(function(doc){ var it = doc.data();
        document.getElementById('m-name').value = it.name || '';
        document.getElementById('m-price').value = it.price || '';
        document.getElementById('m-category').value = it.category || '';
        form.setAttribute('data-editing', id);
      });
    }
  });

  auth.onAuthStateChanged(function(user){
    requireAdmin(user).then(function(){
      db.collection('menuItems').orderBy('name').onSnapshot(renderList);
    }).catch(function(){});
  });
})();



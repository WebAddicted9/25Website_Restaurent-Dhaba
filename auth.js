(function () {
  var loginBtn = document.getElementById("login-btn");
  var loginBtnText = document.getElementById("login-btn-text");
  var authModal = document.getElementById("auth-modal");
  var navLinks = document.getElementById("nav-links");

  function ensureAdminLink() {
    var existing = document.getElementById("admin-link");
    if (existing) return existing;
    var li = document.createElement("li");
    var a = document.createElement("a");
    a.id = "admin-link";
    a.href = "admin.html";
    a.textContent = "ADMIN";
    a.style.display = "none";
    li.appendChild(a);
    navLinks.insertBefore(li, navLinks.firstChild);
    return a;
  }

  function renderModal() {
    if (!authModal) return;
    authModal.innerHTML = '' +
      '<div class="modal-backdrop" id="auth-backdrop"></div>' +
      '<div class="auth-card">' +
      '  <div class="auth-tabs">' +
      '    <button class="auth-tab active" data-tab="login">Login</button>' +
      '    <button class="auth-tab" data-tab="signup">Sign up</button>' +
      '    <button class="auth-close" id="auth-close" aria-label="Close">×</button>' +
      '  </div>' +
      '  <div class="auth-body">' +
      '    <form id="login-form" class="auth-form">' +
      '      <label>Email</label><input type="email" id="login-email" required />' +
      '      <label>Password</label><input type="password" id="login-password" required />' +
      '      <button type="submit" class="btn" style="width:100%">Login</button>' +
      '    </form>' +
      '    <form id="signup-form" class="auth-form hidden">' +
      '      <label>Name</label><input type="text" id="signup-name" required />' +
      '      <label>Email</label><input type="email" id="signup-email" required />' +
      '      <label>Password</label><input type="password" id="signup-password" minlength="6" required />' +
      '      <button type="submit" class="btn" style="width:100%">Create account</button>' +
      '    </form>' +
      '  </div>' +
      '</div>';

    // Wire up tabs and close
    var tabs = authModal.querySelectorAll('.auth-tab');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.classList.remove('active'); });
        tab.classList.add('active');
        var showLogin = tab.getAttribute('data-tab') === 'login';
        authModal.querySelector('#login-form').classList.toggle('hidden', !showLogin);
        authModal.querySelector('#signup-form').classList.toggle('hidden', showLogin);
      });
    });
    var closeBtn = document.getElementById('auth-close');
    var backdrop = document.getElementById('auth-backdrop');
    function closeModal() { authModal.classList.add('hidden'); }
    closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', closeModal);

    // Form handlers
    var loginForm = document.getElementById('login-form');
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = document.getElementById('login-email').value.trim();
      var password = document.getElementById('login-password').value;
      auth.signInWithEmailAndPassword(email, password)
        .then(function () { closeModal(); })
        .catch(function (err) { alert(err.message); });
    });

    var signupForm = document.getElementById('signup-form');
    signupForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var displayName = document.getElementById('signup-name').value.trim();
      var email = document.getElementById('signup-email').value.trim();
      var password = document.getElementById('signup-password').value;
      auth.createUserWithEmailAndPassword(email, password)
        .then(function (cred) {
          return cred.user.updateProfile({ displayName: displayName }).then(function () { return cred; });
        })
        .then(function (cred) {
          return db.collection('users').doc(cred.user.uid).set({
            uid: cred.user.uid,
            email: cred.user.email,
            name: cred.user.displayName || displayName,
            role: 'customer',
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
          }, { merge: true });
        })
        .then(function () { closeModal(); })
        .catch(function (err) { alert(err.message); });
    });
  }

  function openAuthModal() {
    if (!authModal) return;
    if (!authModal.innerHTML) renderModal();
    authModal.classList.remove('hidden');
  }

  function updateUIForUser(user) {
    var adminLink = ensureAdminLink();
    if (user) {
      // Fetch role
      db.collection('users').doc(user.uid).get().then(function (doc) {
        var role = (doc.exists && doc.data().role) ? doc.data().role : 'customer';
        window.currentUserRole = role;
        adminLink.style.display = role === 'admin' ? 'block' : 'none';
      }).catch(function () { adminLink.style.display = 'none'; });
      loginBtnText.textContent = 'Logout';
      loginBtn.onclick = function () { auth.signOut(); };
    } else {
      window.currentUserRole = undefined;
      adminLink.style.display = 'none';
      loginBtnText.textContent = 'Login';
      loginBtn.onclick = function () { openAuthModal(); };
    }
  }

  if (loginBtn) {
    loginBtn.addEventListener('click', function () { openAuthModal(); });
  }

  auth.onAuthStateChanged(function (user) { updateUIForUser(user); });
})();



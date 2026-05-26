document.addEventListener("DOMContentLoaded", function () {
  auth.onAuthStateChanged(function (user) {
    if (!user) { window.location.href = "login.html"; return; }

    loadStartups(user);

    var form = document.getElementById("startupForm");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        submitStartup(user);
      });
    }
  });
});

function submitStartup(user) {
  var idea  = document.getElementById("startupIdea").value.trim();
  var brief = document.getElementById("startupBrief").value.trim();
  if (!idea) { showToast("Please enter a startup name or idea.", "error"); return; }

  var btn = document.getElementById("submitBtn");
  btn.disabled = true;
  btn.textContent = "Submitting...";

  db.collection("startups").add({
    idea:        idea,
    brief:       brief,
    submittedBy: user.email,
    uid:         user.uid,
    createdAt:   firebase.firestore.FieldValue.serverTimestamp(),
    members: [{
      uid:   user.uid,
      email: user.email,
      name:  user.displayName || user.email.split("@")[0]
    }]
  })
  .then(function () {
    showToast("Startup idea submitted!", "success");
    document.getElementById("startupForm").reset();
    btn.disabled = false;
    btn.textContent = "Submit Idea";
  })
  .catch(function (err) {
    showToast("Failed: " + err.message, "error");
    btn.disabled = false;
    btn.textContent = "Submit Idea";
  });
}

function loadStartups(user) {
  var container = document.getElementById("startupsContainer");
  var countEl   = document.getElementById("startupCount");
  if (!container) return;

  // Real-time listener — updates live when anyone joins or submits
  db.collection("startups")
    .orderBy("createdAt", "desc")
    .onSnapshot(function (snapshot) {

      if (countEl) {
        countEl.textContent = snapshot.size + (snapshot.size === 1 ? " Idea" : " Ideas");
      }

      if (snapshot.empty) {
        container.innerHTML = '<p class="empty-state">No startup ideas yet — be the first to submit one!</p>';
        return;
      }

      var html = "";
      snapshot.forEach(function (doc) {
        html += buildCard(doc, user);
      });
      container.innerHTML = html;

    }, function () {
      container.innerHTML = '<p class="empty-state">Could not load startups. Please refresh.</p>';
    });
}

function buildCard(doc, user) {
  var s       = doc.data();
  var id      = doc.id;
  var members = s.members || [];
  var isFounder = s.uid === user.uid;
  var isMember  = members.some(function (m) { return m.uid === user.uid; });

  // Action badge / button
  var action = "";
  if (isFounder) {
    action = '<span class="founder-badge">&#9733; Founder</span>';
  } else if (isMember) {
    action = '<span class="joined-badge">&#10003; Joined</span>';
  } else {
    action = '<button class="btn btn-outline btn-sm"'
           + ' onclick="joinStartup(\'' + id + '\', this)">Join Startup</button>';
  }

  // Members list
  var membersHtml = "";
  if (members.length > 0) {
    var items = members.map(function (m) {
      var letter = m.email ? m.email[0].toUpperCase() : "?";
      return '<div class="member-item">'
        + '<div class="member-avatar">' + letter + '</div>'
        + '<span class="member-email">' + esc(m.email) + '</span>'
        + '</div>';
    }).join("");

    membersHtml = '<div class="startup-members">'
      + '<div class="members-label">Team Members (' + members.length + ')</div>'
      + '<div class="member-list">' + items + '</div>'
      + '</div>';
  }

  return '<div class="startup-idea-card">'
    + '<div class="startup-card-header">'
    +   '<span class="startup-badge-pill">STARTUP</span>'
    +   action
    + '</div>'
    + '<h3 class="startup-idea-name">' + esc(s.idea) + '</h3>'
    + (s.brief ? '<p class="startup-brief">' + esc(s.brief) + '</p>' : '')
    + '<div class="startup-meta">By <span class="startup-creator">' + esc(s.submittedBy || "Anonymous") + '</span></div>'
    + membersHtml
    + '</div>';
}

function joinStartup(docId, btn) {
  var user = auth.currentUser;
  if (!user) { showToast("Please log in first.", "error"); return; }

  btn.disabled = true;
  btn.textContent = "Joining...";

  db.collection("startups").doc(docId).update({
    members: firebase.firestore.FieldValue.arrayUnion({
      uid:   user.uid,
      email: user.email,
      name:  user.displayName || user.email.split("@")[0]
    })
  })
  .then(function () {
    showToast("You joined the startup!", "success");
    // onSnapshot listener re-renders the card automatically
  })
  .catch(function (err) {
    showToast("Could not join: " + err.message, "error");
    btn.disabled = false;
    btn.textContent = "Join Startup";
  });
}

function esc(str) {
  if (!str) return "";
  var d = document.createElement("div");
  d.textContent = str;
  return d.innerHTML;
}

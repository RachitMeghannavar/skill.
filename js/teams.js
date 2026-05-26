function getInitials(name) {
  if (!name) return "?";
  var parts = name.trim().split(" ");
  return parts.length >= 2
    ? (parts[0][0] + parts[1][0]).toUpperCase()
    : parts[0][0].toUpperCase();
}

function buildSkillChips(skillsStr) {
  if (!skillsStr) return "";
  return skillsStr.split(",")
    .map(function (s) { return s.trim(); })
    .filter(Boolean)
    .map(function (s) { return '<span class="skill-chip">' + s + '</span>'; })
    .join("");
}

function renderProfiles() {
  var grid = document.getElementById("profilesGrid");
  if (!grid) return;
  grid.innerHTML = "<p style='color:var(--text-muted)'>Loading profiles...</p>";

  db.collection("users").get()
    .then(function (snapshot) {
      if (snapshot.empty) {
        grid.innerHTML = "<p style='color:var(--text-muted)'>No profiles yet. Be the first!</p>";
        return;
      }
      var html = "";
      snapshot.forEach(function (doc) {
        var p = doc.data();
        html += '<div class="teammate-card">'
          + '<div class="teammate-avatar">' + getInitials(p.fullName) + '</div>'
          + '<div class="teammate-name">' + (p.fullName || "Unknown") + '</div>'
          + '<div class="teammate-college">' + (p.college || "") + '</div>'
          + '<div class="skill-chips">' + buildSkillChips(p.skills) + '</div>'
          + '</div>';
      });
      grid.innerHTML = html;
    })
    .catch(function () {
      grid.innerHTML = "<p style='color:var(--text-muted)'>Could not load profiles.</p>";
    });
}

function createTeam(event) {
  event.preventDefault();
  var teamName   = document.getElementById("teamName").value.trim();
  var teamDesc   = document.getElementById("teamDesc").value.trim();
  var teamSkills = document.getElementById("teamSkills").value.trim();

  if (!teamName) { showToast("Please enter a team name.", "error"); return; }

  var user = auth.currentUser;
  db.collection("teams").add({
    name:       teamName,
    desc:       teamDesc,
    skills:     teamSkills,
    creator:    user ? user.email : "anonymous",
    uid:        user ? user.uid : null,
    createdAt:  firebase.firestore.FieldValue.serverTimestamp()
  })
  .then(function () {
    showToast('Team "' + teamName + '" created!', "success");
    document.getElementById("createTeamForm").reset();
  })
  .catch(function (err) {
    showToast("Failed to create team: " + err.message, "error");
  });
}

document.addEventListener("DOMContentLoaded", function () {
  auth.onAuthStateChanged(function (user) {
    if (!user) { window.location.href = "login.html"; return; }
    renderProfiles();
  });
  var form = document.getElementById("createTeamForm");
  if (form) form.addEventListener("submit", createTeam);
});

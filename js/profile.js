function saveProfile() {
  var user = auth.currentUser;
  if (!user) { showToast("Not logged in.", "error"); return; }

  var profile = {
    fullName:   document.getElementById("fullName").value.trim(),
    college:    document.getElementById("college").value.trim(),
    background: document.getElementById("background").value.trim(),
    awards:     document.getElementById("awards").value.trim(),
    skills:     document.getElementById("skills").value.trim(),
    email:      document.getElementById("profileEmail").value.trim() || user.email || "",
    updatedAt:  firebase.firestore.FieldValue.serverTimestamp()
  };

  // Photo stays in localStorage (avoids Firestore 1MB doc limit)
  var previewImg = document.getElementById("photoPreviewImg");
  if (previewImg && previewImg.src && previewImg.src.startsWith("data:")) {
    localStorage.setItem("profilePhoto_" + user.uid, previewImg.src);
  }

  db.collection("users").doc(user.uid).set(profile, { merge: true })
    .then(function () {
      showToast("Profile saved!", "success");
    })
    .catch(function (err) {
      showToast("Save failed: " + err.message, "error");
    });
}

function loadProfile() {
  var user = auth.currentUser;
  if (!user) return;

  db.collection("users").doc(user.uid).get()
    .then(function (doc) {
      var profile = doc.exists ? doc.data() : {};

      var fields = {
        fullName:   "fullName",
        college:    "college",
        background: "background",
        awards:     "awards",
        skills:     "skills",
        email:      "profileEmail"
      };
      for (var key in fields) {
        var el = document.getElementById(fields[key]);
        if (el && profile[key]) el.value = profile[key];
      }

      // Pre-fill email if empty
      var emailEl = document.getElementById("profileEmail");
      if (emailEl && !emailEl.value) emailEl.value = user.email;

      // Restore photo from localStorage
      var photo = localStorage.getItem("profilePhoto_" + user.uid);
      if (photo) {
        var img = document.getElementById("photoPreviewImg");
        if (img) { img.src = photo; img.style.display = "block"; }
        var ph = document.getElementById("photoPlaceholder");
        if (ph) ph.style.display = "none";
      }
    })
    .catch(function (err) {
      console.error("Error loading profile:", err);
    });
}

function previewPhoto(event) {
  var file = event.target.files[0];
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function (e) {
    var img = document.getElementById("photoPreviewImg");
    if (img) { img.src = e.target.result; img.style.display = "block"; }
    var ph = document.getElementById("photoPlaceholder");
    if (ph) ph.style.display = "none";
  };
  reader.readAsDataURL(file);
}

document.addEventListener("DOMContentLoaded", function () {
  auth.onAuthStateChanged(function (user) {
    if (!user) { window.location.href = "login.html"; return; }
    loadProfile();
  });
});

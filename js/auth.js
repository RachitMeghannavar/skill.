function handleNavAuth() {
  if (auth.currentUser) {
    auth.signOut().then(function () {
      window.location.href = "login.html";
    });
  } else {
    window.location.href = "signup.html";
  }
}

function requireAuth() {
  auth.onAuthStateChanged(function (user) {
    if (!user) window.location.href = "login.html";
  });
}

function showToast(message, type) {
  type = type || "success";
  var toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.className = "toast " + type;
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { toast.classList.add("show"); });
  });
  setTimeout(function () { toast.classList.remove("show"); }, 3000);
}

function getFirebaseError(code) {
  var messages = {
    "auth/user-not-found":        "No account found with this email.",
    "auth/wrong-password":        "Incorrect password.",
    "auth/invalid-credential":    "Invalid email or password.",
    "auth/email-already-in-use":  "An account with this email already exists.",
    "auth/weak-password":         "Password must be at least 6 characters.",
    "auth/invalid-email":         "Please enter a valid email address.",
    "auth/too-many-requests":     "Too many attempts. Please try again later.",
    "auth/network-request-failed":"Network error. Check your connection."
  };
  return messages[code] || "Something went wrong. Please try again.";
}

document.addEventListener("DOMContentLoaded", function () {
  var btn = document.querySelector(".btn-nav");
  if (!btn) return;
  auth.onAuthStateChanged(function (user) {
    btn.textContent = user ? "Log Out" : "Sign Up";
  });
});

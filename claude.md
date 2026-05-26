# CLAUDE.md — SkillNet

Student collaboration platform for hackathons. Plain HTML + CSS + JS. No frameworks, no build tools.

---

## What This Is

SkillNet helps students:

- Create profiles with skills
- Find teammates
- Form teams
- Submit startup ideas
- Join hackathons
- Get mentor support

---

## Design System

Reference: Clean, modern SaaS look (like ChronoTask reference image).

**Colors**

```css
--primary: #2563eb; /* blue buttons, links */
--primary-dark: #1d4ed8;
--bg: #f1f5f9; /* page background */
--surface: #ffffff; /* cards, panels */
--text: #0f172a; /* headings */
--text-muted: #64748b; /* body, labels */
--border: #e2e8f0;
--danger: #ef4444;
--success: #22c55e;
```

**Typography**

- Font: `'DM Sans', sans-serif` (import from Google Fonts)
- Headings: 700 weight
- Body: 400 weight
- Labels: 500 weight, uppercase, letter-spacing

**Components**

- Cards: `border-radius: 16px`, `box-shadow: 0 1px 3px rgba(0,0,0,0.08)`, white bg
- Buttons: `border-radius: 10px`, `padding: 10px 22px`, no text-transform except nav
- Inputs: `border: 1.5px solid var(--border)`, `border-radius: 10px`, `padding: 10px 14px`
- Inputs on focus: `border-color: var(--primary)`, `outline: none`
- Nav: white, `box-shadow: 0 1px 0 var(--border)`, sticky top

**Spacing**: Use multiples of 8px (8, 16, 24, 32, 48, 64)

---

## File Structure

```
skillnet/
├── index.html          ← Home (hero + nav)
├── signup.html         ← Sign Up page
├── login.html          ← Log In page
├── startup.html        ← Submit startup idea
├── about.html          ← About SkillNet
├── profile.html        ← Create/view student profile
├── suggestion.html     ← Technical events + certifications
├── aibox.html          ← AI Student Chatbot
├── teams.html          ← Find teammates / create team
├── hackathons.html     ← Browse & join hackathons
├── css/
│   └── style.css       ← All shared styles
└── js/
    ├── auth.js         ← Login / signup logic
    ├── profile.js      ← Profile save/load
    ├── teams.js        ← Team find/create
    ├── startup.js      ← Idea submission
    ├── aibox.js        ← Chatbot (calls Anthropic API)
    └── firebase.js     ← Firebase config + helpers (add last)
```

---

## Pages — What Each Does

### index.html — Home

- Full-width hero with dark overlay background image
- Big headline: **SKILL.NET**
- Subtext: "From ideas to execution — build smart teams for smarter technology"
- Nav: COLLABORATE<=>INNOVATE logo | STARTUP HOME ABOUT PROFILE SUGGESTION AIBOX | SignUp button

### signup.html — Sign Up

- Centered card, left-aligned
- Fields: Firstname, Email, Password (each with icon prefix box in dark)
- Big SIGN UP button (dark, rounded)
- Link to login.html

### login.html — Log In

- Same style as signup
- Fields: Email, Password
- Button: LOG IN
- Link to signup.html

### profile.html — Student Profile

- Form card, centered
- Fields: Profile Photo (file upload), Full Name, College Name, Academic Background (textarea), Awards & Achievements (textarea), Skills & Interests (textarea), Email Address
- Save Profile button (full width, blue)
- On save: store to localStorage for now (Firebase later)

### startup.html — Submit Startup Idea

- Card with "SKILL NET" label
- Fields: Startup Idea (text input), Brief (textarea)
- Submit button
- On submit: save to localStorage (Firebase later)

### about.html — About

- White card
- Title: ABOUT
- Subtitle: SkillNet – Empowering Students for Technical Growth
- Two paragraphs of description (use the text from the screenshots)

### suggestion.html — Suggestions

- White card
- Two tagged sections:
  - `technical_events` tag (blue pill) + paragraph
  - `certification_courses` tag (blue pill) + paragraph
- (Use text from screenshots)

### aibox.html — AI Chatbox

- Card: "AI Student Chatbox"
- Chat display area (scrollable, gray bg)
- Input + Send button
- Calls Anthropic API: `claude-sonnet-4-20250514`
- System prompt: "You are a helpful assistant for CS students. Answer questions about hackathons, certifications, technical events, and career growth."
- Show user message right-aligned, AI response left-aligned

### teams.html — Find Teammates / Create Team

- Two sections:
  1. Browse profiles (cards showing name, skills, college)
  2. Create Team form (team name, description, skills needed)
- Data from localStorage (Firebase later)

### hackathons.html — Hackathons

- Cards listing hackathons (hardcode 3–4 sample ones)
- Each card: name, date, prize, Register button
- Keep it simple, static for now

---

## User Flow

```
signup.html → login.html → profile.html → teams.html → startup.html
                                              ↓
                                        hackathons.html
```

- After signup: redirect to login
- After login: redirect to profile
- Nav always visible on all pages
- Auth state: store `loggedIn: true` + user info in localStorage

---

## Auth (localStorage for now)

```js
// signup
localStorage.setItem("user", JSON.stringify({ name, email, password }));

// login check
const user = JSON.parse(localStorage.getItem("user"));
if (user && user.email === inputEmail && user.password === inputPassword) {
  localStorage.setItem("loggedIn", "true");
  window.location.href = "profile.html";
}

// guard pages (profile, teams, startup)
if (!localStorage.getItem("loggedIn")) {
  window.location.href = "login.html";
}
```

---

## AI Chatbox — API Call

```js
async function sendMessage(userText) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": "YOUR_API_KEY", // add later
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 500,
      system:
        "You are a helpful assistant for CS students. Answer questions about hackathons, certifications, and career growth in tech.",
      messages: [{ role: "user", content: userText }],
    }),
  });
  const data = await res.json();
  return data.content[0].text;
}
```

---

## Rules

- No React, no Vue, no npm — pure HTML/CSS/JS only
- All pages share `css/style.css`
- Mobile responsive (use flexbox/grid, no fixed widths)
- No page should be empty — every page needs content
- Keep JS files small and focused
- Comments in code where logic is non-obvious

---

## Firebase (Add This Last)

> Only set this up after Rachit creates a Firebase account and shares the config.

**Steps when ready:**

1. Create Firebase project at console.firebase.google.com
2. Enable **Authentication** → Email/Password
3. Enable **Firestore Database** → start in test mode
4. Copy the config snippet into `js/firebase.js`
5. Replace all localStorage calls with Firestore reads/writes
6. Replace auth logic with `firebase.auth().createUserWithEmailAndPassword()`

**Collections needed:**

```
users/        → profile data per user
teams/        → team name, members, skills needed
startups/     → idea name + brief
```

**Config template (fill in later):**

```js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.x.x/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.x.x/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.x.x/firebase-auth.js";

const firebaseConfig = {
  apiKey: "...",
  authDomain: "...",
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "...",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
```

---

_Hand this file to Claude Code and say: "Build the SkillNet project following this CLAUDE.md exactly."_

// 🎂 SET BIRTHDAY (MM-DD)
const birthdayMonthDay = "10-02";

// ---------------- DOM ----------------
const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");

const messageEl = document.getElementById("message");
const titleEl = document.getElementById("title");
const countdownEl = document.getElementById("countdown");

const starsContainer = document.getElementById("stars");

// ---------------- CANVAS ----------------
const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// ---------------- STATE ----------------
let birthdayShown = false;
let particles = [];
let fireworksLoop;

// ---------------- UTIL ----------------
function rand(min, max) {
  return Math.random() * (max - min) + min;
}

// ---------------- STARS ----------------
function createStars() {
  for (let i = 0; i < 250; i++) {
    const star = document.createElement("div");
    star.classList.add("star");

    star.style.left = rand(0, 100) + "vw";
    star.style.top = rand(0, 100) + "vh";

    // size (CSS already handles shape)
    const size = rand(4, 8);
    star.style.width = size + "px";
    star.style.height = size + "px";

    star.style.animationDelay = rand(0, 3) + "s";

    starsContainer.appendChild(star);
  }
}

// ---------------- BALLOONS ----------------
function createBalloons(side) {
  const container = document.querySelector(`.balloons.${side}`);

  const emojis = ["🎈", "❤️", "💖", "💝"];

  for (let i = 0; i < 12; i++) {
    const b = document.createElement("div");
    b.classList.add("balloon");

    b.innerHTML = emojis[Math.floor(Math.random() * emojis.length)];

    // fixed vertical position (IMPORTANT: no movement)
    const top = rand(10, 90);
    b.style.top = top + "vh";

    // starting X position inside side panel
    const baseLeft = rand(10, 80);
    b.style.left = baseLeft + "px";

    // size
    b.style.fontSize = rand(50, 90) + "px";

    // store animation state in dataset
    b.dataset.direction = Math.random() > 0.5 ? "right" : "left";
    b.dataset.speed = rand(0.3, 0.8); // movement speed
    b.dataset.offset = "0";

    container.appendChild(b);
  }
}

// ---------------- BALLOON ANIMATION LOOP ----------------
function animateBalloons() {
  const balloons = document.querySelectorAll(".balloon");

  balloons.forEach(b => {
    let offset = parseFloat(b.dataset.offset);
    let speed = parseFloat(b.dataset.speed);
    let dir = b.dataset.direction;

    if (dir === "right") {
      offset += speed;
      if (offset > 40) b.dataset.direction = "left";
    } else {
      offset -= speed;
      if (offset < -40) b.dataset.direction = "right";
    }

    b.dataset.offset = offset;

    b.style.transform = `translateX(${offset}px)`;
  });

  requestAnimationFrame(animateBalloons);
}

// ---------------- DATE LOGIC ----------------
function isBirthdayToday() {
  const now = new Date();
  const [month, day] = birthdayMonthDay.split("-");

  return now.getMonth() + 1 == month && now.getDate() == day;
}

function getNextBirthday() {
  const now = new Date();
  const year = now.getFullYear();
  const [month, day] = birthdayMonthDay.split("-");

  let bday = new Date(year, month - 1, day);

  if (bday < now) bday = new Date(year + 1, month - 1, day);

  return bday;
}

// ---------------- COUNTDOWN ----------------
function updateCountdown() {
  const now = new Date();

  if (isBirthdayToday()) {
    if (!birthdayShown) {
      startBirthdayMode();
      birthdayShown = true;
    }
    return;
  }

  birthdayShown = false;

  const diff = getNextBirthday() - now;

  daysEl.textContent = Math.floor(diff / 1000 / 60 / 60 / 24);
  hoursEl.textContent = Math.floor(diff / 1000 / 60 / 60) % 24;
  minutesEl.textContent = Math.floor(diff / 1000 / 60) % 60;
  secondsEl.textContent = Math.floor(diff / 1000) % 60;
}

// ---------------- BIRTHDAY MODE ----------------
function startBirthdayMode() {
  countdownEl.style.opacity = "0";
  titleEl.style.opacity = "0";

  setTimeout(() => {
    countdownEl.style.display = "none";
    titleEl.style.display = "none";

    messageEl.classList.remove("hidden");

    messageEl.innerHTML = `
      <div style="font-size:3rem;font-weight:bold;">
        🎉 Happy Birthday 🎉
      </div>
      <br>
      Dear Stefan,<br><br>

      Wishing you a wonderful day filled with happiness, success, and peace.<br>
      May all your dreams come true and your journey be amazing.<br><br>

      You deserve the best in life ❤️
    `;

    startFireworksLoop();
  }, 800);
}

// ---------------- FIREWORKS ----------------
function createParticle(x, y) {
  return {
    x,
    y,
    vx: rand(-6, 6),
    vy: rand(-6, 6),
    life: 100,
    color: ["#ff4d4d", "#4dd2ff", "#ffd24d", "#ffffff", "#ff66ff"][Math.floor(rand(0, 5))]
  };
}

function launchFirework() {
  const x = rand(100, canvas.width - 100);
  const y = canvas.height;

  for (let i = 0; i < 60; i++) {
    particles.push(createParticle(x, y));
  }
}

function startFireworksLoop() {
  if (fireworksLoop) return;

  fireworksLoop = setInterval(launchFirework, 600);
  animateFireworks();
}

function animateFireworks() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.05;
    p.life--;

    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, 3, 3);
  });

  particles = particles.filter(p => p.life > 0);

  requestAnimationFrame(animateFireworks);
}

// ---------------- INIT ----------------
createStars();
createBalloons("left");
createBalloons("right");

setInterval(updateCountdown, 1000);
updateCountdown();

// start balloon animation loop
animateBalloons();
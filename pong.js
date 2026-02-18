const canvas = document.querySelector("canvas");
// Hämtar <canvas>-elementet från HTML

const c = canvas.getContext("2d");
// Skapar 2D-ritverktyget (”pennan”) för att rita på canvas

const hud = document.querySelector("#hud");
// Hämtar elementet med id="hud" där vi visar poäng/text

// boll
let bx, by, vx, vy, r = 7;
// Skapar variabler för bollens x, y och hastigheter vx, vy.
// r = 7 är bollens radie

// racketar
let leftY = 100, rightY = 100;
// Startposition (y-led) för vänster och höger racket

const paddleH = 80, paddleW = 10;
// Racketens höjd och bredd

let leftScore = 0, rightScore = 0;
// Poängen för vänster och höger spelare

const winScore = 5;
// Först till 5 poäng vinner

const keys = new Set();
// En ”mängd” som håller koll på vilka tangenter som är nedtryckta

function resetBall(direction) {
// Funktion som återställer bollen i mitten och ger den ny fart

  bx = canvas.width / 2;
  // Sätter bollen i mitten i x-led

  by = canvas.height / 2;
  // Sätter bollen i mitten i y-led

  vx = direction * 3;
  // Sätter x-hastigheten: direction är 1 eller -1 (höger/vänster)

  vy = (Math.random() < 0.5 ? -1 : 1) * 2;
  // Sätter y-hastigheten slumpmässigt upp eller ner (±2)
}

resetBall(1);
// Startar spelet med bollen som går åt höger

window.addEventListener("keydown", e => keys.add(e.key));
// När man trycker ner en tangent: lägg till tangenten i Set (”den är nere”)

window.addEventListener("keyup", e => keys.delete(e.key));
// När man släpper en tangent: ta bort den ur Set (”den är inte nere längre”)

function tick() {
// Spelets huvudloop: uppdaterar logik + ritar om varje bildruta

  // styrning
  if (keys.has("w")) leftY -= 5;
  // Om W hålls nere: flytta vänster racket upp

  if (keys.has("s")) leftY += 5;
  // Om S hålls nere: flytta vänster racket ner

  if (keys.has("ArrowUp")) rightY -= 5;
  // Om pil upp hålls nere: flytta höger racket upp

  if (keys.has("ArrowDown")) rightY += 5;
  // Om pil ner hålls nere: flytta höger racket ner

  leftY = Math.max(0, Math.min(canvas.height - paddleH, leftY));
  // Begränsar vänster racket så den inte kan gå utanför toppen/botten

  rightY = Math.max(0, Math.min(canvas.height - paddleH, rightY));
  // Begränsar höger racket så den inte kan gå utanför toppen/botten

  // flytta boll
  bx += vx; by += vy;
  // Flyttar bollen: bx ändras med vx och by ändras med vy

  // studs i topp/botten
  if (by - r < 0 || by + r > canvas.height) vy *= -1;
  // Om bollen träffar tak eller golv: vänd y-hastigheten (studs)

  // kollision vänster racket
  const leftX = 20;
  // Vänster racketens x-position (den står alltid på x=20)

  if (bx - r <= leftX + paddleW && bx - r >= leftX &&
      by >= leftY && by <= leftY + paddleH && vx < 0) {
    vx *= -1;
  }
  // Kollar om bollen (vänster sida = bx - r) är inne i racketens x-område
  // OCH om bollen är i racketens y-område
  // OCH att bollen rör sig åt vänster (vx < 0)
  // Då: vänd x-hastigheten så bollen studsar åt höger

  // kollision höger racket
  const rightX = canvas.width - 20 - paddleW;
  // Höger racketens x-position (20 px från kanten)

  if (bx + r >= rightX && bx + r <= rightX + paddleW &&
      by >= rightY && by <= rightY + paddleH && vx > 0) {
    vx *= -1;
  }
  // Kollar kollision mot höger racket (bollens höger sida = bx + r)
  // Om träff och bollen rör sig åt höger: vänd vx så den studsar åt vänster

  // poäng
  if (bx + r < 0) { // höger får poäng
    rightScore++;
    resetBall(-1);
  }
  // Om bollen helt lämnar vänster sida: höger får 1 poäng och bollen startas om åt vänster

  if (bx - r > canvas.width) { // vänster får poäng
    leftScore++;
    resetBall(1);
  }
  // Om bollen helt lämnar höger sida: vänster får 1 poäng och bollen startas om åt höger

  // vinst
  hud.textContent = `Vänster ${leftScore} - ${rightScore} Höger`;
  // Visar poängen i text på sidan

  if (leftScore >= winScore || rightScore >= winScore) {
    hud.textContent += "  •  Vinnare: " + (leftScore > rightScore ? "Vänster" : "Höger");
    return; // stoppa uppdatering
  }
  // Om någon har nått 5 poäng: skriv vinnare och avsluta tick() (spelet stannar)

  // rita
  c.clearRect(0, 0, canvas.width, canvas.height);
  // Suddar canvas inför nästa ”frame”

  // mittlinje
  for (let y = 0; y < canvas.height; y += 18) c.fillRect(canvas.width/2 - 1, y, 2, 10);
  // Ritar en streckad mittlinje: små rektanglar med mellanrum

  // racketar
  c.fillRect(leftX, leftY, paddleW, paddleH);
  // Ritar vänster racket

  c.fillRect(rightX, rightY, paddleW, paddleH);
  // Ritar höger racket

  // boll
  c.beginPath();
  // Startar en ny form (väg) för att rita cirkeln

  c.arc(bx, by, r, 0, Math.PI * 2);
  // Skapar en cirkel vid (bx, by) med radie r

  c.fill();
  // Fyller cirkeln så den blir synlig

  requestAnimationFrame(tick);
  // Ber webbläsaren köra tick() igen nästa bildruta (loopar spelet)
}

tick();
// Startar spelet första gången

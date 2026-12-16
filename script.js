
/* HYDRA AUTOCLAVE - PLAYABLE GAME */

const $ = id => document.getElementById(id);

const screens = [
  "menuScreen", "levelsScreen", "howScreen",
  "settingsScreen", "storyScreen", "gameScreen"
];

function showScreen(id) {
  screens.forEach(s => $(s).classList.add("hidden"));
  ["pauseScreen", "victoryScreen", "gameOverScreen", "finalScreen"]
    .forEach(s => $(s).classList.add("hidden"));
  $(id).classList.remove("hidden");
}

function showOverlay(id) {
  $(id).classList.remove("hidden");
}

function hideOverlay(id) {
  $(id).classList.add("hidden");
}

const missions = [
  { name:"EMERGENCY INTRODUCTION", time:120, valves:1, trays:1, pressure:50, speed:1 },
  { name:"STEAM CONTROL", time:115, valves:2, trays:2, pressure:50, speed:1.1 },
  { name:"BARRIER CHALLENGE", time:110, valves:2, trays:3, pressure:50, speed:1.3 },
  { name:"FLOODGATE EMERGENCY", time:105, valves:3, trays:3, pressure:50, speed:1.5 },
  { name:"HYDRA FINAL EMERGENCY", time:100, valves:4, trays:4, pressure:50, speed:1.8 }
];

let unlocked = Number(localStorage.getItem("hydraUnlocked") || 1);
let starsSaved = JSON.parse(localStorage.getItem("hydraStars") || "[0,0,0,0,0]");
let bestScore = Number(localStorage.getItem("hydraBest") || 0);
let totalScore = Number(localStorage.getItem("hydraTotal") || 0);

let level = 1;
let score = 0;
let timeLeft = 120;
let pressure = 50;
let running = false;
let gameState = "menu";
let lastTime = 0;
let elapsed = 0;
let player = { x:100, y:275, speed:190, radius:13 };
let keys = {};
let valves = [];
let trays = [];
let barrier = "RED";
let barrierTimer = 0;
let floodgateOpen = false;
let machineActivated = false;
let soundEnabled = true;
let musicVolume = .45;
let sfxVolume = .7;
let audio = null;
let musicTimer = null;
let particles = [];

const canvas = $("gameCanvas");
const ctx = canvas.getContext("2d");

/* AUDIO - ORIGINAL GENERATED THRILLER BGM */

function initAudio() {
  if (!audio) {
    audio = new (window.AudioContext || window.webkitAudioContext)();
    startMusic();
  }
  if (audio.state === "suspended") audio.resume();
}

function tone(freq, duration, type="sine", volume=.08) {
  if (!audio || !soundEnabled || sfxVolume === 0) return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume*sfxVolume, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(.001, audio.currentTime+duration);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime+duration);
}

function startMusic() {
  if (musicTimer) clearInterval(musicTimer);
  if (!audio) return;

  const notes = [55,65.4,73.4,82.4,65.4,49,73.4,55];
  let i = 0;

  musicTimer = setInterval(() => {
    if (!audio || !soundEnabled || musicVolume === 0) return;

    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = "triangle";
    osc.frequency.value = notes[i++ % notes.length];
    gain.gain.value = .025 * musicVolume;
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(.001, audio.currentTime+1.7);
    osc.stop(audio.currentTime+1.8);
  }, 600);
}

function soundEffect(type) {
  const sounds = {
    valve: [260,.15,"square"],
    machine: [480,.4,"sawtooth"],
    warning: [180,.3,"triangle"],
    success: [720,.5,"sine"],
    click: [400,.08,"sine"],
    fail: [90,.7,"sawtooth"]
  };
  const s = sounds[type];
  if (s) tone(s[0],s[1],s[2],.1);
}

/* MENU AND SAVE SYSTEM */

function saveProgress() {
  localStorage.setItem("hydraUnlocked", unlocked);
  localStorage.setItem("hydraStars", JSON.stringify(starsSaved));
  localStorage.setItem("hydraBest", bestScore);
  localStorage.setItem("hydraTotal", totalScore);
  $("bestScore").textContent = "BEST: " + bestScore;
}

function buildLevels() {
  $("levelGrid").innerHTML = "";

  missions.forEach((m,i) => {
    const number = i+1;
    const open = number <= unlocked;
    const card = document.createElement("button");
    card.className = "level-card";
    card.disabled = !open;
    card.innerHTML = `
      <span class="level-number">${open ? "0"+number : "🔒"}</span>
      <span>SECTOR ${number}</span>
      <span class="level-stars">${"★".repeat(starsSaved[i])}${"☆".repeat(3-starsSaved[i])}</span>
    `;
    card.addEventListener("click", () => {
      initAudio();
      level = number;
      startMission();
    });
    $("levelGrid").appendChild(card);
  });
}

function startStory() {
  initAudio();
  level = 1;
  showScreen("storyScreen");
}

function startMission() {
  initAudio();
  const data = missions[level-1];

  score = 0;
  timeLeft = data.time;
  pressure = 50;
  elapsed = 0;
  barrierTimer = 0;
  barrier = "RED";
  floodgateOpen = false;
  machineActivated = false;
  player = { x:90, y:280, speed:190, radius:13 };
  keys = {};
  particles = [];

  valves = [];
  trays = [];

  for (let i=0;i<data.valves;i++) {
    valves.push({
      x:230 + i*145,
      y:i%2===0 ? 145 : 410,
      active:false
    });
  }

  for (let i=0;i<data.trays;i++) {
    trays.push({
      x:280 + i*115,
      y:i%2===0 ? 245 : 330,
      done:false
    });
  }

  $("levelName").textContent = "SECTOR 0"+level;
  $("missionName").textContent = data.name;
  $("objectiveText").textContent = "Activate all steam valves";
  $("gameHint").textContent = "WASD / ARROWS TO MOVE • E TO INTERACT";
  updateHUD();

  gameState = "playing";
  running = true;
  showScreen("gameScreen");
  hideOverlay("pauseScreen");
  hideOverlay("victoryScreen");
  hideOverlay("gameOverScreen");

  lastTime = performance.now();
  requestAnimationFrame(gameLoop);
}

function updateHUD() {
  $("timer").textContent = Math.ceil(timeLeft);
  $("score").textContent = String(score).padStart(4,"0");
  $("pressureText").textContent = Math.round(pressure)+"%";

  const done = valves.filter(v=>v.active).length +
    trays.filter(t=>t.done).length +
    (machineActivated ? 1 : 0);

  const total = valves.length + trays.length + 1;
  const percent = Math.round(done/total*100);

  $("progressFill").style.width = percent+"%";
  $("progressText").textContent = percent+"% COMPLETE";

  if (valves.some(v=>!v.active)) {
    $("objectiveText").textContent = "Activate all steam valves";
  } else if (trays.some(t=>!t.done)) {
    $("objectiveText").textContent = "Sterilize all sealed trays";
  } else {
    $("objectiveText").textContent = "Activate the central autoclave";
  }
}

/* PLAYER INPUT */

window.addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;

  if (["arrowup","arrowdown","arrowleft","arrowright"," "].includes(e.key.toLowerCase())) {
    e.preventDefault();
  }

  if ((e.key.toLowerCase()==="e" || e.key===" ") && running) interact();
});

window.addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
});

function interact() {
  if (!running) return;

  const nearbyValve = valves.find(v => !v.active && distance(player,v)<48);
  const nearbyTray = trays.find(t => !t.done && distance(player,t)<48);
  const machine = {x:500,y:280};

  if (nearbyValve) {
    nearbyValve.active = true;
    pressure = Math.min(100,pressure+12);
    score += 150;
    soundEffect("valve");
    $("gameHint").textContent = "STEAM VALVE ACTIVATED";
  }
  else if (nearbyTray && valves.every(v=>v.active)) {
    if (pressure >= 35 && pressure <= 80) {
      nearbyTray.done = true;
      score += 250;
      pressure = Math.max(20,pressure-5);
      soundEffect("success");
      $("gameHint").textContent = "TRAY STERILIZED SUCCESSFULLY";
    } else {
      soundEffect("warning");
      $("gameHint").textContent = "PRESSURE UNSAFE! ADJUST THE SYSTEM";
    }
  }
  else if (distance(player,machine)<65 && trays.every(t=>t.done) && valves.every(v=>v.active)) {
    if (pressure >= 35 && pressure <= 80) {
      machineActivated = true;
      score += 500;
      soundEffect("machine");
      completeMission();
      return;
    } else {
      $("gameHint").textContent = "MACHINE NEEDS SAFE PRESSURE";
      soundEffect("warning");
    }
  }
  else {
    $("gameHint").textContent = "MOVE CLOSER TO A VALVE OR MACHINE";
  }

  updateHUD();
}

function distance(a,b) {
  return Math.hypot(a.x-b.x,a.y-b.y);
}

/* GAME LOOP */

function gameLoop(now) {
  if (!running) return;

  const dt = Math.min((now-lastTime)/1000,.04);
  lastTime = now;
  elapsed += dt;
  timeLeft -= dt;

  if (timeLeft <= 0) {
    timeLeft = 0;
    updateHUD();
    gameOver();
    return;
  }

  updatePlayer(dt);
  updateEnvironment(dt);
  updateParticles(dt);
  updateHUD();
  drawGame();

  requestAnimationFrame(gameLoop);
}

function updatePlayer(dt) {
  let dx = 0, dy = 0;

  if (keys["w"] || keys["arrowup"]) dy--;
  if (keys["s"] || keys["arrowdown"]) dy++;
  if (keys["a"] || keys["arrowleft"]) dx--;
  if (keys["d"] || keys["arrowright"]) dx++;

  const length = Math.hypot(dx,dy) || 1;
  dx /= length;
  dy /= length;

  const speed = player.speed * dt;
  const nx = player.x + dx*speed;
  const ny = player.y + dy*speed;

  if (nx>25 && nx<975) player.x=nx;
  if (ny>35 && ny<525) player.y=ny;

  // Barrier blocks the centre passage while red/amber.
  const crossing = player.x>465 && player.x<535 && player.y>205 && player.y<355;
  if (crossing && barrier!=="CYAN") {
    player.x -= dx*speed;
    player.y -= dy*speed;
  }
}

function updateEnvironment(dt) {
  barrierTimer += dt;
  const cycle = barrierTimer % 12;
  const next = cycle < 5 ? "RED" : cycle < 7 ? "AMBER" : "CYAN";

  if (next !== barrier) {
    barrier = next;
    if (barrier==="AMBER") soundEffect("warning");
  }

  floodgateOpen = Math.floor(elapsed/8)%2===1;

  // Pressure slowly falls if valves are not activated.
  if (valves.some(v=>!v.active)) {
    pressure = Math.max(0,pressure - dt*missions[level-1].speed*1.1);
  }

  // Pressure warning and failure.
  if (pressure>90 || pressure<10) {
    if (Math.floor(elapsed*2)%4===0) soundEffect("warning");
  }

  if (pressure>=100 || pressure<=0) {
    gameOver();
  }

  if (Math.random()<.12) {
    particles.push({
      x:Math.random()*1000,
      y:560,
      size:2+Math.random()*4,
      speed:15+Math.random()*35
    });
  }
}

function updateParticles(dt) {
  particles.forEach(p=>p.y-=p.speed*dt);
  particles=particles.filter(p=>p.y>-10);
}

/* GAME DRAWING */

function drawGame() {
  ctx.clearRect(0,0,1000,560);

  // Industrial underwater background.
  const bg=ctx.createLinearGradient(0,0,0,560);
  bg.addColorStop(0,"#071522");
  bg.addColorStop(.5,"#102c39");
  bg.addColorStop(1,"#04101b");
  ctx.fillStyle=bg;
  ctx.fillRect(0,0,1000,560);

  // Background pipes.
  ctx.strokeStyle="#40545b";
  ctx.lineWidth=17;
  ctx.beginPath();
  ctx.moveTo(0,80); ctx.lineTo(1000,80);
  ctx.moveTo(0,480); ctx.lineTo(1000,480);
  ctx.moveTo(80,0); ctx.lineTo(80,560);
  ctx.moveTo(920,0); ctx.lineTo(920,560);
  ctx.stroke();

  ctx.strokeStyle="#9c793b";
  ctx.lineWidth=4;
  ctx.beginPath();
  ctx.moveTo(0,80); ctx.lineTo(1000,80);
  ctx.moveTo(0,480); ctx.lineTo(1000,480);
  ctx.stroke();

  // Floor grid.
  ctx.strokeStyle="#244454";
  ctx.lineWidth=1;
  for(let x=0;x<1000;x+=50){
    ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,560);ctx.stroke();
  }
  for(let y=0;y<560;y+=50){
    ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(1000,y);ctx.stroke();
  }

  // Barrier.
  ctx.fillStyle=barrier==="RED"?"#f23c45":barrier==="AMBER"?"#ffb72f":"#20eaff";
  ctx.shadowBlur=25;
  ctx.shadowColor=ctx.fillStyle;
  ctx.fillRect(490,180,20,200);
  ctx.shadowBlur=0;
  ctx.fillStyle="#fff";
  ctx.font="bold 13px Arial";
  ctx.fillText(barrier+" BARRIER",445,165);

  // Floodgate.
  ctx.fillStyle="#6d7780";
  ctx.fillRect(730,230,30,120);
  ctx.fillStyle=floodgateOpen?"#24d9ec":"#c18a36";
  ctx.fillRect(735,floodgateOpen?300:230,20,50);
  ctx.fillStyle="#fff";
  ctx.font="12px Arial";
  ctx.fillText(floodgateOpen?"FLOODGATE OPEN":"FLOODGATE LOCKED",680,215);

  // Valves.
  valves.forEach((v,i)=>{
    ctx.save();
    ctx.translate(v.x,v.y);
    ctx.fillStyle="#101d25";
    ctx.beginPath();ctx.arc(0,0,24,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=v.active?"#30e9ff":"#d29c32";
    ctx.lineWidth=5;
    ctx.shadowBlur=14;
    ctx.shadowColor=ctx.strokeStyle;
    ctx.beginPath();ctx.arc(0,0,18,0,Math.PI*2);ctx.stroke();
    ctx.rotate(v.active?elapsed*2:0);
    ctx.strokeStyle="#e7c15c";
    ctx.lineWidth=5;
    ctx.beginPath();
    ctx.moveTo(-14,0);ctx.lineTo(14,0);
    ctx.moveTo(0,-14);ctx.lineTo(0,14);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle="#fff";
    ctx.font="11px Arial";
    ctx.fillText(v.active?"VALVE ON":"VALVE "+(i+1),v.x-29,v.y+42);
  });

  // Trays.
  trays.forEach((t,i)=>{
    ctx.fillStyle=t.done?"#28b9c4":"#a4aeb6";
    ctx.shadowBlur=t.done?15:0;
    ctx.shadowColor="#39eaff";
    ctx.fillRect(t.x-17,t.y-13,34,26);
    ctx.shadowBlur=0;
    ctx.strokeStyle="#e6faff";
    ctx.strokeRect(t.x-17,t.y-13,34,26);
    ctx.fillStyle="#fff";
    ctx.font="10px Arial";
    ctx.fillText(t.done?"STERILE":"TRAY "+(i+1),t.x-24,t.y+27);
  });

  // Central autoclave.
  ctx.save();
  ctx.translate(500,280);
  ctx.fillStyle="#263e4a";
  ctx.shadowBlur=24;
  ctx.shadowColor="#e3ad38";
  ctx.beginPath();ctx.arc(0,0,68,0,Math.PI*2);ctx.fill();
  ctx.shadowBlur=0;
  ctx.strokeStyle="#d6a632";
  ctx.lineWidth=9;
  ctx.beginPath();ctx.arc(0,0,58,0,Math.PI*2);ctx.stroke();
  ctx.rotate(elapsed*.6);
  for(let i=0;i<8;i++){
    ctx.rotate(Math.PI/4);
    ctx.fillStyle="#e8b839";
    ctx.fillRect(-5,-58,10,35);
  }
  ctx.restore();
  ctx.fillStyle="#fff";
  ctx.font="bold 12px Arial";
  ctx.fillText("HYDRA AUTOCLAVE",445,365);

  // Pressure indicator.
  ctx.fillStyle="#142b38";
  ctx.fillRect(820,85,145,70);
  ctx.strokeStyle="#47dfff";
  ctx.strokeRect(820,85,145,70);
  ctx.fillStyle="#fff";
  ctx.font="11px Arial";
  ctx.fillText("PRESSURE CONTROL",832,104);
  ctx.fillStyle=pressure>80||pressure<20?"#ff5656":"#2be0dc";
  ctx.fillRect(832,120,Math.max(0,pressure*1.2),12);
  ctx.fillStyle="#fff";
  ctx.fillText(Math.round(pressure)+"%",920,145);

  // Player mechanic.
  ctx.save();
  ctx.translate(player.x,player.y);
  ctx.fillStyle="#52e9ff";
  ctx.shadowBlur=20;
  ctx.shadowColor="#26dfff";
  ctx.beginPath();ctx.arc(0,0,player.radius,0,Math.PI*2);ctx.fill();
  ctx.shadowBlur=0;
  ctx.fillStyle="#05202c";
  ctx.beginPath();ctx.arc(0,-3,6,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#e4faff";
  ctx.fillRect(-8,10,16,8);
  ctx.restore();

  // Bubbles.
  ctx.fillStyle="#8defff66";
  particles.forEach(p=>{
    ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();
  });

  // Interaction hint.
  const nearby = [...valves,...trays,{x:500,y:280}]
    .some(o=>distance(player,o)<55);
  if(nearby){
    ctx.fillStyle="#e8ffff";
    ctx.font="bold 14px Arial";
    ctx.fillText("PRESS E TO INTERACT",420,520);
  }
}

/* MISSION RESULTS */

function completeMission() {
  if (!running) return;
  running=false;
  gameState="victory";
  soundEffect("success");

  const remainingBonus = Math.max(0,Math.floor(timeLeft)*10);
  score += remainingBonus;
  totalScore += score;

  const rating = score>=1600?3:score>=900?2:1;
  starsSaved[level-1]=Math.max(starsSaved[level-1],rating);

  if(level<5) unlocked=Math.max(unlocked,level+1);

  bestScore=Math.max(bestScore,score);
  saveProgress();

  $("victoryStars").textContent="★".repeat(rating)+"☆".repeat(3-rating);
  $("victoryMessage").textContent="Sector "+level+" successfully stabilized. Next sector is ready.";
  $("finalScore").textContent=score;
  $("finalTime").textContent=Math.ceil(timeLeft)+" SEC";
  $("finalBest").textContent=bestScore;

  $("nextBtn").textContent=level===5?"FINAL REPORT ➜":"NEXT LEVEL ➜";
  showOverlay("victoryScreen");
}

function gameOver() {
  if (!running) return;
  running=false;
  gameState="failed";
  soundEffect("fail");
  showOverlay("gameOverScreen");
}

function pauseGame() {
  if (!running) return;
  running=false;
  gameState="paused";
  showOverlay("pauseScreen");
}

function resumeGame() {
  if (gameState!=="paused") return;
  hideOverlay("pauseScreen");
  running=true;
  lastTime=performance.now();
  requestAnimationFrame(gameLoop);
}

/* BUTTON EVENTS */

$("newGameBtn").onclick=()=>startStory();
$("continueBtn").onclick=()=>{
  initAudio();
  level=Math.min(unlocked,5);
  startMission();
};
$("levelsBtn").onclick=()=>{
  buildLevels();
  showScreen("levelsScreen");
};
$("howBtn").onclick=()=>showScreen("howScreen");
$("settingsBtn").onclick=()=>showScreen("settingsScreen");

$("storyStart").onclick=()=>startMission();
$("pauseBtn").onclick=()=>pauseGame();
$("resumeBtn").onclick=()=>resumeGame();
$("restartBtn").onclick=()=>startMission();
$("retryBtn").onclick=()=>startMission();
$("victoryRetry").onclick=()=>startMission();

$("nextBtn").onclick=()=>{
  hideOverlay("victoryScreen");
  if(level>=5){
    $("totalScore").textContent="TOTAL SCORE: "+totalScore;
    showOverlay("finalScreen");
  } else {
    level++;
    startMission();
  }
};

document.querySelectorAll("[data-menu]").forEach(btn=>{
  btn.addEventListener("click",()=>{
    running=false;
    gameState="menu";
    showScreen("menuScreen");
  });
});

$("soundBtn").onclick=()=>{
  initAudio();
  soundEnabled=!soundEnabled;
  $("soundBtn").textContent=soundEnabled?"♫ SOUND ON":"♫ SOUND OFF";
};

$("applySettings").onclick=()=>{
  musicVolume=Number($("musicVolume").value)/100;
  sfxVolume=Number($("sfxVolume").value)/100;
  initAudio();
  soundEffect("click");
  startMusic();
  showScreen("menuScreen");
};

/* MOBILE TOUCH CONTROLS */

let touchStart=null;

canvas.addEventListener("touchstart",e=>{
  const rect=canvas.getBoundingClientRect();
  const t=e.touches[0];
  touchStart={x:t.clientX,y:t.clientY};
},{passive:true});

canvas.addEventListener("touchend",e=>{
  if(!touchStart) return;
  const t=e.changedTouches[0];
  const dx=t.clientX-touchStart.x;
  const dy=t.clientY-touchStart.y;
  const threshold=12;

  if(Math.abs(dx)>Math.abs(dy)){
    keys[dx>threshold?"d":"a"]=true;
    setTimeout(()=>{keys.d=false;keys.a=false;},180);
  } else {
    keys[dy>threshold?"s":"w"]=true;
    setTimeout(()=>{keys.w=false;keys.s=false;},180);
  }
  touchStart=null;
},{passive:true});

canvas.addEventListener("click",()=>{
  if(!running)return;
  // Tap the game screen to interact when close to an object.
  if([...valves,...trays,{x:500,y:280}].some(o=>distance(player,o)<55)){
    interact();
  }
});

/* INITIALIZE */

$("bestScore").textContent="BEST: "+bestScore;
showScreen("menuScreen");
buildLevels();

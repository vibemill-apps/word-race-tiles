// WordFall – Falling letter tile word-building game
// All game logic in vanilla JS, Canvas-based

(function() {
  'use strict';

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const scoreDisplay = document.getElementById('score-display');
  const timerDisplay = document.getElementById('timer-display');
  const multiplierDisplay = document.getElementById('multiplier-display');
  const gameOverOverlay = document.getElementById('game-over-overlay');
  const finalScoreSpan = document.getElementById('final-score');
  const initialsInput = document.getElementById('initials-input');
  const submitBtn = document.getElementById('submit-score-btn');
  const restartBtn = document.getElementById('restart-btn');
  const titleScreen = document.getElementById('title-screen');
  const startBtn = document.getElementById('start-btn');
  const leaderboardList = document.getElementById('leaderboard-list');

  // Game state
  const GAME_DURATION = 90; // seconds
  const TILE_SIZE = 40;
  const COLS = 10;
  const ROWS = 8;
  const BOARD_X = 100;
  const BOARD_Y = 20;

  let tiles = [];
  let score = 0;
  let multiplier = 1.0;
  let timeLeft = GAME_DURATION;
  let gameRunning = false;
  let gameOver = false;
  let frameId = null;
  let lastTimestamp = 0;
  let spawnTimer = 0;

  // Current word being built
  let currentWord = '';
  let selectedTiles = [];

  // Letter distribution (frequency-weighted)
  const LETTERS = 'EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEETTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTAAAAOOOOIIIIIINNNNNNSSSSSSSSSSRRRRRRHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHDDDDDDDDDDLLLLLLLLLLLLCCCCCCCCCCUUUUUUUUUUUUUUUUUUUUMMMMMMMMMMMMMMMMMMMMMFFFFFFFFFFFFFFFFPPPPPPPPPPPPPPPPGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBV'; // simplified distribution

  // Simple word list for validation (short common words)
  const WORD_SET = new Set([
    'THE','AND','FOR','ARE','BUT','NOT','YOU','ALL','CAN','HAD','HER','WAS','ONE','OUR','OUT',
    'HAS','HIM','BIG','CAT','DOG','RUN','SIT','TOP','CUP','BED','RED','BOX','HAT','LEG','ARM',
    'EYE','EAR','MAP','SUN','TOY','CAR','BUS','FUN','WIN','LOT','JOB','KEY','LAW','MIX','NET',
    'OWE','PAY','QUIT','RAY','USE','VAN','WAR','AXE','YAM','ZIP','ACE','ACT','ADD','AGE','AGO',
    'AID','AIM','AIR','ANT','APE','ARC','ARK','ART','ASK','ATE','AWE','BAD','BAG','BAN','BAR',
    'BAT','BAY','BED','BET','BID','BIT','BOB','BOG','BOW','BOX','BOY','BUD','BUG','BUM','BUN',
    'BUR','BUS','BUT','BUY','BYE','CAB','CAN','CAP','CAR','CAT','COP','COW','CUB','CUP','CUT',
    'DAD','DAM','DAY','DEN','DEW','DID','DIE','DIG','DIM','DIP','DOG','DOT','DRY','DUB','DUD',
    'DUG','DUN','DUO','DYE','EAR','EAT','EEL','EGG','ELK','EMU','END','ERA','EVE','EWE','EYE',
    'FAN','FAR','FAT','FAX','FED','FEW','FIG','FIN','FIR','FIT','FLU','FLY','FOB','FOE','FOG',
    'FOR','FOX','FRO','FRY','FUN','FUR','GAP','GAS','GEL','GEM','GET','GIG','GIN','GNU','GOB',
    'GOD','GOT','GUM','GUN','GUT','GUY','GYM','HAD','HAG','HAM','HAS','HAT','HAY','HEN','HER',
    'HEW','HEX','HID','HIM','HIP','HIS','HIT','HOG','HOP','HOT','HOW','HUB','HUE','HUG','HUM',
    'HUT','ICE','ICY','ILL','IMP','INK','INN','ION','IRE','IRK','ITS','IVY','JAB','JAG','JAM',
    'JAR','JAW','JAY','JET','JEW','JOB','JOE','JOG','JOT','JOY','JUG','JUT','KAY','KEN','KEY',
    'KID','KIT','LAB','LAD','LAG','LAP','LAW','LAY','LEA','LED','LEG','LET','LID','LIE','LIP',
    'LIT','LOG','LOT','LOW','LUG','MAD','MAN','MAP','MAR','MAT','MAW','MAY','MEN','MET','MID',
    'MIL','MIX','MOB','MOD','MOM','MOP','MOW','MUD','MUG','MUM','NAB','NAG','NAP','NAY','NET',
    'NEW','NIB','NIL','NIT','NOD','NOR','NOT','NOW','NUB','NUT','OAF','OAK','OAR','OAT','ODD',
    'OFF','OFT','OHM','OIL','OLD','ONE','OPT','ORB','ORE','OUR','OUT','OWE','OWL','OWN','PAD',
    'PAL','PAN','PAP','PAT','PAW','PAY','PEA','PEG','PEN','PEP','PER','PET','PEW','PIE','PIG',
    'PIN','PIT','PLY','POD','POP','POT','POW','PRO','PRY','PUB','PUG','PUN','PUP','PUT','QUA',
    'RAG','RAM','RAN','RAP','RAT','RAW','RAY','RED','REF','RIB','RID','RIG','RIM','RIP','ROB',
    'ROD','ROE','ROT','ROW','RUB','RUG','RUM','RUN','RUT','RYE','SAC','SAD','SAG','SAP','SAT',
    'SAW','SAY','SEA','SET','SEW','SHE','SHY','SIN','SIP','SIR','SIS','SIT','SIX','SKI','SKY',
    'SLY','SOB','SOD','SON','SOP','SOT','SOW','SOY','SPA','SPY','STY','SUB','SUE','SUM','SUN',
    'SUP','SYN','TAB','TAG','TAN','TAP','TAR','TAT','TAX','TEA','TEN','THE','THY','TIC','TIE',
    'TIN','TIP','TOE','TON','TOO','TOP','TOW','TOY','TRY','TUB','TUG','TWO','URN','USE','VAN',
    'VAT','VET','VEX','VIA','VIE','VOW','WAD','WAG','WAR','WAS','WAX','WAY','WEB','WED','WET',
    'WHO','WHY','WIG','WIN','WIT','WOE','WOK','WON','WOO','WOW','WRY','YAM','YAP','YAW','YEA',
    'YES','YET','YEW','YOU','ZAP','ZEN','ZIP','ZOO'
  ]);

  function randomLetter() {
    return LETTERS[Math.floor(Math.random() * LETTERS.length)];
  }

  // Tile class
  class Tile {
    constructor(col, row, letter) {
      this.col = col;
      this.row = row;
      this.letter = letter;
      this.falling = true;
      this.speed = 0.5 + Math.random() * 0.8;
      this.offsetY = 0;
      this.landed = false;
      this.selected = false;
    }

    get x() { return BOARD_X + this.col * TILE_SIZE; }
    get y() { return BOARD_Y + this.row * TILE_SIZE + this.offsetY; }
  }

  function spawnTile() {
    // Find empty column (simple: random)
    let col = Math.floor(Math.random() * COLS);
    // Check if column has space
    let occupied = tiles.filter(t => t.col === col && !t.landed).length > 0;
    if (occupied) return;
    if (tiles.filter(t => t.col === col && t.landed).length >= ROWS) return;
    let row = 0;
    // Shift existing tiles up if needed
    let sameCol = tiles.filter(t => t.col === col && t.landed);
    if (sameCol.length > 0) {
      row = Math.max(...sameCol.map(t => t.row)) + 1;
    }
    if (row >= ROWS) return;
    let letter = randomLetter();
    let tile = new Tile(col, row, letter);
    tiles.push(tile);
  }

  function updateTiles() {
    // Move falling tiles
    for (let tile of tiles) {
      if (!tile.landed && !tile.falling) continue;
      if (tile.landed) continue;
      // Check if there's a tile below
      let below = tiles.filter(t => t.col === tile.col && t.row === tile.row + 1 && t.landed);
      if (below.length > 0 || tile.row + 1 >= ROWS) {
        tile.landed = true;
        tile.offsetY = 0;
      } else {
        tile.offsetY += tile.speed;
        if (tile.offsetY >= TILE_SIZE) {
          tile.row++;
          tile.offsetY = 0;
          // Check again
          let belowNow = tiles.filter(t => t.col === tile.col && t.row === tile.row + 1 && t.landed);
          if (belowNow.length > 0 || tile.row + 1 >= ROWS) {
            tile.landed = true;
          }
        }
      }
    }

    // Remove tiles that are selected and part of a word
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    ctx.strokeStyle = '#2a2a4a';
    ctx.lineWidth = 1;
    for (let c = 0; c <= COLS; c++) {
      ctx.beginPath();
      ctx.moveTo(BOARD_X + c * TILE_SIZE, BOARD_Y);
      ctx.lineTo(BOARD_X + c * TILE_SIZE, BOARD_Y + ROWS * TILE_SIZE);
      ctx.stroke();
    }
    for (let r = 0; r <= ROWS; r++) {
      ctx.beginPath();
      ctx.moveTo(BOARD_X, BOARD_Y + r * TILE_SIZE);
      ctx.lineTo(BOARD_X + COLS * TILE_SIZE, BOARD_Y + r * TILE_SIZE);
      ctx.stroke();
    }

    // Draw tiles
    for (let tile of tiles) {
      const x = tile.x;
      const y = tile.y;
      if (y < BOARD_Y - TILE_SIZE || y > BOARD_Y + ROWS * TILE_SIZE) continue;

      // Tile background
      ctx.fillStyle = tile.selected ? '#f7e05e' : '#2a4a6a';
      ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      ctx.strokeStyle = tile.selected ? '#ffd43b' : '#4a6a8a';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);

      // Letter
      ctx.fillStyle = tile.selected ? '#0a0a1a' : '#f0f0f0';
      ctx.font = 'bold 18px Courier New';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tile.letter, x + TILE_SIZE/2, y + TILE_SIZE/2);
    }

    // Draw current word
    ctx.fillStyle = '#f7e05e';
    ctx.font = '24px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('Word: ' + currentWord, canvas.width/2, BOARD_Y + ROWS * TILE_SIZE + 30);
  }

  function gameLoop(timestamp) {
    if (!gameRunning) return;

    const delta = timestamp - lastTimestamp;
    lastTimestamp = timestamp;

    // Update timer
    timeLeft -= delta / 1000;
    if (timeLeft <= 0) {
      timeLeft = 0;
      endGame();
      return;
    }

    // Spawn new tiles periodically
    spawnTimer += delta;
    if (spawnTimer > 1500) { // every 1.5 seconds
      spawnTile();
      spawnTimer = 0;
    }

    updateTiles();
    draw();

    // Update UI
    scoreDisplay.textContent = score;
    timerDisplay.textContent = Math.ceil(timeLeft);
    multiplierDisplay.textContent = multiplier.toFixed(1) + 'x';

    frameId = requestAnimationFrame(gameLoop);
  }

  function endGame() {
    gameRunning = false;
    gameOver = true;
    cancelAnimationFrame(frameId);
    finalScoreSpan.textContent = score;
    gameOverOverlay.classList.remove('hidden');
    loadLeaderboard();
  }

  function resetGame() {
    tiles = [];
    score = 0;
    multiplier = 1.0;
    timeLeft = GAME_DURATION;
    gameRunning = false;
    gameOver = false;
    spawnTimer = 0;
    currentWord = '';
    selectedTiles = [];
    gameOverOverlay.classList.add('hidden');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    scoreDisplay.textContent = 0;
    timerDisplay.textContent = GAME_DURATION;
    multiplierDisplay.textContent = '1.0x';
  }

  function startGame() {
    titleScreen.style.display = 'none';
    resetGame();
    gameRunning = true;
    lastTimestamp = performance.now();
    frameId = requestAnimationFrame(gameLoop);
  }

  function handleCanvasClick(e) {
    if (!gameRunning || gameOver) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;

    // Find clicked tile
    const col = Math.floor((mouseX - BOARD_X) / TILE_SIZE);
    const row = Math.floor((mouseY - BOARD_Y) / TILE_SIZE);
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;

    const clicked = tiles.find(t => t.col === col && t.row === row && t.landed);
    if (!clicked) return;

    // Toggle selection
    if (clicked.selected) {
      clicked.selected = false;
      currentWord = currentWord.replace(clicked.letter, '');
      selectedTiles = selectedTiles.filter(t => t !== clicked);
    } else {
      // Must be adjacent to last selected tile or first selection
      if (selectedTiles.length === 0 ||
          (Math.abs(clicked.col - selectedTiles[selectedTiles.length-1].col) <= 1 &&
           Math.abs(clicked.row - selectedTiles[selectedTiles.length-1].row) <= 1)) {
        clicked.selected = true;
        currentWord += clicked.letter;
        selectedTiles.push(clicked);
      }
    }

    // Check if word is valid
    if (currentWord.length >= 2 && WORD_SET.has(currentWord)) {
      // Score the word
      const wordScore = currentWord.length * 10 * multiplier;
      score += wordScore;
      multiplier += 0.1;
      // Remove tiles
      for (let t of selectedTiles) {
        t.landed = false;
        t.falling = false;
        tiles = tiles.filter(tile => tile !== t);
      }
      currentWord = '';
      selectedTiles = [];
      // Shift remaining tiles down
      for (let col = 0; col < COLS; col++) {
        let colTiles = tiles.filter(t => t.col === col && t.landed).sort((a,b) => a.row - b.row);
        for (let i = 0; i < colTiles.length; i++) {
          colTiles[i].row = i;
        }
      }
    }
  }

  async function loadLeaderboard() {
    try {
      const res = await fetch('/api/leaderboard');
      const data = await res.json();
      leaderboardList.innerHTML = '';
      data.forEach(entry => {
        const li = document.createElement('li');
        li.textContent = `${entry.initials} – ${entry.score}`;
        leaderboardList.appendChild(li);
      });
    } catch (e) {
      leaderboardList.innerHTML = '<li>Could not load leaderboard</li>';
    }
  }

  async function submitScore() {
    const initials = initialsInput.value.trim().toUpperCase().slice(0, 3);
    if (!initials) return;
    try {
      await fetch('/api/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ initials, score })
      });
      loadLeaderboard();
    } catch (e) {
      console.error('Failed to submit score');
    }
  }

  // Event listeners
  canvas.addEventListener('click', handleCanvasClick);

  startBtn.addEventListener('click', startGame);

  restartBtn.addEventListener('click', () => {
    gameOverOverlay.classList.add('hidden');
    startGame();
  });

  submitBtn.addEventListener('click', submitScore);

  initialsInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submitScore();
  });

  // Keyboard controls (debug)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'r' || e.key === 'R') {
      if (gameOver) {
        gameOverOverlay.classList.add('hidden');
        startGame();
      }
    }
    if (e.key === ' ' || e.key === 'Enter') {
      if (!gameRunning && !gameOver && titleScreen.style.display !== 'none') {
        startGame();
      }
    }
  });

  // Initialize
  titleScreen.style.display = 'flex';
  resetGame();
  loadLeaderboard();
})();

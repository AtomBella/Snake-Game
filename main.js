(() => {
  const canvas = document.getElementById('board');
  const ctx = canvas.getContext('2d');

  const startBtn = document.getElementById('startBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const resetBtn = document.getElementById('resetBtn');
  const speedInput = document.getElementById('speedInput');
  const gridSelect = document.getElementById('gridSelect');
  const wallMode = document.getElementById('wallMode');
  const scoreEl = document.getElementById('score');
  const lengthEl = document.getElementById('length');
  const statusEl = document.getElementById('status');

  const state = {
    gridSize: 32,
    cellSize: 20,
    speedMs: 150,
    wallMode: 'solid',
    // snakes[0] is player
    snakes: [],
    coins: [],
    targetCoinCount: 10,
    score: 0,
    isRunning: false,
    isGameOver: false,
    timer: null
  };

  function setStatus(text) {
    statusEl.textContent = text;
  }

  function positionOccupied(x, y) {
    return state.snakes.some(s => s.isAlive && s.segments.some(seg => seg.x === x && seg.y === y));
  }

  function randomEmptyCell() {
    for (let tries = 0; tries < 1000; tries++) {
      const x = Math.floor(Math.random() * state.gridSize);
      const y = Math.floor(Math.random() * state.gridSize);
      if (!positionOccupied(x, y) && !state.coins.some(c => c.x === x && c.y === y)) {
        return { x, y };
      }
    }
    return { x: 0, y: 0 };
  }

  function ensureCoins() {
    while (state.coins.length < state.targetCoinCount) {
      state.coins.push(randomEmptyCell());
    }
  }

  function createSnake(start, dir, color, isAI) {
    return {
      segments: [start],
      direction: { ...dir },
      nextDirection: { ...dir },
      color,
      isAlive: true,
      isAI: Boolean(isAI)
    };
  }

  function spawnAISnakes(count) {
    const snakes = [];
    for (let i = 0; i < count; i++) {
      const pos = randomEmptyCell();
      const dirs = [
        { x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }
      ];
      const dir = dirs[Math.floor(Math.random() * dirs.length)];
      const hue = Math.floor(200 + Math.random() * 120); // blue-green range
      snakes.push(createSnake(pos, dir, `hsl(${hue} 70% 45%)`, true));
    }
    return snakes;
  }

  function resetGame() {
    const center = Math.floor(state.gridSize / 2);
    state.snakes = [
      // brighter neon player color
      createSnake({ x: center, y: center }, { x: 1, y: 0 }, 'hsl(140 90% 55%)', false),
      ...spawnAISnakes(3)
    ];
    state.coins = [];
    state.score = 0;
    state.isGameOver = false;
    scoreEl.textContent = '0';
    lengthEl.textContent = String(state.snakes[0].segments.length);
    ensureCoins();
    draw();
    setStatus('就绪');
  }

  function resizeGrid(newGrid) {
    state.gridSize = newGrid;
    state.cellSize = Math.floor(canvas.width / state.gridSize);
    resetGame();
  }

  function drawRoundRect(x, y, w, h, r, color) {
    ctx.fillStyle = color;
    const rr = Math.min(r, w / 2, h / 2);
    const x0 = x, y0 = y, x1 = x + w, y1 = y + h;
    ctx.beginPath();
    ctx.moveTo(x0 + rr, y0);
    ctx.lineTo(x1 - rr, y0);
    ctx.quadraticCurveTo(x1, y0, x1, y0 + rr);
    ctx.lineTo(x1, y1 - rr);
    ctx.quadraticCurveTo(x1, y1, x1 - rr, y1);
    ctx.lineTo(x0 + rr, y1);
    ctx.quadraticCurveTo(x0, y1, x0, y1 - rr);
    ctx.lineTo(x0, y0 + rr);
    ctx.quadraticCurveTo(x0, y0, x0 + rr, y0);
    ctx.closePath();
    ctx.fill();
  }

  function drawCircle(cx, cy, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawGrid() {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= state.gridSize; i++) {
      const p = i * state.cellSize + 0.5;
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(canvas.width, p);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, canvas.height);
      ctx.stroke();
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid();
    // coins
    for (const c of state.coins) {
      const x = c.x * state.cellSize + state.cellSize / 2;
      const y = c.y * state.cellSize + state.cellSize / 2;
      const r = state.cellSize * 0.35;
      drawCircle(x, y, r, '#f59e0b');
      drawCircle(x, y, r * 0.7, '#fbbf24');
      // shine
      drawCircle(x - r * 0.25, y - r * 0.25, r * 0.18, '#fde68a');
    }

    // snakes
    for (const snake of state.snakes) {
      if (!snake.isAlive) continue;
      for (let i = 0; i < snake.segments.length; i++) {
        const seg = snake.segments[i];
        const px = seg.x * state.cellSize;
        const py = seg.y * state.cellSize;
        const inset = 2;
        const radius = Math.floor(state.cellSize / 3);
        const color = i === 0 ? snake.color : lightenColor(snake.color, 8);
        drawRoundRect(
          px + inset,
          py + inset,
          state.cellSize - inset * 2,
          state.cellSize - inset * 2,
          radius,
          color
        );
        if (i === 0) {
          // eyes on head
          const eyeR = Math.max(2, Math.floor(state.cellSize * 0.08));
          const cx = px + state.cellSize / 2;
          const cy = py + state.cellSize / 2;
          const dx = snake.direction.x;
          const dy = snake.direction.y;
          const offset = state.cellSize * 0.18;
          const sideways = state.cellSize * 0.16;
          // two eyes depending on direction
          if (dx === 1 || dx === -1) {
            drawCircle(cx + dx * offset, cy - sideways, eyeR, '#0b1220');
            drawCircle(cx + dx * offset, cy + sideways, eyeR, '#0b1220');
          } else {
            drawCircle(cx - sideways, cy + dy * offset, eyeR, '#0b1220');
            drawCircle(cx + sideways, cy + dy * offset, eyeR, '#0b1220');
          }
        }
      }
    }
  }

  function step() {
    if (!state.isRunning || state.isGameOver) return;

    // 1) AI decide nextDirection
    for (let i = 0; i < state.snakes.length; i++) {
      const s = state.snakes[i];
      if (!s.isAlive) continue;
      if (s.isAI) decideAIMove(s);
      s.direction = s.nextDirection;
    }

    // 2) compute new heads
    const newHeads = state.snakes.map(s => {
      if (!s.isAlive) return null;
      const head = s.segments[0];
      let nx = head.x + s.direction.x;
      let ny = head.y + s.direction.y;
      if (state.wallMode === 'wrap') {
        nx = (nx + state.gridSize) % state.gridSize;
        ny = (ny + state.gridSize) % state.gridSize;
      }
      return { x: nx, y: ny };
    });

    // 3) collision checks (walls)
    for (let i = 0; i < state.snakes.length; i++) {
      const s = state.snakes[i];
      if (!s || !s.isAlive) continue;
      const nh = newHeads[i];
      if (!nh) continue;
      if (state.wallMode === 'solid') {
        if (nh.x < 0 || nh.x >= state.gridSize || nh.y < 0 || nh.y >= state.gridSize) {
          killSnake(i);
        }
      }
    }

    // 4) head to body collisions
    const occupied = new Map();
    for (let i = 0; i < state.snakes.length; i++) {
      const s = state.snakes[i];
      if (!s.isAlive) continue;
      for (let j = 0; j < s.segments.length; j++) {
        const seg = s.segments[j];
        const key = `${seg.x},${seg.y}`;
        if (!occupied.has(key)) occupied.set(key, []);
        occupied.get(key).push({ snakeIdx: i, partIdx: j });
      }
    }

    for (let i = 0; i < state.snakes.length; i++) {
      const s = state.snakes[i];
      if (!s.isAlive) continue;
      const nh = newHeads[i];
      if (!nh) continue;
      const key = `${nh.x},${nh.y}`;
      const hits = occupied.get(key);
      if (hits && hits.some(h => !(h.snakeIdx === i && h.partIdx === s.segments.length - 1))) {
        // allow moving into own last tail cell only if it will move away (classic rule)
        killSnake(i);
      }
    }

    // 5) head to head collisions
    const headMap = new Map();
    for (let i = 0; i < state.snakes.length; i++) {
      const s = state.snakes[i];
      if (!s.isAlive) continue;
      const nh = newHeads[i];
      if (!nh) continue;
      const key = `${nh.x},${nh.y}`;
      if (!headMap.has(key)) headMap.set(key, []);
      headMap.get(key).push(i);
    }
    for (const [_, arr] of headMap) {
      if (arr.length > 1) {
        for (const idx of arr) killSnake(idx);
      }
    }

    // 6) move snakes and handle coins
    for (let i = 0; i < state.snakes.length; i++) {
      const s = state.snakes[i];
      if (!s.isAlive) continue;
      const nh = newHeads[i];
      if (!nh) continue;
      s.segments.unshift(nh);

      const coinIdx = state.coins.findIndex(c => c.x === nh.x && c.y === nh.y);
      if (coinIdx >= 0) {
        state.coins.splice(coinIdx, 1);
        if (!s.isAI) {
          state.score += 10;
          scoreEl.textContent = String(state.score);
        }
        // grow (do not pop tail)
      } else {
        s.segments.pop();
      }
    }

    // 7) any death coins already dropped in killSnake
    ensureCoins();

    // update HUD
    const player = state.snakes[0];
    lengthEl.textContent = String(player.segments.length);
    if (!player.isAlive) {
      setStatus('你阵亡了');
    }

    // end if all snakes dead or player dead (keep others moving?)
    if (!player.isAlive) {
      state.isGameOver = true;
      state.isRunning = false;
      if (state.timer) clearInterval(state.timer);
    }

    draw();
  }

  function killSnake(index) {
    const s = state.snakes[index];
    if (!s || !s.isAlive) return;
    s.isAlive = false;
    // drop body as coins
    for (const seg of s.segments) {
      if (!state.coins.some(c => c.x === seg.x && c.y === seg.y)) {
        state.coins.push({ x: seg.x, y: seg.y });
      }
    }
  }

  function decideAIMove(snake) {
    // simple greedy towards nearest coin with random jitter
    const head = snake.segments[0];
    if (!head) return;
    let target = null;
    let best = Infinity;
    for (const c of state.coins) {
      const d = Math.abs(c.x - head.x) + Math.abs(c.y - head.y);
      if (d < best) { best = d; target = c; }
    }
    const options = [
      { x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }
    ];
    // prefer directions reducing distance to target
    let candidates = options.filter(o => !(o.x === -snake.direction.x && o.y === -snake.direction.y));
    if (target) {
      const before = Math.abs(target.x - head.x) + Math.abs(target.y - head.y);
      candidates = candidates.sort((a, b) => {
        const da = Math.abs(target.x - (head.x + a.x)) + Math.abs(target.y - (head.y + a.y));
        const db = Math.abs(target.x - (head.x + b.x)) + Math.abs(target.y - (head.y + b.y));
        return da - db;
      });
      // occasionally randomize
      if (Math.random() < 0.2) candidates.reverse();
    } else {
      candidates.sort(() => Math.random() - 0.5);
    }
    // pick first that doesn't immediately collide with wall or body
    for (const cand of candidates) {
      let nx = head.x + cand.x;
      let ny = head.y + cand.y;
      if (state.wallMode === 'wrap') {
        nx = (nx + state.gridSize) % state.gridSize;
        ny = (ny + state.gridSize) % state.gridSize;
      } else if (nx < 0 || nx >= state.gridSize || ny < 0 || ny >= state.gridSize) {
        continue;
      }
      const collide = positionOccupied(nx, ny);
      if (!collide) {
        snake.nextDirection = cand;
        return;
      }
    }
    // fallback keep direction if nothing safe
    snake.nextDirection = snake.direction;
  }

  function loop() {
    if (state.timer) clearInterval(state.timer);
    state.timer = setInterval(step, state.speedMs);
  }

  function start() {
    if (state.isGameOver) resetGame();
    state.isRunning = true;
    setStatus('进行中');
    loop();
  }

  function pause() {
    state.isRunning = false;
    if (state.timer) clearInterval(state.timer);
    setStatus('已暂停');
  }

  function gameOver() {
    state.isGameOver = true;
    state.isRunning = false;
    if (state.timer) clearInterval(state.timer);
    setStatus('游戏结束');
  }

  function handleKey(e) {
    const key = e.key.toLowerCase();
    const map = {
      arrowup: { x: 0, y: -1 }, w: { x: 0, y: -1 },
      arrowdown: { x: 0, y: 1 }, s: { x: 0, y: 1 },
      arrowleft: { x: -1, y: 0 }, a: { x: -1, y: 0 },
      arrowright: { x: 1, y: 0 }, d: { x: 1, y: 0 }
    };
    const next = map[key];
    if (!next) return;
    // Avoid page scroll or input value change stealing arrows
    if (['arrowup','arrowdown','arrowleft','arrowright'].includes(key)) {
      e.preventDefault();
    }
    const player = state.snakes[0];
    if (!player || !player.isAlive) return;
    // prevent reverse
    if (next.x === -player.direction.x && next.y === -player.direction.y) return;
    player.nextDirection = next;
    // auto start/resume on first direction input
    if (!state.isRunning) {
      if (state.isGameOver) resetGame();
      start();
    }
  }

  function hookUI() {
    startBtn.addEventListener('click', start);
    pauseBtn.addEventListener('click', pause);
    resetBtn.addEventListener('click', () => { resetGame(); draw(); });
    speedInput.addEventListener('change', () => {
      const v = Number(speedInput.value);
      state.speedMs = Math.min(1000, Math.max(50, v || 150));
      if (state.isRunning) loop();
    });
    gridSelect.addEventListener('change', () => {
      resizeGrid(Number(gridSelect.value));
    });
    wallMode.addEventListener('change', () => {
      state.wallMode = wallMode.value;
    });

    document.addEventListener('keydown', handleKey, { passive: false });

    document.querySelectorAll('.touch button').forEach(btn => {
      btn.addEventListener('click', () => {
        const dir = btn.getAttribute('data-dir');
        const map = {
          up: { x: 0, y: -1 },
          down: { x: 0, y: 1 },
          left: { x: -1, y: 0 },
          right: { x: 1, y: 0 }
        };
        const next = map[dir];
        if (!next) return;
        const player = state.snakes[0];
        if (next.x === -player.direction.x && next.y === -player.direction.y) return;
        player.nextDirection = next;
        if (!state.isRunning) {
          if (state.isGameOver) resetGame();
          start();
        }
      });
    });
  }

  function init() {
    // canvas square based on width; keep style.css sizing
    canvas.width = 640;
    canvas.height = 640;
    state.gridSize = Number(gridSelect.value);
    state.speedMs = Number(speedInput.value);
    state.wallMode = wallMode.value;
    state.cellSize = Math.floor(canvas.width / state.gridSize);
    resetGame();
    hookUI();
    draw();
  }

  // color helper
  function lightenColor(hsl, by) {
    // hsl like: hsl(h s% l%)
    const m = hsl.match(/hsl\(([^)]+)\)/);
    if (!m) return hsl;
    const parts = m[1].split(/\s+/);
    if (parts.length < 3) return hsl;
    const h = parts[0];
    const s = parts[1];
    const l = parseInt(parts[2].replace('%',''), 10);
    const nl = Math.min(90, l + by);
    return `hsl(${h} ${s} ${nl}%)`;
  }

  init();
})();



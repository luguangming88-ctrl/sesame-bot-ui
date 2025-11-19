// 芝麻交易所策略机器人前端原型（仅模拟数据）
(function () {
  const $ = (id) => document.getElementById(id);

  const state = {
    connected: false,
    running: false,
    paper: true,
    equity: Array.from({ length: 60 }, (_, i) => 10000 + i * 5),
    trades: [],
    positions: [],
    orders: [],
    timer: null,
  };

  // UI 绑定
  function bindEvents() {
    $('connect-btn').addEventListener('click', connect);
    $('start-btn').addEventListener('click', start);
    $('stop-btn').addEventListener('click', stop);
    $('paper-toggle').addEventListener('change', (e) => {
      state.paper = e.target.checked; log(`模拟交易：${state.paper ? '开启' : '关闭'}`);
    });
    $('clear-log').addEventListener('click', () => { $('log').textContent = ''; });

    // Tabs 切换
    document.querySelectorAll('.tab').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        const target = btn.dataset.tab;
        document.getElementById(target).classList.add('active');
      });
    });

    // 根据策略展示参数
    const paramsBox = $('strategy-params');
    function renderParams() {
      const v = $('strategy').value;
      if (v === 'ma') {
        paramsBox.innerHTML = `
          <label>快线周期<input id="ma-fast" type="number" value="9" /></label>
          <label>慢线周期<input id="ma-slow" type="number" value="21" /></label>
        `;
      } else if (v === 'rsi') {
        paramsBox.innerHTML = `
          <label>RSI 周期<input id="rsi-period" type="number" value="14" /></label>
          <label>超卖阈值<input id="rsi-low" type="number" value="30" /></label>
          <label>超买阈值<input id="rsi-high" type="number" value="70" /></label>
        `;
      } else {
        paramsBox.innerHTML = `
          <label>突破灵敏度<input id="break-sense" type="number" value="1.2" step="0.1" /></label>
          <label>回撤确认（根）<input id="break-ret" type="number" value="2" /></label>
        `;
      }
    }
    $('strategy').addEventListener('change', renderParams);
    renderParams();
  }

  // 连接（模拟）
  function connect() {
    const key = $('api-key').value.trim();
    const sec = $('api-secret').value.trim();
    if (!key || !sec) { alert('请填写 API Key 与 Secret'); return; }
    state.connected = true;
    $('conn-status').textContent = '已连接 (模拟)';
    $('conn-status').style.background = '#153a2f';
    $('conn-status').style.color = '#19c37d';
    log('芝麻交易所连接成功（前端模拟）。后端接入 API 后自动切换真实连接。');
  }

  function start() {
    if (!state.connected) { alert('请先连接芝麻交易所'); return; }
    if (state.running) return;
    state.running = true;
    $('start-btn').disabled = true;
    $('stop-btn').disabled = false;
    log('策略已启动。');
    state.timer = setInterval(tick, 1500);
    drawEquity();
  }

  function stop() {
    if (!state.running) return;
    state.running = false;
    $('start-btn').disabled = false;
    $('stop-btn').disabled = true;
    clearInterval(state.timer);
    log('策略已停止。');
  }

  // 模拟一次策略运行：生成订单、成交、持仓与资金曲线
  function tick() {
    const dir = Math.random() > 0.5 ? '买入' : '卖出';
    const price = +(20000 + Math.random() * 1000).toFixed(2);
    const qty = +((Math.random() * 0.02) + 0.005).toFixed(4);
    const t = new Date().toLocaleTimeString();

    const order = { time: t, type: '市价', side: dir, price, status: '成交' };
    state.orders.unshift(order);
    renderOrders();

    const trade = { time: t, side: dir, price, qty };
    state.trades.unshift(trade);
    renderTrades();

    // 更新持仓（简单随机）
    const sign = dir === '买入' ? 1 : -1;
    const pos = { symbol: $('symbol').value, side: dir, qty, avg: price, pnl: +(sign * Math.random() * 15 - 5).toFixed(2) };
    state.positions = [pos];
    renderPositions();

    // 资金曲线随机波动
    const last = state.equity[state.equity.length - 1];
    const next = last + (Math.random() - 0.45) * 30;
    state.equity.push(next);
    if (state.equity.length > 120) state.equity.shift();
    drawEquity();

    log(`${t} 触发${dir}，价格 ${price}，数量 ${qty}`);
  }

  function renderTrades() {
    const tbody = document.querySelector('#trades tbody');
    tbody.innerHTML = state.trades.slice(0, 15).map(t => `
      <tr><td>${t.time}</td><td>${t.side}</td><td>${t.price}</td><td>${t.qty}</td></tr>
    `).join('');
  }

  function renderPositions() {
    const tbody = document.querySelector('#pos-table tbody');
    tbody.innerHTML = state.positions.map(p => `
      <tr><td>${p.symbol}</td><td>${p.side}</td><td>${p.qty}</td><td>${p.avg}</td><td>${p.pnl}</td></tr>
    `).join('');
  }

  function renderOrders() {
    const tbody = document.querySelector('#ord-table tbody');
    tbody.innerHTML = state.orders.slice(0, 20).map(o => `
      <tr><td>${o.time}</td><td>${o.type}</td><td>${o.side}</td><td>${o.price}</td><td>${o.status}</td></tr>
    `).join('');
  }

  function drawEquity() {
    const canvas = $('equity-chart');
    const ctx = canvas.getContext('2d');
    const w = canvas.width = canvas.clientWidth;
    const h = canvas.height = 160;
    ctx.clearRect(0, 0, w, h);
    const min = Math.min(...state.equity);
    const max = Math.max(...state.equity);
    const range = Math.max(1, max - min);
    ctx.strokeStyle = '#4fa3ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    state.equity.forEach((v, i) => {
      const x = (i / (state.equity.length - 1)) * w;
      const y = h - ((v - min) / range) * h;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  function log(msg) {
    const box = $('log');
    box.textContent += msg + '\n';
    box.scrollTop = box.scrollHeight;
  }

  // 初始化
  bindEvents();
  drawEquity();
})();
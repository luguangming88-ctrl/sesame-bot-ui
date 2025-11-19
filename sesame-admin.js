// 芝麻交易所 API 授权 管理页（前端原型 & 模拟数据）
(function(){
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const accounts = [
    { id: 1, type: '子账号', name: 'lusheng02', key: '570a****eb10', secret: '7B13****82E6', pass: 'L,g,****0855', live: true, enabled: true },
    { id: 2, type: '主账号', name: 'lu1',       key: '29b8****5f7a', secret: '8310****6940', pass: 'L,g,****0855', live: true, enabled: false },
    { id: 3, type: '子账号', name: 'luchao3',   key: '4061****qb42', secret: '75EE****FB7A', pass: 'L,g,****0855', live: false, enabled: false },
    { id: 4, type: '子账号', name: 'ctluguangming', key: '8b2b****ebab', secret: '8485****D138', pass: 'L,g,****0855', live: true, enabled: true },
  ];

  function mask(s){ if(!s) return ''; if(s.length<=6) return s; return s.slice(0,4)+'****'+s.slice(-4); }

  function render(){
    const tbody = $('#api-table tbody');
    tbody.innerHTML = accounts.map(a => `
      <tr data-id="${a.id}">
        <td>${a.type}</td>
        <td>${a.name}</td>
        <td class="mono">${a.key}</td>
        <td class="mono">${a.secret}</td>
        <td>${a.pass}</td>
        <td>
          <span class="pill">${a.live ? '实盘' : '模拟'}</span>
          <button class="small toggle-live">切换</button>
        </td>
        <td>
          <label class="switch">
            <input type="checkbox" ${a.enabled ? 'checked' : ''} />
            <span class="knob"></span>
          </label>
        </td>
        <td class="ops">
          <button class="edit">编辑</button>
          <button class="del">删除</button>
        </td>
      </tr>
    `).join('');

    // 绑定行内事件
    $$('#api-table .toggle-live').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = +btn.closest('tr').dataset.id;
        const a = accounts.find(x=>x.id===id);
        a.live = !a.live; render();
      });
    });
    $$('#api-table .switch input').forEach(inp => {
      inp.addEventListener('change', () => {
        const id = +inp.closest('tr').dataset.id;
        const a = accounts.find(x=>x.id===id);
        a.enabled = inp.checked;
      });
    });
    $$('#api-table .edit').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = +btn.closest('tr').dataset.id;
        const a = accounts.find(x=>x.id===id);
        const name = prompt('账户名称', a.name);
        if(name) a.name = name;
        const key = prompt('API Key(显示值会自动打码)', a.key);
        if(key) a.key = key;
        const sec = prompt('API Secret(显示值会自动打码)', a.secret);
        if(sec) a.secret = sec;
        const pass = prompt('Passphrase', a.pass);
        if(pass) a.pass = pass;
        render();
      });
    });
    $$('#api-table .del').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = +btn.closest('tr').dataset.id;
        const i = accounts.findIndex(x=>x.id===id);
        if(i>=0){
          if(confirm('确认删除该 API 记录？')){ accounts.splice(i,1); render(); }
        }
      });
    });
  }

  // 工具栏
  $('#btn-test').addEventListener('click', () => {
    // 模拟逐条测试连接与状态更新
    accounts.forEach(a => { a.enabled = true; });
    alert('测试连接完成：全部账户模拟连接成功。');
    render();
  });
  $('#btn-refresh').addEventListener('click', render);
  $('#btn-add').addEventListener('click', () => {
    $('#add-form').classList.remove('hidden');
  });
  $('#f-cancel').addEventListener('click', () => {
    $('#add-form').classList.add('hidden');
  });
  $('#f-save').addEventListener('click', () => {
    const type = $('#f-type').value.trim();
    const name = $('#f-name').value.trim();
    const key = $('#f-key').value.trim();
    const sec = $('#f-secret').value.trim();
    const pass = $('#f-pass').value.trim();
    if(!type || !name || !key || !sec){ alert('请填写完整信息'); return; }
    const id = (accounts.at(-1)?.id || 0) + 1;
    accounts.push({ id, type, name, key: mask(key), secret: mask(sec), pass, live: false, enabled: false });
    $('#add-form').classList.add('hidden');
    $('#f-name').value = ''; $('#f-key').value=''; $('#f-secret').value=''; $('#f-pass').value='';
    render();
  });

  // 导航按钮（预留）
  $$('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.nav-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      // 此处可切换到策略管理视图（原型暂未实现）
    });
  });

  render();
})();
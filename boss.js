// 简单的本地存储+渲染
const form = document.getElementById('orderForm');
const tbody = document.querySelector('#ordersTable tbody');

const STORAGE_KEY = 'huhang_orders_v1';

function loadOrders(){
  try{
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  }catch(e){
    return [];
  }
}

function saveOrders(list){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function ts(){
  const d = new Date();
  const pad = n => String(n).padStart(2,'0');
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function render(){
  const orders = loadOrders();
  tbody.innerHTML = '';
  orders.forEach((o, idx)=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${o.client}</td>
      <td>${o.type}</td>
      <td>${o.rounds}</td>
      <td>${o.notes||''}</td>
      <td><span class="status ${o.status}">${o.statusLabel}</span></td>
      <td>${o.player||''}</td>
      <td>${o.time}</td>
      <td class="actions">
        <button data-act="assign" data-i="${idx}">指派</button>
        <button data-act="progress" data-i="${idx}">状态</button>
        <button data-act="delete" data-i="${idx}">删除</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function statusLabel(s){
  return s==='todo'?'待处理':(s==='doing'?'进行中':'已完成');
}

form.addEventListener('submit', (e)=>{
  e.preventDefault();
  const client = document.getElementById('clientName').value.trim();
  const type = document.getElementById('serviceType').value;
  const rounds = document.getElementById('rounds').valueAsNumber || 1;
  const notes = document.getElementById('notes').value.trim();

  if(!client || !type) return alert('请填写完整.');

  const orders = loadOrders();
  orders.unshift({
    client, type, rounds, notes,
    status: 'todo',
    statusLabel: statusLabel('todo'),
    player: '',
    time: ts()
  });
  saveOrders(orders);
  form.reset();
  render();
});

tbody.addEventListener('click', (e)=>{
  const btn = e.target.closest('button');
  if(!btn) return;
  const i = Number(btn.dataset.i);
  const act = btn.dataset.act;
  const orders = loadOrders();
  const item = orders[i];
  if(!item) return;

  if(act==='assign'){
    const name = prompt('输入要指派的打手昵称/ID：', item.player || '');
    if(name!==null){
      item.player = name.trim();
      saveOrders(orders);
      render();
    }
  }else if(act==='progress'){
    const next = { 'todo':'doing', 'doing':'done', 'done':'todo' }[item.status] || 'todo';
    item.status = next;
    item.statusLabel = statusLabel(next);
    saveOrders(orders);
    render();
  }else if(act==='delete'){
    if(confirm('确认删除该订单？')){
      orders.splice(i,1);
      saveOrders(orders);
      render();
    }
  }
});

render();

// Referencias DOM
const navItems = document.querySelectorAll('.sidebar nav ul li');
const headerTitle = document.getElementById('header-title');
const contentArea = document.getElementById('content-area');
const logoutBtn = document.getElementById('logout-btn'); // Botón de Cerrar Sesión

// Contenido por módulo
let salesChartInstance = null;

const contentByModule = {
  dashboard: 'dashboard',
  orders: 'orders',
  clients: 'clients',
  products: 'products',
  users: 'users'
};

// --------------------- DATOS INICIALES --------------------- //

// Traer datos de localStorage o inicializar
let orders = JSON.parse(localStorage.getItem('orders')) || [
  {id:1, cliente:'Ana', producto:'Desayuno Plus', estado:'Pendiente'},
  {id:2, cliente:'Luis', producto:'Flores Aromáticas', estado:'Pendiente'},
  {id:3, cliente:'María', producto:'Anchetas de Dulces', estado:'Pendiente'}
];

let clients = JSON.parse(localStorage.getItem('clients')) || ['Ana','Luis','María'];

let products = JSON.parse(localStorage.getItem('products')) || [
  {name:'Desayuno Plus', price:68000},
  {name:'Anchetas de Dulces', price:48000},
  {name:'Desayuno Mega Especial', price:118000},
  {name:'Desayuno Premium', price:89000},
  {name:'Recordatorio Matrimonio', price:9500},
  {name:'Flores Aromáticas', price:9500},
  {name:'Recordatorio Bautizo / Primera comunión', price:8500},
  {name:'Vela de lavanda', price:38000},
  {name:'Retablo Clásico', price:48000},
  {name:'Retablo con imagen', price:48000},
  {name:'Retablo Múltiple', price:48000},
  {name:'Retablo Temático', price:48000},
];

let users = JSON.parse(localStorage.getItem('users')) || ['admin'];

// --------------------- FUNCIONES --------------------- //

function changeModule(module) {
  navItems.forEach(item => item.classList.remove('active'));
  const clickedItem = Array.from(navItems).find(i => i.dataset.module === module);
  if (clickedItem) clickedItem.classList.add('active');

  headerTitle.textContent = clickedItem ? clickedItem.textContent : 'Panel Admin';
  contentArea.innerHTML = '';

  switch(module){
    case 'dashboard':
      renderDashboard();
      break;
    case 'orders':
      renderOrders();
      break;
    case 'clients':
      renderClients();
      break;
    case 'products':
      renderProducts();
      break;
    case 'users':
      renderUsers();
      break;
    default:
      contentArea.innerHTML = '<p>Módulo no disponible.</p>';
  }
}

// --------------------- MÓDULOS --------------------- //

function renderDashboard(){
  contentArea.innerHTML = `<h2>Dashboard</h2>
    <p>Aquí podrás ver las estadísticas y gráficos principales de ventas.</p>
    <canvas id="salesChart"></canvas>
    <h3>Detalle de Ventas</h3>
    <table id="sales-table" border="1" style="width:100%;border-collapse:collapse;">
      <thead><tr><th>Mes</th><th>Ventas ($)</th></tr></thead>
      <tbody></tbody>
    </table>`;

  setTimeout(()=>{
    const ctx = document.getElementById('salesChart').getContext('2d');
    if(salesChartInstance) salesChartInstance.destroy();

    const months = ['Enero','Febrero','Marzo','Abril','Mayo','Junio'];
    const sales = months.map(()=>Math.floor(Math.random()*3000+500) * 1000);

    // Gráfica
    salesChartInstance = new Chart(ctx,{
      type:'line',
      data:{
        labels: months,
        datasets:[{
          label:'Ventas ($)',
          data: sales,
          fill:true,
          backgroundColor:'rgba(148, 107, 211, 0.2)',
          borderColor:'#946bd3',
          borderWidth:2,
          tension:0.3,
          pointBackgroundColor:'#946bd3',
        }]
      },
      options:{responsive:true, scales:{y:{beginAtZero:true, ticks:{callback:v=>`$${v.toLocaleString('es-CO')}`}}}}
    });

    // Tabla de ventas
    const tbody = document.querySelector('#sales-table tbody');
    tbody.innerHTML = '';
    let total = 0;
    sales.forEach((v,i)=>{
      total += v;
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${months[i]}</td><td>$${v.toLocaleString('es-CO')}</td>`;
      tbody.appendChild(tr);
    });
    const avg = Math.round(total / sales.length);
    const footerTr = document.createElement('tr');
    footerTr.innerHTML = `<td><strong>Total:</strong></td><td><strong>$${total.toLocaleString('es-CO')}</strong></td>`;
    tbody.appendChild(footerTr);
    const avgTr = document.createElement('tr');
    avgTr.innerHTML = `<td><strong>Promedio:</strong></td><td><strong>$${avg.toLocaleString('es-CO')}</strong></td>`;
    tbody.appendChild(avgTr);

    // Botón actualizar ventas
    if(!document.getElementById('update-sales')){
      const btn = document.createElement('button');
      btn.id='update-sales';
      btn.textContent='Actualizar Ventas';
      btn.style.marginTop='10px';
      btn.onclick = ()=>changeModule('dashboard');
      contentArea.appendChild(btn);
    }
  },100);
}

function renderOrders(){
  contentArea.innerHTML = `<h2>Gestión de Pedidos</h2>
    <table id="orders-table" border="1" style="width:100%;border-collapse:collapse;">
      <thead><tr><th>ID</th><th>Cliente</th><th>Producto</th><th>Estado</th><th>Acción</th></tr></thead>
      <tbody></tbody>
    </table>`;
  const tbody = document.querySelector('#orders-table tbody');

  orders.forEach(o => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${o.id}</td><td>${o.cliente}</td><td>${o.producto}</td>
                    <td class="status">${o.estado}</td>
                    <td><button class="mark-delivered">Entregado</button></td>`;
    tbody.appendChild(tr);
  });

  tbody.addEventListener('click', e => {
    if(e.target.classList.contains('mark-delivered')){
      const row = e.target.closest('tr');
      row.querySelector('.status').textContent = 'Entregado';
      e.target.disabled = true;
      e.target.textContent = '✔';
      localStorage.setItem('orders', JSON.stringify(orders));
    }
  });
}

function renderClients(){
  contentArea.innerHTML = `<h2>Clientes</h2><ul id="client-list"></ul>
    <button id="add-client">Agregar Cliente</button>`;
  const clientList = document.getElementById('client-list');
  clients.forEach(c=>clientList.innerHTML+=`<li>${c}</li>`);

  document.getElementById('add-client').addEventListener('click', ()=>{
    const name = prompt('Nombre del nuevo cliente:');
    if(name){
      clients.push(name);
      localStorage.setItem('clients', JSON.stringify(clients));
      clientList.innerHTML += `<li>${name}</li>`;
    }
  });
}

function renderProducts(){
  contentArea.innerHTML = `<h2>Productos</h2><ul id="product-list"></ul>
    <button id="add-product">Agregar Producto</button>`;
  const productList = document.getElementById('product-list');
  products.forEach(p=>productList.innerHTML+=`<li>${p.name} - $${p.price.toLocaleString('es-CO')} <button class="del-prod">❌</button></li>`);

  productList.addEventListener('click', e=>{
    if(e.target.classList.contains('del-prod')){
      const li = e.target.closest('li');
      const name = li.textContent.split(' - ')[0];
      products = products.filter(p=>p.name!==name);
      localStorage.setItem('products', JSON.stringify(products));
      li.remove();
    }
  });

  document.getElementById('add-product').addEventListener('click', ()=>{
    const name = prompt('Nombre del producto:');
    const price = prompt('Precio del producto:');
    if(name && price && !isNaN(price)){
      products.push({name, price:Number(price)});
      localStorage.setItem('products', JSON.stringify(products));
      productList.innerHTML += `<li>${name} - $${Number(price).toLocaleString('es-CO')} <button class="del-prod">❌</button></li>`;
    }
  });
}

function renderUsers(){
  contentArea.innerHTML = `<h2>Usuarios</h2><ul id="user-list"></ul>
    <button id="add-user">Agregar Usuario</button>`;
  const userList = document.getElementById('user-list');
  users.forEach(u=>userList.innerHTML+=`<li>${u} <button class="del-user">❌</button></li>`);

  userList.addEventListener('click', e=>{
    if(e.target.classList.contains('del-user')){
      const li = e.target.closest('li');
      const name = li.textContent.split(' ')[0];
      users = users.filter(u=>u!==name);
      localStorage.setItem('users', JSON.stringify(users));
      li.remove();
    }
  });

  document.getElementById('add-user').addEventListener('click', ()=>{
    const name = prompt('Nombre del nuevo usuario:');
    if(name){
      users.push(name);
      localStorage.setItem('users', JSON.stringify(users));
      userList.innerHTML += `<li>${name} <button class="del-user">❌</button></li>`;
    }
  });
}

// --------------------- INICIALIZACIÓN --------------------- //

window.addEventListener('DOMContentLoaded', ()=>{
  changeModule('dashboard');

  // Botón Cerrar sesión: vuelve al index.html
  if(logoutBtn){
    logoutBtn.textContent='Salir';
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('session');
      localStorage.removeItem('currentUser');
      window.location.href='index.html';
    });
  }
});

//--------- VERIFICACIÓN DE SESIÓN ---------//
const session = JSON.parse(localStorage.getItem('session'));
if(!session || !session.loggedIn){
  window.location.href = 'index.html';
}


// --------------------- EVENTOS DE MENÚ --------------------- //

navItems.forEach(item=>{
  item.addEventListener('click', ()=>changeModule(item.dataset.module));
});


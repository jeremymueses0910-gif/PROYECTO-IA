const URL_JSON="https://raw.githubusercontent.com/JUANCITOPENA/Pagina_Vehiculos_Ventas/refs/heads/main/vehiculos.json";

let vehiclesData=[];
let cart=[];
let selectedVehicle=null;

document.addEventListener("DOMContentLoaded",()=>{

loadVehicles();

document.getElementById("searchInput")
.addEventListener("input",filterVehicles);

document.getElementById("processPaymentBtn")
.addEventListener("click",processPayment);

});

/* CARGAR VEHICULOS */

async function loadVehicles(){

const response=await fetch(URL_JSON);
vehiclesData=await response.json();

displayVehicles(vehiclesData);
document.getElementById("loadingSpinner").style.display="none";
}

/* MOSTRAR */

function displayVehicles(data){

const container=document.getElementById("productsContainer");
container.innerHTML="";

data.forEach(vehicle=>{

container.innerHTML+=`
<div class="col-md-4 mb-4">
<div class="card">

<img src="${vehicle.imagen}">

<div class="card-body">

<h5>${vehicle.marca} ${vehicle.modelo}</h5>
<p>$${Number(vehicle.precio_venta).toLocaleString()}</p>

<button class="btn btn-primary addToCartBtn" data-codigo="${vehicle.codigo}">
Añadir
</button>

</div>
</div>
</div>
`;

});

addListeners();
}

/* FILTRO */

function filterVehicles(){

const t=document.getElementById("searchInput").value.toLowerCase();

displayVehicles(
vehiclesData.filter(v=>
v.marca.toLowerCase().includes(t)||
v.modelo.toLowerCase().includes(t)
)
);

}

/* LISTENERS */

function addListeners(){

document.querySelectorAll(".addToCartBtn").forEach(btn=>{

btn.addEventListener("click",()=>{

const code=parseInt(btn.dataset.codigo);

selectedVehicle=vehiclesData.find(v=>v.codigo==code);

new bootstrap.Modal(document.getElementById("quantityModal")).show();

});

});

document.getElementById("addToCartBtn").onclick=()=>{

addItemToCart(selectedVehicle,
parseInt(document.getElementById("quantityInput").value));

};
}

/* CARRITO */

function addItemToCart(vehicle,quantity){

cart.push({
...vehicle,
quantity
});

updateCartUI();
}

function updateCartUI(){

let total=0;

const container=document.getElementById("cartItems");
container.innerHTML="";

cart.forEach(item=>{

const subtotal=item.precio_venta*item.quantity;
total+=subtotal;

container.innerHTML+=`
<p>${item.marca} ${item.modelo} x ${item.quantity}</p>
`;

});

document.getElementById("cartTotal").textContent=total.toLocaleString();
document.getElementById("cartCount").textContent=cart.length;
}

/* PAGO */

async function processPayment(){

const name=document.getElementById("clientName").value;
const email=document.getElementById("clientEmail").value;

const card=document.getElementById("cardNumber").value;
const expiry=document.getElementById("cardExpiry").value;
const cvv=document.getElementById("cardCVV").value;

if(!name || !email || !card){
alert("Complete datos");
return;
}

/* CONFIDENCIAL */

const maskedCard="**** **** **** "+card.slice(-4);
const maskedCVV="***";

await generateInvoice(name,email,maskedCard,expiry,maskedCVV);

alert("Pago exitoso");

cart=[];
updateCartUI();

}

/* CONVERTIR IMAGEN */

function loadImage(url){

return new Promise(resolve=>{

const img=new Image();
img.crossOrigin="Anonymous";

img.onload=function(){

const canvas=document.createElement("canvas");
canvas.width=this.width;
canvas.height=this.height;

const ctx=canvas.getContext("2d");
ctx.drawImage(this,0,0);

resolve(canvas.toDataURL("image/jpeg"));
};

img.src=url;

});

}

/* GENERAR PDF */

async function generateInvoice(name,email,card,expiry,cvv){

const {jsPDF}=window.jspdf;
const doc=new jsPDF();

doc.text("FACTURA D MUESSES AUTO DEALER",20,20);

doc.text("Cliente: "+name,20,30);
doc.text("Email: "+email,20,38);

doc.text("Tarjeta: "+card,20,48);
doc.text("Expira: "+expiry,20,56);
doc.text("CVV: "+cvv,20,64);

let y=80;
let total=0;

for(const item of cart){

const subtotal=item.precio_venta*item.quantity;
total+=subtotal;

doc.text(
item.marca+" "+item.modelo+" x"+item.quantity,
20,y
);

const imgBase64=await loadImage(item.imagen);
doc.addImage(imgBase64,"JPEG",120,y-10,60,40);

y+=50;
}

doc.text("TOTAL: $"+total.toLocaleString(),20,y+10);

doc.save("Factura_D Mueses Auto Dealer.pdf");
}
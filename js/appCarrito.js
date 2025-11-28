const listProducts = document.querySelector('#productos');
const contentProducts = document.querySelector('#contentProducts');
const vaciarCarrito = document.querySelector('#vaciarCarrito');

let productsArray = [];

document.addEventListener('DOMContentLoaded', function() {
    eventListeners()
    
});

function eventListeners() {
    listProducts.addEventListener('click', getDataElelmets);
    vaciarCarrito.addEventListener('click', () => {
        productsArray = [];
        productsHtml();
        updateCartCount();
        updateTotal();
        showAlert('Carrito vaciado', 'success');
    });

    //obtener productos del localStorage
    const loadProducts = localStorage.getItem('products');
    if(loadProducts) {
        productsArray = JSON.parse(loadProducts);
        productsHtml();
        updateCartCount();
        updateTotal();
    } else {
        productsArray = [];
    }
}

function updateCartCount() {
    const cartCount = document.querySelector('#cartCount');
    cartCount.textContent = productsArray.length;
}

function updateTotal () {
    const total = document.querySelector('#total');
    let totalProduct = productsArray.reduce((total, prod) => total + (prod.price * prod.cantidad), 0);
    total.textContent = `$${totalProduct.toFixed(3)}`;
}

function getDataElelmets(e) {
    const button = e.target.closest('.btn-agregar');
    if(!button) return;

    const elementHtml = button.closest('.producto');
    if(!elementHtml) return;

    selectData(elementHtml, button);
    }


function selectData(prod) {
    const productObj = {
        img: prod.querySelector('img').src,
        title: prod.querySelector('h3').textContent,
        price: parseInt(prod.querySelector('.precio').textContent.replace('$','')),
        id: parseInt(prod.querySelector('.btn-agregar').dataset.id || prod.getAttribute('data-id') || ""),
        cantidad: 1
    }

    const existe = productsArray.some( prod => prod.id === productObj.id );
    if(existe) {
        showAlert('El producto ya está en el carrito', 'error');
        return;
    }

    productsArray = [...productsArray, productObj];
    showAlert('Producto agregado al carrito', 'success');
    productsHtml();
    updateCartCount();
    updateTotal();
}

function productsHtml() {
    cleanHtml();
    productsArray.forEach( prod => {
        const {img, title, price, cantidad, id} = prod;

        const tr = document.createElement('tr');

        const tdImg = document.createElement('td');
        const prodImg = document.createElement('img');
        prodImg.src = img;
        prodImg.alt = 'imagen producto';
        tdImg.appendChild(prodImg); 

        const tdTitle = document.createElement('td');
        const prodTitle = document.createElement('p'); 
        prodTitle.textContent = title;
        tdTitle.appendChild(prodTitle); 

        const tdPrice = document.createElement('td');
        const prodPrice = document.createElement('p'); 
        prodPrice.textContent = `$${(price*cantidad).toFixed(3)}`;
        tdPrice.appendChild(prodPrice);

        const tdCant = document.createElement('td');
        const prodCant = document.createElement('input');
        prodCant.type = 'number';
        prodCant.min = '1';
        prodCant.value = cantidad;
        prodCant.dataset.id = id;
        prodCant.oninput = updateCantidad;
        tdCant.appendChild(prodCant); 
        
        const tdDelete = document.createElement('td');
        const prodDelete = document.createElement('button');
        prodDelete.type = 'button';
        prodDelete.textContent = 'X';
        prodDelete.onclick = () => destroyProduct(id);
        tdDelete.appendChild(prodDelete);

        tr.append(tdImg, tdTitle, tdPrice, tdCant, tdDelete); 

        contentProducts.appendChild(tr);

    });

    saveLocalStorage();
}

//guardar en localStorage
function saveLocalStorage() {
    localStorage.setItem('products', JSON.stringify(productsArray));
}

function updateCantidad(e) {
    const newCantidad = parseInt(e.target.value, 10);
    const idProd = parseInt(e.target.dataset.id, 10); 

    const product = productsArray.find( prod => prod.id === idProd );
    if(product && newCantidad > 0) {
        product.cantidad = newCantidad;
    }
    productsHtml();
    updateTotal();
    
    saveLocalStorage();
}

function destroyProduct(idProd) {
    productsArray = productsArray.filter( prod => prod.id !== idProd );
    showAlert('Producto eliminado del carrito', 'success');
    productsHtml();
    updateCartCount();
    updateTotal();

    saveLocalStorage();
    
}

function cleanHtml() {
    contentProducts.innerHTML = '';
}

function showAlert(message, type) {
    // Evitar alertas repetidas
    const nonRepeatAlert = document.querySelector('.alert');
    if(nonRepeatAlert){
        nonRepeatAlert.remove();
    } 

    const div = document.createElement('div');
    div.classList.add('alert', type);
    div.textContent = message; 

    document.body.appendChild(div); 
    setTimeout(() =>div.remove(), 3000); 
}


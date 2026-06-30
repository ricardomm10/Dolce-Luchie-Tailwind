// Oculta el encabezado en celular al bajar y lo muestra de nuevo al subir.
const header = document.querySelector(".site-header");
let lastScrollY = window.scrollY;

window.addEventListener("scroll", () => {
    const isMobile = window.matchMedia("(max-width: 640px)").matches;
    const currentScrollY = window.scrollY;

    if (!header || !isMobile) {
        header?.classList.remove("nav-hidden");
        lastScrollY = currentScrollY;
        return;
    }

    if (currentScrollY > lastScrollY && currentScrollY > 120) {
        header.classList.add("nav-hidden");
    } else {
        header.classList.remove("nav-hidden");
    }

    lastScrollY = currentScrollY;
});

// Crea el carrito flotante para agregar, ver total y eliminar postres.
const cartKey = "dolceLuchieCart";
const addButtons = document.querySelectorAll(".add-to-cart");
const cartWidget = document.createElement("aside");

cartWidget.className = "cart-widget fixed bottom-4 right-4 w-[min(340px,calc(100vw-2rem))] z-20";
cartWidget.innerHTML = `
    <button class="cart-toggle flex items-center justify-center gap-2 ml-auto min-h-[50px] px-4 py-3 rounded-full bg-cafe-latte text-white font-bold shadow-soft" type="button" aria-expanded="false">
        Carrito <span class="cart-count inline-flex items-center justify-center min-w-[24px] h-6 rounded-full bg-rosa-pastel text-cafe-oscuro text-sm">0</span>
    </button>
    <div class="cart-panel hidden mt-3 bg-crema/95 border border-cafe-latte/20 rounded-lg shadow-soft overflow-hidden" aria-label="Carrito de compras">
        <div class="cart-header flex items-center justify-between bg-durazno-suave px-4 py-3">
            <h2 class="font-lora text-cafe-oscuro text-base">Tu pedido</h2>
            <button class="cart-close bg-transparent border-0 text-cafe-oscuro font-extrabold cursor-pointer" type="button" aria-label="Cerrar carrito">×</button>
        </div>
        <div class="cart-list grid gap-2.5 max-h-[220px] overflow-y-auto p-4"></div>
        <div class="cart-total flex items-center justify-between bg-beige-suave text-cafe-oscuro font-extrabold px-4 py-3">
            <span>Total</span>
            <strong>$0.00</strong>
        </div>
        <div class="cart-order p-4">
            <a href="ordenar.html" class="btn cart-order-btn w-full inline-flex justify-center items-center min-h-[46px] px-6 py-3 rounded-lg font-bold bg-[#FFAAAA] text-white">Ordenar ahora</a>
        </div>
    </div>
`;

document.body.appendChild(cartWidget);

const cartToggle = cartWidget.querySelector(".cart-toggle");
const cartClose = cartWidget.querySelector(".cart-close");
const cartCount = cartWidget.querySelector(".cart-count");
const cartList = cartWidget.querySelector(".cart-list");
const cartTotal = cartWidget.querySelector(".cart-total strong");
const cartPanel = cartWidget.querySelector(".cart-panel");

const getCart = () => JSON.parse(localStorage.getItem(cartKey)) || [];

const saveCart = (items) => {
    localStorage.setItem(cartKey, JSON.stringify(items));
};

const formatPrice = (price) => `$${price.toFixed(2)}`;

const renderCart = () => {
    const items = getCart();
    const total = items.reduce((sum, item) => sum + item.price, 0);

    cartCount.textContent = items.length;
    cartTotal.textContent = formatPrice(total);

    if (items.length === 0) {
        cartList.innerHTML = `<p class="cart-empty text-[#8A6E64] text-sm text-center">Aún no has agregado postres.</p>`;
        return;
    }

    cartList.innerHTML = items.map((item, index) => `
        <article class="cart-item flex items-center justify-between gap-3 border-b border-cafe-latte/10 pb-2">
            <div>
                <strong class="block text-cafe-oscuro text-[0.92rem]">${item.name}</strong>
                <span class="text-[0.85rem]">${formatPrice(item.price)}</span>
            </div>
            <button class="cart-remove bg-transparent border-0 text-cafe-oscuro font-extrabold cursor-pointer" type="button" data-index="${index}" aria-label="Eliminar ${item.name}">Eliminar</button>
        </article>
    `).join("");
};

addButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const items = getCart();
        const name = button.dataset.name;
        const price = Number(button.dataset.price);

        items.push({ name, price });
        saveCart(items);
        renderCart();
        cartWidget.classList.add("open");
        cartPanel.classList.remove("hidden");
        cartToggle.setAttribute("aria-expanded", "true");
    });
});

cartToggle.addEventListener("click", () => {
    const isOpen = cartWidget.classList.toggle("open");
    cartPanel.classList.toggle("hidden", !isOpen);
    cartToggle.setAttribute("aria-expanded", String(isOpen));
});

cartClose.addEventListener("click", () => {
    cartWidget.classList.remove("open");
    cartPanel.classList.add("hidden");
    cartToggle.setAttribute("aria-expanded", "false");
});

cartList.addEventListener("click", (event) => {
    const removeButton = event.target.closest(".cart-remove");

    if (!removeButton) {
        return;
    }

    const items = getCart();
    items.splice(Number(removeButton.dataset.index), 1);
    saveCart(items);
    renderCart();
});

// Limpia el carrito y muestra mensaje de éxito al enviar el pedido
const orderForm = document.querySelector(".order-form");

if (orderForm) {
    orderForm.addEventListener("submit", (event) => {
        event.preventDefault();

        // Limpiar carrito
        localStorage.removeItem(cartKey);
        renderCart();

        // Mostrar mensaje de éxito
        orderForm.innerHTML = `
            <div class="order-success flex flex-col items-center text-center gap-4 p-8">
                <h2 class="font-vibes text-cafe-latte text-[clamp(2rem,5vw,3rem)]">¡Pedido agendado exitosamente!</h2>
                <p class="font-lora text-cafe-latte max-w-[400px]">Gracias por tu compra. Prepararemos tu postre con mucho cariño y nos pondremos en contacto contigo pronto.</p>
                <p class="font-lora text-cafe-latte max-w-[400px]">Dolce Luchie se pondrá en contacto contigo pronto para coordinar la entrega (1-2 días hábiles) &lt;3.</p>
                <a href="catalogo.html" class="btn inline-flex justify-center items-center min-h-[46px] px-6 py-3 rounded-lg font-bold bg-[#FFAAAA] text-white">Seguir comprando</a>
            </div>
        `;
    });
}

renderCart();

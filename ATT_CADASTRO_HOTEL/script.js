// Preços por tipo de quarto
const precosQuartos = {
    solteiro: 100,
    casal: 150,
    duplo: 180,
    triplo: 220,
    suite: 300,
    luxo: 400,
    master: 550,
    presidencial: 1000
};

// Variável para edição
let reservaEmEdicaoIndex = null;

// Calcula dias entre check-in e check-out
function calcularDias(checkin, checkout) {
    const entrada = new Date(checkin);
    const saida = new Date(checkout);
    const diffTime = saida - entrada;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// Atualiza valor da diária e total preview
function atualizarValorDiaria() {
    const quarto = document.getElementById("quarto").value;
    const cafe = document.querySelector("input[name='cafe']:checked")?.value;
    const checkin = document.getElementById("checkin").value;
    const checkout = document.getElementById("checkout").value;

    const diaria = precosQuartos[quarto] || 0;
    const adicionalCafe = cafe === "sim" ? 20 : 0;
    const valorDiaria = diaria + adicionalCafe;

    document.getElementById("valorDiaria").value = `R$ ${valorDiaria.toFixed(2)}`;

    if (checkin && checkout) {
        const dias = calcularDias(checkin, checkout);
        if (dias > 0) {
            const total = valorDiaria * dias;
            document.getElementById("valorTotalPreview").value = `R$ ${total.toFixed(2)} (${dias} dias)`;
        } else {
            document.getElementById("valorTotalPreview").value = "";
        }
    }
}

// Carrega reservas
function carregarReservas() {
    const lista = document.getElementById("listaReservas");
    lista.innerHTML = "";

    const reservas = JSON.parse(localStorage.getItem("reservas")) || [];
    reservas.forEach((reserva, index) => exibirReserva(reserva, index));
}

// Cadastra ou atualiza reserva
function cadastrarReserva(e) {
    e.preventDefault();

    const nome = document.getElementById("nome").value;
    const quarto = document.getElementById("quarto").value;
    const cafe = document.querySelector("input[name='cafe']:checked").value;
    const checkin = document.getElementById("checkin").value;
    const checkout = document.getElementById("checkout").value;

    if (!nome || !checkin || !checkout) {
        alert("Preencha todos os campos obrigatórios!");
        return;
    }

    const reserva = { nome, quarto, cafe, checkin, checkout };

    let reservas = JSON.parse(localStorage.getItem("reservas")) || [];

    if (reservaEmEdicaoIndex !== null) {
        // Atualiza reserva existente
        reservas[reservaEmEdicaoIndex] = reserva;
        reservaEmEdicaoIndex = null;
    } else {
        // Nova reserva
        reservas.push(reserva);
    }

    localStorage.setItem("reservas", JSON.stringify(reservas));

    document.getElementById("formReserva").reset();
    document.getElementById("valorDiaria").value = "";
    document.getElementById("valorTotalPreview").value = "";

    carregarReservas();
}

// Exibe reserva na lista
function exibirReserva(reserva, index) {
    const lista = document.getElementById("listaReservas");

    const div = document.createElement("div");
    div.classList.add("reserva-item");

    div.innerHTML = `
        <div class="reserva-info"><strong>${reserva.nome}</strong></div>
        <div class="reserva-info">Quarto: ${reserva.quarto}</div>
        <div class="reserva-info">Café da manhã: ${reserva.cafe.toUpperCase()}</div>
        <div class="reserva-info">Check-in: ${reserva.checkin}</div>
        <div class="reserva-info">Check-out: ${reserva.checkout}</div>
        <div class="reserva-botoes"></div>
    `;

    const botoesDiv = div.querySelector(".reserva-botoes");

    // Botão Ver
    const ver = document.createElement("button");
    ver.textContent = "Ver Reserva";
    ver.onclick = () => mostrarDetalhes(reserva);

    // Botão Editar
    const editar = document.createElement("button");
    editar.textContent = "Editar";
    editar.style.background = "#ffc107";
    editar.style.color = "#000";
    editar.onclick = () => editarReserva(index);

    // Botão Excluir
    const deletar = document.createElement("button");
    deletar.textContent = "Excluir";
    deletar.onclick = () => removerReserva(index);

    botoesDiv.appendChild(ver);
    botoesDiv.appendChild(editar);
    botoesDiv.appendChild(deletar);

    lista.appendChild(div);
}

// Editar reserva
function editarReserva(index) {
    const reservas = JSON.parse(localStorage.getItem("reservas")) || [];
    const reserva = reservas[index];

    document.getElementById("nome").value = reserva.nome;
    document.getElementById("quarto").value = reserva.quarto;
    document.querySelector(`input[name='cafe'][value='${reserva.cafe}']`).checked = true;
    document.getElementById("checkin").value = reserva.checkin;
    document.getElementById("checkout").value = reserva.checkout;

    reservaEmEdicaoIndex = index;
    atualizarValorDiaria();
}

// Remove reserva
function removerReserva(index) {
    let reservas = JSON.parse(localStorage.getItem("reservas")) || [];
    reservas.splice(index, 1);
    localStorage.setItem("reservas", JSON.stringify(reservas));
    carregarReservas();
}

// Mostra detalhes
function mostrarDetalhes(reserva) {
    const detalhes = document.getElementById("detalhesReserva");

    const dias = calcularDias(reserva.checkin, reserva.checkout);
    const diaria = precosQuartos[reserva.quarto] || 0;
    const adicionalCafe = reserva.cafe === "sim" ? 20 : 0;
    const total = (diaria + adicionalCafe) * dias;

    detalhes.innerHTML = `
        <h3>Detalhes da Reserva</h3>
        <p><strong>Nome:</strong> ${reserva.nome}</p>
        <p><strong>Quarto:</strong> ${reserva.quarto}</p>
        <p><strong>Café da manhã:</strong> ${reserva.cafe.toUpperCase()}</p>
        <p><strong>Check-in:</strong> ${reserva.checkin}</p>
        <p><strong>Check-out:</strong> ${reserva.checkout}</p>a
        <p><strong>Valor diária:</strong> R$ ${(diaria + adicionalCafe).toFixed(2)}</p>
        <p><strong>Total (${dias} dias):</strong> R$ ${total.toFixed(2)}</p>
    `;
    detalhes.style.display = "block";
}

// Filtra reservas
function filtrarReservas(tipo) {
    const lista = document.getElementById("listaReservas");
    lista.innerHTML = "";

    const reservas = JSON.parse(localStorage.getItem("reservas")) || [];
    let filtradas = reservas;

    if (tipo === "sim" || tipo === "nao") {
        filtradas = reservas.filter(r => r.cafe === tipo);
    }

    filtradas.forEach((reserva, index) => exibirReserva(reserva, index));
}

// Eventos
window.onload = function() {
    carregarReservas();
    document.getElementById("formReserva").addEventListener("submit", cadastrarReserva);
    document.getElementById("quarto").addEventListener("change", atualizarValorDiaria);
    document.querySelectorAll("input[name='cafe']").forEach(r => r.addEventListener("change", atualizarValorDiaria));
    document.getElementById("checkin").addEventListener("change", atualizarValorDiaria);
    document.getElementById("checkout").addEventListener("change", atualizarValorDiaria);
};

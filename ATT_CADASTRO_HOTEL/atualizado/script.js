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

// Elementos principais
const form = document.getElementById("formReserva");
const nomeInput = document.getElementById("nome");
const cpfInput = document.getElementById("cpf");
const contatoInput = document.getElementById("contato");
const quartoInput = document.getElementById("quarto");
const cafeInputs = document.querySelectorAll("input[name='cafe']");
const checkinInput = document.getElementById("checkin");
const checkoutInput = document.getElementById("checkout");
const lista = document.getElementById("listaReservas");
const detalhes = document.getElementById("detalhesReserva");

// Define mínimo de check-in (hoje)
const hoje = new Date().toISOString().split("T")[0];
checkinInput.setAttribute("min", hoje);
checkinInput.addEventListener("change", () => {
    checkoutInput.setAttribute("min", checkinInput.value);
    if (checkoutInput.value < checkinInput.value) {
        checkoutInput.value = checkinInput.value;
    }
});

// Calcula dias entre check-in e check-out
function calcularDias(checkin, checkout) {
    const entrada = new Date(checkin);
    const saida = new Date(checkout);
    const diffTime = saida - entrada;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// Atualiza valor da diária e total preview
function atualizarValorDiaria() {
    const quarto = quartoInput.value;
    const cafe = document.querySelector("input[name='cafe']:checked")?.value;
    const checkin = checkinInput.value;
    const checkout = checkoutInput.value;

    const diaria = precosQuartos[quarto] || 0;
    const adicionalCafe = cafe === "sim" ? 20 : 0;
    const valorDiaria = diaria + adicionalCafe;

    // Preview de valor
    if (document.getElementById("valorDiaria")) {
        document.getElementById("valorDiaria").value = `R$ ${valorDiaria.toFixed(2)}`;
    }

    if (checkin && checkout) {
        const dias = calcularDias(checkin, checkout);
        if (dias > 0) {
            const total = valorDiaria * dias;
            if (document.getElementById("valorTotalPreview")) {
                document.getElementById("valorTotalPreview").value = `R$ ${total.toFixed(2)} (${dias} dias)`;
            }
        }
    }
}

// Carrega reservas
function carregarReservas() {
    lista.innerHTML = "";
    const reservas = JSON.parse(localStorage.getItem("reservas")) || [];
    reservas.forEach((reserva, index) => exibirReserva(reserva, index));
}

// Cadastra ou atualiza reserva
function cadastrarReserva(e) {
    e.preventDefault();

    const nome = nomeInput.value.trim();
    const cpf = cpfInput.value.trim();
    const contato = contatoInput.value.trim();
    const quarto = quartoInput.value;
    const cafe = document.querySelector("input[name='cafe']:checked")?.value;
    const checkin = checkinInput.value;
    const checkout = checkoutInput.value;

    if (!nome || !cpf || !checkin || !checkout) {
        alert("Preencha todos os campos obrigatórios!");
        return;
    }

    // Verificação de CPF único ativo
    let reservas = JSON.parse(localStorage.getItem("reservas")) || [];
    if (reservaEmEdicaoIndex === null) { // só para nova reserva
        const existe = reservas.find(r => r.cpf === cpf && r.status === "ativa");
        if (existe) {
            alert("Este CPF já possui uma reserva ativa!");
            return;
        }
    }

    // Validação de datas
    if (checkout <= checkin) {
        alert("Check-out deve ser após a data de Check-in!");
        return;
    }

    const reserva = { nome, cpf, contato, quarto, cafe, checkin, checkout, status: "ativa" };

    if (reservaEmEdicaoIndex !== null) {
        reservas[reservaEmEdicaoIndex] = reserva;
        reservaEmEdicaoIndex = null;
    } else {
        reservas.push(reserva);
    }

    localStorage.setItem("reservas", JSON.stringify(reservas));

    form.reset();
    if (document.getElementById("valorDiaria")) document.getElementById("valorDiaria").value = "";
    if (document.getElementById("valorTotalPreview")) document.getElementById("valorTotalPreview").value = "";

    carregarReservas();

    // Enviar mensagem WhatsApp
    enviarWhatsApp(reserva);
}

// Exibe reserva na lista
function exibirReserva(reserva, index) {
    const div = document.createElement("div");
    div.classList.add("reserva-item");

    // Bolinha de status
    let corStatus;
    switch(reserva.status){
        case "ativa": corStatus = "green"; break;
        case "off": corStatus = "red"; break;
        case "agendada": corStatus = "white"; break;
        default: corStatus = "gray";
    }

    div.innerHTML = `
        <div class="reserva-info"><strong>${reserva.nome}</strong> <span style="width:12px;height:12px;background:${corStatus};border-radius:50%;display:inline-block;margin-left:5px;"></span></div>
        <div class="reserva-info">CPF: ${reserva.cpf}</div>
        <div class="reserva-info">Quarto: ${reserva.quarto}</div>
        <div class="reserva-info">Café da manhã: ${reserva.cafe?.toUpperCase()}</div>
        <div class="reserva-info">Check-in: ${reserva.checkin}</div>
        <div class="reserva-info">Check-out: ${reserva.checkout}</div>
        <div class="reserva-botoes"></div>
    `;

    const botoesDiv = div.querySelector(".reserva-botoes");

    // Botão Ver
    const ver = document.createElement("button");
    ver.textContent = "Ver Reserva";
    ver.onclick = () => {
        mostrarDetalhes(reserva);
        detalhes.scrollIntoView({ behavior: "smooth" });
    };

    // Botão Editar
    const editar = document.createElement("button");
    editar.textContent = "Editar";
    editar.style.background = "#ffc107";
    editar.style.color = "#000";
    editar.onclick = () => {
        editarReserva(index);
        form.scrollIntoView({ behavior: "smooth" });
    };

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

    nomeInput.value = reserva.nome;
    cpfInput.value = reserva.cpf;
    contatoInput.value = reserva.contato;
    quartoInput.value = reserva.quarto;
    document.querySelector(`input[name='cafe'][value='${reserva.cafe}']`).checked = true;
    checkinInput.value = reserva.checkin;
    checkoutInput.value = reserva.checkout;

    // Atualiza mínimo do checkout
    checkoutInput.setAttribute("min", checkinInput.value);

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
    const dias = calcularDias(reserva.checkin, reserva.checkout);
    const diaria = precosQuartos[reserva.quarto] || 0;
    const adicionalCafe = reserva.cafe === "sim" ? 20 : 0;
    const total = (diaria + adicionalCafe) * dias;

    detalhes.innerHTML = `
        <h3>Detalhes da Reserva</h3>
        <p><strong>Nome:</strong> ${reserva.nome}</p>
        <p><strong>CPF:</strong> ${reserva.cpf}</p>
        <p><strong>Quarto:</strong> ${reserva.quarto}</p>
        <p><strong>Café da manhã:</strong> ${reserva.cafe?.toUpperCase()}</p>
        <p><strong>Check-in:</strong> ${reserva.checkin}</p>
        <p><strong>Check-out:</strong> ${reserva.checkout}</p>
        <p><strong>Valor diária:</strong> R$ ${(diaria + adicionalCafe).toFixed(2)}</p>
        <p><strong>Total (${dias} dias):</strong> R$ ${total.toFixed(2)}</p>
    `;
    detalhes.style.display = "block";
}

// Enviar WhatsApp
function enviarWhatsApp(reserva){
    const dias = calcularDias(reserva.checkin, reserva.checkout);
    const diaria = precosQuartos[reserva.quarto] || 0;
    const adicionalCafe = reserva.cafe === "sim" ? 20 : 0;
    const total = (diaria + adicionalCafe) * dias;

    const mensagem = `Olá ${reserva.nome}!\nSua reserva foi confirmada:\n- Quarto: ${reserva.quarto}\n- Café da manhã: ${reserva.cafe?.toUpperCase()}\n- Check-in: ${reserva.checkin}\n- Check-out: ${reserva.checkout}\n- Valor diária: R$ ${(diaria + adicionalCafe).toFixed(2)}\n- Total (${dias} dias): R$ ${total.toFixed(2)}\n\nAgradecemos a preferência!`;

    const msgEncode = encodeURIComponent(mensagem);
    const numero = reserva.contato.replace(/\D/g,''); // só números

    if(numero){
        const link = `https://wa.me/${numero}?text=${msgEncode}`;
        window.open(link,"_blank");
    }
}

// Filtra reservas
function filtrarReservas(tipo) {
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
    form.addEventListener("submit", cadastrarReserva);
    quartoInput.addEventListener("change", atualizarValorDiaria);
    cafeInputs.forEach(r => r.addEventListener("change", atualizarValorDiaria));
    checkinInput.addEventListener("change", atualizarValorDiaria);
    checkoutInput.addEventListener("change", atualizarValorDiaria);
};

// Preços por tipo de quarto
const precosQuartos = { solteiro:100, casal:150, duplo:180, triplo:220, suite:300, luxo:400, master:550, presidencial:1000 };
let reservaEmEdicaoIndex = null;

// Elementos
const form = document.getElementById("formReserva");
const nomeInput = document.getElementById("nome");
const cpfInput = document.getElementById("cpf");
const whatsappInput = document.getElementById("whatsapp");
const quartoInput = document.getElementById("quarto");
const cafeInputs = document.querySelectorAll("input[name='cafe']");
const checkinInput = document.getElementById("checkin");
const checkoutInput = document.getElementById("checkout");
const lista = document.getElementById("listaReservas");
const detalhes = document.getElementById("detalhesReserva");

// Máscaras simples
cpfInput.addEventListener("input", e=>{let v=e.target.value.replace(/\D/g,"");e.target.value=v.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/,"$1.$2.$3-$4");});
whatsappInput.addEventListener("input", e=>{let v=e.target.value.replace(/\D/g,"");e.target.value=v.replace(/(\d{2})(\d{5})(\d{4})/,"($1) $2-$3");});

// Data mínima
const hoje = new Date().toISOString().split("T")[0];
checkinInput.setAttribute("min",hoje);
checkinInput.addEventListener("change",()=>{checkoutInput.setAttribute("min",checkinInput.value); if(checkoutInput.value<checkinInput.value) checkoutInput.value=checkinInput.value;});

// Calcular dias
function calcularDias(checkin,checkout){const entrada=new Date(checkin);const saida=new Date(checkout);return Math.ceil((saida-entrada)/(1000*60*60*24));}

// Atualizar valores
function atualizarValorDiaria(){
    const quarto=quartoInput.value;
    const cafe=document.querySelector("input[name='cafe']:checked")?.value;
    const checkin=checkinInput.value; const checkout=checkoutInput.value;
    const diaria=precosQuartos[quarto]||0;
    const adicionalCafe=cafe==="sim"?20:0;
    const valorDiaria=diaria+adicionalCafe;
    if(document.getElementById("valorDiaria")) document.getElementById("valorDiaria").value=`R$ ${valorDiaria.toFixed(2)}`;
    if(checkin && checkout){const dias=calcularDias(checkin,checkout);if(dias>0) if(document.getElementById("valorTotalPreview")) document.getElementById("valorTotalPreview").value=`R$ ${valorDiaria*dias} (${dias} dias)`;}
}

// Carregar reservas
function carregarReservas(){lista.innerHTML="";const reservas=JSON.parse(localStorage.getItem("reservas"))||[];reservas.forEach((r,i)=>exibirReserva(r,i));}

// Cadastrar/Atualizar reserva
function cadastrarReserva(e){
    e.preventDefault();
    const nome=nomeInput.value.trim();
    const cpf=cpfInput.value.replace(/\D/g,"");
    const whatsapp=whatsappInput.value.replace(/\D/g,"");
    const quarto=quartoInput.value;
    const cafe=document.querySelector("input[name='cafe']:checked")?.value;
    const checkin=checkinInput.value;
    const checkout=checkoutInput.value;
    if(nome.split(" ").length<2){alert("Informe o nome completo!"); return;}
    if(!nome||!cpf||!whatsapp||!checkin||!checkout){alert("Preencha todos os campos!"); return;}
    let reservas=JSON.parse(localStorage.getItem("reservas"))||[];
    if(reservaEmEdicaoIndex===null && reservas.some(r=>r.cpf===cpf)){alert("Este CPF já possui uma reserva ativa!"); return;}
    const status=new Date(checkin)>=new Date()? "agendada":"ativo";
    const reserva={nome,cpf,whatsapp,quarto,cafe,checkin,checkout,status};
    if(reservaEmEdicaoIndex!==null){reservas[reservaEmEdicaoIndex]=reserva; reservaEmEdicaoIndex=null;} else{reservas.push(reserva);}
    localStorage.setItem("reservas",JSON.stringify(reservas));
    form.reset();document.getElementById("valorDiaria").value="";document.getElementById("valorTotalPreview").value="";
    carregarReservas();
    // Enviar WhatsApp
    const diaria=precosQuartos[quarto]+(cafe==="sim"?20:0);
    const dias=calcularDias(checkin,checkout);
    const total=diaria*dias;
    const msg=encodeURIComponent(`Olá ${nome}, sua reserva está confirmada!\nQuarto: ${quarto}\nCheck-in: ${checkin}\nCheck-out: ${checkout}\nValor diária: R$ ${diaria.toFixed(2)}\nTotal (${dias} dias): R$ ${total.toFixed(2)}`);
    window.open(`https://wa.me/55${whatsapp}?text=${msg}`,"_blank");
}

// Exibir reserva
function exibirReserva(r,index){
    const div=document.createElement("div");
    div.classList.add("reserva-item");
    div.innerHTML=`
        <div class="reserva-info">
            <span class="status-bola ${r.status}"></span>
            <strong>${r.nome}</strong>
        </div>
        <div class="reserva-info">Quarto: ${r.quarto}</div>
        <div class="reserva-info">Café da manhã: ${r.cafe.toUpperCase()}</div>
        <div class="reserva-info">Check-in: ${r.checkin}</div>
        <div class="reserva-info">Check-out: ${r.checkout}</div>
        <div class="reserva-botoes"></div>
    `;
    const botoesDiv=div.querySelector(".reserva-botoes");
    const ver=document.createElement("button"); ver.textContent="Ver Reserva"; ver.onclick=()=>{mostrarDetalhes(r);detalhes.scrollIntoView({behavior:"smooth"});};
    const editar=document.createElement("button"); editar.textContent="Editar"; editar.style.background="#ffc107"; editar.style.color="#000"; editar.onclick=()=>{editarReserva(index); form.scrollIntoView({behavior:"smooth"});};
    const deletar=document.createElement("button"); deletar.textContent="Excluir"; deletar.onclick=()=>removerReserva(index);
    const zap=document.createElement("button"); zap.textContent="Enviar WhatsApp"; zap.onclick=()=>{const diaria=precosQuartos[r.quarto]+(r.cafe==="sim"?20:0); const dias=calcularDias(r.checkin,r.checkout); const total=diaria*dias; const msg=encodeURIComponent(`Olá ${r.nome}, sua reserva está confirmada!\nQuarto: ${r.quarto}\nCheck-in: ${r.checkin}\nCheck-out: ${r.checkout}\nValor diária: R$ ${diaria.toFixed(2)}\nTotal (${dias} dias): R$ ${total.toFixed(2)}`); window.open(`https://wa.me/55${r.whatsapp}?text=${msg}`,"_blank");};
    botoesDiv.appendChild(ver); botoesDiv.appendChild(editar); botoesDiv.appendChild(deletar); botoesDiv.appendChild(zap);
    lista.appendChild(div);
}

// Editar reserva
function editarReserva(index){
    const reservas=JSON.parse(localStorage.getItem("reservas"))||[];
    const r=reservas[index];
    nomeInput.value=r.nome; cpfInput.value=r.cpf; whatsappInput.value=r.whatsapp; quartoInput.value=r.quarto; document.querySelector(`input[name='cafe'][value='${r.cafe}']`).checked=true; checkinInput.value=r.checkin; checkoutInput.value=r.checkout;
    checkoutInput.setAttribute("min",checkinInput.value);
    reservaEmEdicaoIndex=index;
    atualizarValorDiaria();
}

// Remover
function removerReserva(index){let reservas=JSON.parse(localStorage.getItem("reservas"))||[]; reservas.splice(index,1); localStorage.setItem("reservas",JSON.stringify(reservas)); carregarReservas();}

// Mostrar detalhes
function mostrarDetalhes(r){
    const dias=calcularDias(r.checkin,r.checkout); const diaria=precosQuartos[r.quarto]+(r.cafe==="sim"?20:0); const total=diaria*dias;
    detalhes.innerHTML=`
        <h3>Detalhes da Reserva</h3>
        <p><strong>Nome:</strong> ${r.nome}</p>
        <p><strong>Quarto:</strong> ${r.quarto}</p>
        <p><strong>Café da manhã:</strong> ${r.cafe.toUpperCase()}</p>
        <p><strong>Check-in:</strong> ${r.checkin}</p>
        <p><strong>Check-out:</strong> ${r.checkout}</p>
        <div class="valores">
            <p><strong>Valor diária:</strong> R$ ${diaria.toFixed(2)}</p>
            <p><strong>Total (${dias} dias):</strong> R$ ${total.toFixed(2)}</p>
        </div>
    `;
    detalhes.style.display="block";
}

// Filtrar reservas
function filtrarReservas(tipo){lista.innerHTML=""; let reservas=JSON.parse(localStorage.getItem("reservas"))||[]; let filtradas=reservas; if(tipo==="sim"||tipo==="nao") filtradas=reservas.filter(r=>r.cafe===tipo); filtradas.forEach((r,i)=>exibirReserva(r,i));}

// Eventos
window.onload=function(){
    carregarReservas();
    form.addEventListener("submit",cadastrarReserva);
    quartoInput.addEventListener("change",atualizarValorDiaria);
    cafeInputs.forEach(r=>r.addEventListener("change",atualizarValorDiaria));
    checkinInput.addEventListener("change",atualizarValorDiaria);
    checkoutInput.addEventListener("change",atualizarValorDiaria);
};

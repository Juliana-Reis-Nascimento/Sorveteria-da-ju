const STORAGE_KEYS = {
  clientes: "sorveteria_clientes",
  pedidos: "sorveteria_pedidos"
};

const state = {
  clientes: carregarDados(STORAGE_KEYS.clientes),
  pedidos: carregarDados(STORAGE_KEYS.pedidos)
};

const elementos = {
  nome: document.getElementById("nome"),
  telefone: document.getElementById("telefone"),
  clienteSelect: document.getElementById("clienteSelect"),
  tamanho: document.getElementById("tamanho"),
  produto: document.getElementById("produto"),
  listaPedidos: document.getElementById("listaPedidos"),
  total: document.getElementById("total"),
  estadoVazio: document.getElementById("estadoVazio"),
  btnCadastrar: document.getElementById("btnCadastrar"),
  btnAdicionarPedido: document.getElementById("btnAdicionarPedido"),
  btnLimparPedidos: document.getElementById("btnLimparPedidos")
};

inicializar();

function inicializar() {
  registrarEventos();
  atualizarClientes();
  atualizarPedidos();
}

function registrarEventos() {
  elementos.btnCadastrar.addEventListener("click", cadastrarCliente);
  elementos.btnAdicionarPedido.addEventListener("click", adicionarPedido);
  elementos.btnLimparPedidos.addEventListener("click", limparPedidos);
}

// =========================
// FUNÇÕES UTILITÁRIAS
// =========================
function carregarDados(chave) {
  try {
    const dados = localStorage.getItem(chave);
    return dados ? JSON.parse(dados) : [];
  } catch (erro) {
    console.error(`Erro ao carregar dados da chave ${chave}:`, erro);
    return [];
  }
}

function salvarDados(chave, dados) {
  localStorage.setItem(chave, JSON.stringify(dados));
}

function gerarId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function formatarData(dataISO) {
  return new Date(dataISO).toLocaleString("pt-BR");
}

function calcularTotalPedidos() {
  return state.pedidos.reduce((total, pedido) => total + Number(pedido.valor), 0);
}

function limparCamposCliente() {
  elementos.nome.value = "";
  elementos.telefone.value = "";
}

function limparCamposPedido() {
  elementos.clienteSelect.value = "";
  elementos.tamanho.value = "";
  elementos.produto.value = "";
}

function telefoneValido(telefone) {
  const numeros = telefone.replace(/\D/g, "");
  return numeros.length >= 10 && numeros.length <= 11;
}

// =========================
// CLIENTES
// =========================
function cadastrarCliente() {
  const nome = elementos.nome.value.trim();
  const telefone = elementos.telefone.value.trim();

  if (!nome || !telefone) {
    alert("Preencha nome e telefone.");
    return;
  }

  if (!telefoneValido(telefone)) {
    alert("Digite um telefone válido com DDD.");
    return;
  }

  const clienteDuplicado = state.clientes.some((cliente) => {
    return (
      cliente.nome.toLowerCase() === nome.toLowerCase() &&
      cliente.telefone.replace(/\D/g, "") === telefone.replace(/\D/g, "")
    );
  });

  if (clienteDuplicado) {
    alert("Esse cliente já está cadastrado.");
    return;
  }

  const novoCliente = {
    id: gerarId(),
    nome,
    telefone
  };

  state.clientes.push(novoCliente);
  salvarDados(STORAGE_KEYS.clientes, state.clientes);
  atualizarClientes();
  limparCamposCliente();
}

function atualizarClientes() {
  elementos.clienteSelect.innerHTML = "";

  const optionInicial = document.createElement("option");
  optionInicial.value = "";
  optionInicial.textContent = "Selecione um cliente";
  elementos.clienteSelect.appendChild(optionInicial);

  state.clientes.forEach((cliente) => {
    const option = document.createElement("option");
    option.value = cliente.id;
    option.textContent = `${cliente.nome} - ${cliente.telefone}`;
    elementos.clienteSelect.appendChild(option);
  });
}

// =========================
// PEDIDOS
// =========================
function adicionarPedido() {
  const clienteId = elementos.clienteSelect.value;
  const tamanho = elementos.tamanho.value;
  const produto = elementos.produto.value.trim();
  const opcaoSelecionada = elementos.tamanho.options[elementos.tamanho.selectedIndex];
  const valor = Number(opcaoSelecionada?.dataset.valor || 0);

  if (!clienteId || !tamanho || !produto) {
    alert("Preencha cliente, tamanho e sabor.");
    return;
  }

  const cliente = state.clientes.find((item) => item.id === clienteId);

  if (!cliente) {
    alert("Cliente não encontrado. Cadastre novamente.");
    return;
  }

  const novoPedido = {
    id: gerarId(),
    clienteId: cliente.id,
    clienteNome: cliente.nome,
    produto,
    tamanho,
    valor,
    dataISO: new Date().toISOString()
  };

  state.pedidos.push(novoPedido);
  salvarDados(STORAGE_KEYS.pedidos, state.pedidos);
  atualizarPedidos();
  limparCamposPedido();
}

function atualizarPedidos() {
  elementos.listaPedidos.innerHTML = "";

  if (state.pedidos.length === 0) {
    elementos.estadoVazio.hidden = false;
  } else {
    elementos.estadoVazio.hidden = true;
  }

  state.pedidos.forEach((pedido) => {
    const item = document.createElement("li");

    const info = document.createElement("div");
    info.className = "info-pedido";
    info.innerHTML = `
      <strong>${pedido.produto}</strong> (${pedido.tamanho})<br>
      Cliente: ${pedido.clienteNome}<br>
      Valor: ${formatarMoeda(pedido.valor)}<br>
      <small>${formatarData(pedido.dataISO)}</small>
    `;

    const botaoExcluir = document.createElement("button");
    botaoExcluir.type = "button";
    botaoExcluir.className = "btn-excluir";
    botaoExcluir.textContent = "🗑️";
    botaoExcluir.setAttribute("aria-label", `Excluir pedido de ${pedido.produto}`);
    botaoExcluir.addEventListener("click", () => excluirPedido(pedido.id));

    item.appendChild(info);
    item.appendChild(botaoExcluir);
    elementos.listaPedidos.appendChild(item);
  });

  elementos.total.textContent = calcularTotalPedidos().toFixed(2).replace(".", ",");
}

function excluirPedido(id) {
  const confirmou = window.confirm("Tem certeza que deseja excluir este pedido?");

  if (!confirmou) {
    return;
  }

  state.pedidos = state.pedidos.filter((pedido) => pedido.id !== id);
  salvarDados(STORAGE_KEYS.pedidos, state.pedidos);
  atualizarPedidos();
}

function limparPedidos() {
  if (state.pedidos.length === 0) {
    alert("Ainda não existem pedidos para remover.");
    return;
  }

  const confirmou = window.confirm("Deseja apagar todos os pedidos salvos no navegador?");

  if (!confirmou) {
    return;
  }

  state.pedidos = [];
  salvarDados(STORAGE_KEYS.pedidos, state.pedidos);
  atualizarPedidos();
}

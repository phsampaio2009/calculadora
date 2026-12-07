const visor = document.querySelector("#visor");
const expressao = document.querySelector("#expressao");
const teclas = document.querySelector(".teclas");

let atual = "0";
let armazenado = null;
let operador = null;
let aguardandoProximo = false;
let acabouDeCalcular = false;

function formatar(valor) {
  if (!Number.isFinite(valor)) return "Erro";
  const arredondado = Number.parseFloat(valor.toPrecision(12));
  return String(arredondado).replace(".", ",");
}

function atualizarVisor() {
  visor.textContent = atual;
}

function limpar() {
  atual = "0";
  armazenado = null;
  operador = null;
  aguardandoProximo = false;
  acabouDeCalcular = false;
  expressao.textContent = "";
  atualizarVisor();
}

function mostrarErro() {
  atual = "Erro";
  armazenado = null;
  operador = null;
  aguardandoProximo = true;
  expressao.textContent = "Nao e possivel dividir por zero";
  atualizarVisor();
}

function adicionarNumero(numero) {
  if (atual === "Erro" || aguardandoProximo || acabouDeCalcular) {
    atual = numero;
    aguardandoProximo = false;
    acabouDeCalcular = false;
    expressao.textContent = "";
  } else if (atual.replace(",", "").length < 12) {
    atual = atual === "0" ? numero : atual + numero;
  }
  atualizarVisor();
}

function adicionarDecimal() {
  if (atual === "Erro" || aguardandoProximo || acabouDeCalcular) {
    atual = "0,";
    aguardandoProximo = false;
    acabouDeCalcular = false;
    expressao.textContent = "";
  } else if (!atual.includes(",")) {
    atual += ",";
  }
  atualizarVisor();
}

function calcular(a, b, op) {
  if (op === "+") return a + b;
  if (op === "-") return a - b;
  if (op === "*") return a * b;
  if (op === "/") return b === 0 ? null : a / b;
  return b;
}

function escolherOperador(novoOperador) {
  if (atual === "Erro") return;
  const numeroAtual = Number(atual.replace(",", "."));

  if (operador && !aguardandoProximo) {
    const resultado = calcular(armazenado, numeroAtual, operador);
    if (resultado === null) return mostrarErro();
    atual = formatar(resultado);
    atualizarVisor();
  }

  armazenado = Number(atual.replace(",", "."));
  operador = novoOperador;
  aguardandoProximo = true;
  acabouDeCalcular = false;
  expressao.textContent = `${atual} ${simbolo(operador)}`;
}

function simbolo(op) {
  return ({ "+": "+", "-": "\u2212", "*": "\u00d7", "/": "\u00f7" })[op];
}

function resultadoFinal() {
  if (atual === "Erro" || operador === null || armazenado === null || aguardandoProximo) return;
  const segundoValor = Number(atual.replace(",", "."));
  const operacao = operador;
  const primeiroValor = armazenado;
  const resultado = calcular(primeiroValor, segundoValor, operacao);
  if (resultado === null) return mostrarErro();

  expressao.textContent = `${formatar(primeiroValor)} ${simbolo(operacao)} ${formatar(segundoValor)} =`;
  atual = formatar(resultado);
  armazenado = null;
  operador = null;
  aguardandoProximo = false;
  acabouDeCalcular = true;
  atualizarVisor();
}

function acao(nome) {
  if (nome === "limpar") return limpar();
  if (atual === "Erro") return;

  if (nome === "sinal") {
    if (atual !== "0") atual = atual.startsWith("-") ? atual.slice(1) : `-${atual}`;
  } else if (nome === "porcentagem") {
    atual = formatar(Number(atual.replace(",", ".")) / 100);
    aguardandoProximo = false;
  } else if (nome === "decimal") {
    return adicionarDecimal();
  } else if (nome === "calcular") {
    return resultadoFinal();
  }

  atualizarVisor();
}

teclas.addEventListener("click", (evento) => {
  const botao = evento.target.closest("button");
  if (!botao) return;

  if (botao.dataset.numero !== undefined) adicionarNumero(botao.dataset.numero);
  else if (botao.dataset.operador) escolherOperador(botao.dataset.operador);
  else if (botao.dataset.acao) acao(botao.dataset.acao);
});

document.addEventListener("keydown", (evento) => {
  const tecla = evento.key;
  if (/^[0-9]$/.test(tecla)) adicionarNumero(tecla);
  else if (tecla === "." || tecla === ",") adicionarDecimal();
  else if (["+", "-", "*", "/"].includes(tecla)) escolherOperador(tecla);
  else if (tecla === "Enter" || tecla === "=") resultadoFinal();
  else if (tecla === "Escape" || tecla === "Delete") limpar();
  else if (tecla === "Backspace" && atual !== "Erro" && !aguardandoProximo) {
    atual = atual.length > 1 ? atual.slice(0, -1) : "0";
    atualizarVisor();
  }
});

atualizarVisor();

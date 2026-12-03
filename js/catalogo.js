// catalogo.js
// Carrega o dados.json e mostra os peixes na tela, com busca, filtro,
// ordenação, resumo e favoritos.

const lista = document.querySelector('#lista')
const formulario = document.querySelector('#filtros')
const campoBusca = document.querySelector('#busca')
const campoCategoria = document.querySelector('#categoria')
const campoOrdem = document.querySelector('#ordem')
const campoIniciantes = document.querySelector('#iniciantes')
const botaoLimpar = document.querySelector('#limpar')
const contador = document.querySelector('#contador')
const resumo = document.querySelector('#resumo')
const vazio = document.querySelector('#vazio')
const erro = document.querySelector('#erro')
const modelo = document.querySelector('#tpl-peixe')

let peixes = []
let favoritos = lerFavoritos()

// Lê os favoritos salvos (texto JSON -> array). Se não existir ou estiver
// quebrado, começa com uma lista vazia.
function lerFavoritos() {
  try {
    return JSON.parse(localStorage.getItem('favoritos') ?? '[]')
  } catch (e) {
    return []
  }
}

// Tira acentos e deixa tudo minúsculo, para "acara" achar "Acará"
function simplificar(texto) {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

async function carregar() {
  try {
    const resposta = await fetch('dados.json')
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`)
    peixes = await resposta.json() // texto JSON -> array de objetos
    preencherCategorias()
    mostrar()
  } catch (e) {
    contador.textContent = ''
    erro.textContent = `Não foi possível carregar o catálogo (${e.message}). Tente recarregar a página.`
    erro.hidden = false
  }
}

// Cria as opções do select a partir dos dados (sem repetir categoria)
function preencherCategorias() {
  const categorias = [...new Set(peixes.map((p) => p.categoria))].sort()
  for (const categoria of categorias) {
    const opcao = document.createElement('option')
    opcao.value = categoria
    opcao.textContent = categoria
    campoCategoria.append(opcao)
  }
}

function criarCartao(peixe) {
  const cartao = modelo.content.firstElementChild.cloneNode(true)
  cartao.dataset.id = peixe.id
  cartao.dataset.iniciante = peixe.iniciante

  cartao.querySelector('.nome').textContent = peixe.nome
  cartao.querySelector('.cientifico').textContent = peixe.nomeCientifico
  cartao.querySelector('.categoria').textContent = `Categoria: ${peixe.categoria}`
  cartao.querySelector('.medidas').textContent =
    `Tamanho: ${peixe.tamanhoCm} cm · Aquário mínimo: ${peixe.aquarioMinimoL} L`

  const a = peixe.agua
  cartao.querySelector('.agua').textContent =
    `Água: ${a.temperaturaMin} a ${a.temperaturaMax} °C · pH ${a.phMin.toLocaleString('pt-BR')} a ${a.phMax.toLocaleString('pt-BR')}`

  const nivel = peixe.iniciante ? 'Indicado para iniciantes' : 'Exige mais experiência'
  const convivencia = peixe.emGrupo ? 'vive em grupo' : 'prefere viver sozinho'
  cartao.querySelector('.nivel').textContent = `${nivel} · ${convivencia}`
  cartao.querySelector('.tags').textContent = peixe.caracteristicas.join(', ')

  const botao = cartao.querySelector('.fav')
  const ehFavorito = favoritos.includes(peixe.id)
  botao.setAttribute('aria-pressed', String(ehFavorito))
  botao.setAttribute('aria-label', `Favoritar ${peixe.nome}`)
  botao.textContent = ehFavorito ? '★ Favoritar' : '☆ Favoritar'
  return cartao
}

function mostrar() {
  const busca = simplificar(campoBusca.value)
  const categoria = campoCategoria.value
  const ordem = campoOrdem.value
  const soIniciantes = campoIniciantes.checked

  const visiveis = peixes
    .filter((p) => simplificar(`${p.nome} ${p.nomeCientifico}`).includes(busca))
    .filter((p) => categoria === '' || p.categoria === categoria)
    .filter((p) => !soIniciantes || p.iniciante)
    .toSorted((a, b) => {
      if (ordem === 'tamanho') return a.tamanhoCm - b.tamanhoCm
      if (ordem === 'aquario') return a.aquarioMinimoL - b.aquarioMinimoL
      return a.nome.localeCompare(b.nome, 'pt-BR')
    })

  lista.replaceChildren(...visiveis.map(criarCartao))

  if (visiveis.length === 0) {
    vazio.hidden = false
    contador.textContent = 'Nenhuma espécie encontrada.'
    resumo.textContent = ''
    return
  }
  vazio.hidden = true
  contador.textContent = `${visiveis.length} espécie(s) encontrada(s) · ${favoritos.length} favorita(s)`

  // Resumo com reduce: muda junto com o filtro
  const somaVolumes = visiveis.reduce((soma, p) => soma + p.aquarioMinimoL, 0)
  const mediaVolume = Math.round(somaVolumes / visiveis.length)
  const maior = visiveis.reduce((atual, p) => (p.tamanhoCm > atual.tamanhoCm ? p : atual))
  resumo.textContent =
    `Aquário mínimo médio: ${mediaVolume} L · Maior espécie: ${maior.nome} (${maior.tamanhoCm} cm)`
}

// Um único ouvinte para todos os botões de favorito
lista.addEventListener('click', (evento) => {
  const botao = evento.target.closest('.fav')
  if (!botao) return
  const id = Number(botao.closest('.cartao').dataset.id)
  if (favoritos.includes(id)) {
    favoritos = favoritos.filter((f) => f !== id)
  } else {
    favoritos.push(id)
  }
  localStorage.setItem('favoritos', JSON.stringify(favoritos)) // array -> texto
  mostrar()
})

formulario.addEventListener('input', mostrar)
formulario.addEventListener('submit', (evento) => evento.preventDefault())
botaoLimpar.addEventListener('click', () => {
  formulario.reset()
  mostrar()
})

carregar()

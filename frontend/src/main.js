// Importa o arquivo CSS para que o Vite o aplique na página
import './style.css';

// Seleciona os elementos do HTML com os quais vamos interagir
const campoBusca = document.querySelector('#campo-busca');
const botaoBuscar = document.querySelector('#botao-buscar');
const divResultados = document.querySelector('#resultados');
const divFeedback = document.querySelector('#feedback-usuario');

// Adiciona um "ouvinte de evento" para o clique no botão
botaoBuscar.addEventListener('click', async () => {
  const palavraChave = campoBusca.value.trim();

  // Verifica se o usuário digitou algo
  if (!palavraChave) {
    divFeedback.textContent = 'Por favor, digite algo para buscar.';
    return;
  }

  // Limpa resultados anteriores e exibe mensagem de carregamento
  divResultados.innerHTML = '';
  divFeedback.textContent = `Buscando por "${palavraChave}"...`;

  try {
    // Faz a chamada para a nossa API no backend
    // Lembre-se que o backend está rodando em http://localhost:3000
    const resposta = await fetch(`http://localhost:3000/api/scrape?keyword=${encodeURIComponent(palavraChave)}`);
    
    // Verifica se a requisição foi bem sucedida
    if (!resposta.ok) {
      throw new Error('Falha ao buscar dados. O servidor respondeu com um erro.');
    }

    // Converte a resposta para JSON
    const produtos = await resposta.json();

    // Limpa a mensagem de feedback
    divFeedback.textContent = '';
    
    // Verifica se algum produto foi encontrado
    if (produtos.length === 0) {
      divFeedback.textContent = 'Nenhum produto encontrado para esta busca.';
      return;
    }
    
    // Para cada produto no array, cria um card e o exibe na tela
    produtos.forEach(produto => {
      const card = document.createElement('div');
      card.className = 'card-produto';
      
      card.innerHTML = `
        <img src="${produto.urlImagem}" alt="Imagem de ${produto.titulo}">
        <h3>${produto.titulo}</h3>
        <div>
            <p><strong>Avaliação:</strong> ${produto.avaliacao}</p>
            <p><strong>Nº de reviews:</strong> ${produto.numAvaliacoes}</p>
        </div>
      `;
      
      divResultados.appendChild(card);
    });

  } catch (erro) {
    console.error('Erro no frontend:', erro);
    divFeedback.textContent = 'Ocorreu um erro ao buscar os produtos. Tente novamente mais tarde.';
  }
});
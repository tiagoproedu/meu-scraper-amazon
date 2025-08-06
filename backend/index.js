// Importa as bibliotecas necessárias
import express from 'express';
import axios from 'axios';
import { JSDOM } from 'jsdom';

// Inicializa o aplicativo Express
const app = express();
const PORTA = 3000; // A porta em que nosso servidor vai rodar

// Middleware para permitir que o frontend (que rodará em outra porta) acesse nossa API
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*'); // Permite qualquer origem
  next();
});

// Define o endpoint principal da nossa API
app.get('/api/scrape', async (req, res) => {
  // Pega a palavra-chave da URL (ex: /api/scrape?keyword=mouse)
  const { keyword } = req.query;

  // Verifica se a palavra-chave foi fornecida
  if (!keyword) {
    return res.status(400).json({ erro: 'A palavra-chave é obrigatória.' });
  }

 try {
    // --- Obter os cookies da página inicial ---
    console.log('Obtendo cookies da página inicial da Amazon...');
    const respostaHomepage = await axios.get('https://www.amazon.com.br/', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
      },
      timeout: 10000
    });

    const cookies = respostaHomepage.headers['set-cookie'];

    // --- Fazer a busca, usando os cookies APENAS SE ELES EXISTIREM ---
    const urlBusca = `https://www.amazon.com.br/s?k=${encodeURIComponent(keyword)}`;
    console.log(`Buscando dados de: ${urlBusca}`);

    // Prepara os cabeçalhos base para a requisição de busca
    const headersBusca = {
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
      'Accept-Encoding': 'gzip, deflate, br',
      'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
      'Host': 'www.amazon.com.br',
      'Upgrade-Insecure-Requests': '1',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
      'Referer': 'https://www.amazon.com.br/'
    };

    // Verifica se a variável 'cookies' é um array e tem conteúdo.
    if (cookies && Array.isArray(cookies)) {
      console.log('Cookies obtidos com sucesso! Anexando à requisição.');
      // Se tivermos cookies, os adicionamos ao cabeçalho da próxima requisição.
      headersBusca['Cookie'] = cookies.join('; ');
    } else {
      console.log('Nenhum cookie foi retornado na primeira requisição. Prosseguindo sem eles.');
    }

    const respostaBusca = await axios.get(urlBusca, {
      headers: headersBusca, // Usa os cabeçalhos que preparamos
      timeout: 15000
    });

    // Pega o HTML da resposta
    const html = respostaBusca.data;

    // Usa JSDOM para transformar o HTML em um objeto que podemos manipular
    const dom = new JSDOM(html);
    const documento = dom.window.document;

    // Array para armazenar os produtos encontrados
    const produtos = [];

    // Seleciona todos os elementos que contêm os resultados de produtos
    // Este seletor é a chave! Ele pode mudar se a Amazon alterar o site.
    documento.querySelectorAll('div[data-component-type="s-search-result"]').forEach(item => {
      // Dentro de cada item, buscamos as informações específicas
      const tituloElemento = item.querySelector('h2 a span');
      const avaliacaoElemento = item.querySelector('.a-icon-alt');
      const numAvaliacoesElemento = item.querySelector('span.a-size-base[dir="auto"]');
      const imagemElemento = item.querySelector('img.s-image');

      // Extrai o texto e os atributos dos elementos encontrados
      const titulo = tituloElemento ? tituloElemento.textContent.trim() : 'Título não encontrado';
      const avaliacao = avaliacaoElemento ? avaliacaoElemento.textContent.trim() : 'Sem avaliação';
      const numAvaliacoes = numAvaliacoesElemento ? numAvaliacoesElemento.textContent.trim() : '0';
      const urlImagem = imagemElemento ? imagemElemento.src : 'Imagem não disponível';

      // Adiciona o objeto do produto ao nosso array, apenas se o título for válido e a imagem existir
      if (tituloElemento && imagemElemento) {
        const titulo = tituloElemento.textContent.trim();
        const avaliacao = avaliacaoElemento ? avaliacaoElemento.textContent.trim() : 'Sem avaliação';
        const numAvaliacoes = numAvaliacoesElemento ? numAvaliacoesElemento.textContent.trim() : '0';
        const urlImagem = imagemElemento.src;

        produtos.push({
          titulo,
          avaliacao,
          numAvaliacoes,
          urlImagem,
        });
      }
    });

    // Se, mesmo com a resposta 200, não encontrarmos produtos, pode ser uma página de CAPTCHA
    if (produtos.length === 0) {
        console.log("Nenhum produto encontrado. A Amazon pode ter retornado uma página de verificação (CAPTCHA).");
        return res.status(500).json({ erro: 'Não foi possível extrair produtos. A Amazon pode ter bloqueado a requisição.' });
    }

    // Retorna os dados coletados como JSON
    res.json(produtos);

  } catch (erro) {
    if (erro.response) {
        // O erro veio da resposta da Amazon (ex: 404, 503)
        console.error(`Erro ao fazer o scraping: Status ${erro.response.status}`);
        res.status(500).json({ erro: `Falha ao buscar os dados da Amazon. Status: ${erro.response.status}` });
    } else {
        // O erro foi na própria requisição (ex: timeout, problema de rede)
        console.error('Erro ao fazer o scraping:', erro.message);
        res.status(500).json({ erro: 'Falha ao buscar os dados da Amazon.' });
    }
  }
});

// Inicia o servidor
app.listen(PORTA, () => {
  console.log(`Servidor backend rodando em http://localhost:${PORTA}`);
});
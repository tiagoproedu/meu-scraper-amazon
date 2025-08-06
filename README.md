# Projeto: Scraper de Produtos da Amazon

## 1. Objetivo do Projeto
O objetivo deste projeto era criar um script simples para extrair listagens de produtos da Amazon a partir de uma palavra-chave, seguindo os requisitos técnicos especificados.

## 2. Tecnologias Utilizadas
Conforme solicitado na tarefa, as seguintes tecnologias foram utilizadas:
* **Backend:** Bun, Express, `axios`, `JSDOM`
* **Frontend:** Vite, HTML, CSS, JavaScript puro

## 3. Como Executar

# Projeto Scraper da Amazon

Este é um projeto simples de web scraping que busca produtos na primeira página de resultados da Amazon com base em uma palavra-chave fornecida pelo usuário. O projeto é dividido em um backend (API) e um frontend (interface do usuário).

## Tecnologias Utilizadas

-   **Backend**:
    -   [Bun](https://bun.sh/) como runtime JavaScript
    -   [Express.js](https://expressjs.com/) para criar o servidor da API
    -   [Axios](https://axios-http.com/) para fazer requisições HTTP para a Amazon
    -   [JSDOM](https://github.com/jsdom/jsdom) para fazer o parsing do HTML retornado

-   **Frontend**:
    -   [Vite](https://vitejs.dev/) para o ambiente de desenvolvimento frontend
    -   HTML5
    -   CSS3
    -   JavaScript puro (Vanilla JS)

## Pré-requisitos

Antes de começar, você precisa ter o [Bun](https://bun.sh/docs/installation) instalado na sua máquina.

## Como Executar o Projeto

Siga os passos abaixo para rodar a aplicação localmente.

### 1. Clonar o Repositório

```bash
git clone <url-do-seu-repositorio>
cd meu-scraper-amazon
```

### 2. Configurar e Rodar o Backend

Abra um terminal e navegue até a pasta `backend`.

```bash
# Entra na pasta do backend
cd backend

# Instala as dependências
bun install

# Inicia o servidor backend
bun run index.js
```

O servidor estará rodando em `http://localhost:3000`. Deixe este terminal aberto.

### 3. Configurar e Rodar o Frontend

Abra um **novo terminal** e navegue até a pasta `frontend`.

```bash
# (A partir da raiz do projeto) Entra na pasta do frontend
cd frontend

# Instala as dependências
bun install

# Inicia o servidor de desenvolvimento do frontend
bun dev
```

O terminal informará a URL para acessar o frontend, geralmente `http://localhost:5173`.

### 4. Usar a Aplicação

Abra `http://localhost:5173` (ou a URL fornecida pelo Vite) no seu navegador. Digite uma palavra-chave na caixa de busca e clique em "Buscar" para ver os resultados.

## 4. Análise do Desafio e Resultados

O projeto foi desenvolvido seguindo estritamente os requisitos da tarefa. O frontend foi construído com sucesso e se comunica perfeitamente com o backend. O backend implementa a lógica para receber a palavra-chave, montar a URL e processar a resposta.

**Desafios Encontrados:**

Durante o desenvolvimento, foi constatado que o site da Amazon possui um sistema de defesa anti-robô (anti-bot) muito avançado. Isso resultou em bloqueios consistentes às requisições feitas via `axios`, manifestados principalmente como erros `503 Service Unavailable` ou pelo retorno de páginas de verificação (CAPTCHA) em vez do conteúdo esperado.

**Tentativas de Solução (Dentro dos Requisitos):**

1.  **Enriquecimento de Headers:** As requisições foram robustecidas com cabeçalhos HTTP (`User-Agent`, `Accept-Language`, etc.) para simular o comportamento de um navegador real.
2.  **Simulação de Sessão com Cookies:** Foi implementada uma lógica de duas etapas para primeiro solicitar cookies de sessão da página inicial da Amazon e, em seguida, utilizá-los na requisição de busca, um padrão de navegação mais humano.

**Conclusão da Análise Técnica:**

Apesar das otimizações, as defesas da Amazon se mostraram robustas demais para serem contornadas de forma **consistente** utilizando apenas a biblioteca `axios`. O projeto, como está, é funcional, mas a obtenção de dados do backend é intermitente e depende da não-ativação dos bloqueios da Amazon em uma dada requisição.

## 5. Próximos Passos e Recomendações
Para garantir o funcionamento estável e 100% confiável do scraper, a recomendação profissional seria a utilização de uma ferramenta de automação de navegador (headless browser), como o `Puppeteer`. Essa abordagem simula um usuário real de forma muito mais fiel, sendo a solução padrão da indústria para contornar defesas anti-bot avançadas.
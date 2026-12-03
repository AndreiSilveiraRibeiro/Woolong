# 🐷 Woolong - Gestão Financeira Inteligente

O Woolong é um aplicativo mobile de gestão financeira focado em privacidade e simplicidade. O grande diferencial do app é o **"Semáforo de Compras"**, uma engine de análise de decisão que cruza os dados de renda e gastos do usuário para dizer se uma compra cabe no orçamento antes de ser realizada.

Este repositório contém o código back-end (API) e o aplicativo mobile.

## 🚀 Tecnologias Utilizadas
*   **Back-end:** Python, Flask, API REST
*   **Front-end Mobile:** React Native, Expo, JavaScript
*   **Banco de Dados:** MySQL
*   **Integrações:** Mercado Pago API (Checkout e Webhooks), SendGrid (E-mail)
*   **Deploy:** Render

## ⚙️ Funcionalidades Principais
*   **Autenticação de Usuários:** Sistema de login e cadastro seguro (sem exigir dados sensíveis de banco na entrada).
*   **Gestão de Assinaturas:** Integração completa com Mercado Pago, incluindo aplicação de cupons de desconto antes da geração da preferência de pagamento.
*   **Webhooks de Pagamento:** Rota para recebimento de notificações em tempo real do Mercado Pago para liberação de acesso do cliente.
*   **API do Semáforo de Compras:** Lógica de negócio que calcula a viabilidade financeira de uma compra com base no histórico do usuário.

## 🔧 Como rodar o projeto localmente

1. Clone o repositório:
   `git clone https://github.com/AndreiSilveiraRibeiro/woolong.git`

2. Acesse a pasta do backend:
   `cd backend`

3. Crie e ative um ambiente virtual:
   `python -m venv venv`
   `source venv/bin/activate` (Linux/Mac) ou `venv\Scripts\activate` (Windows)

4. Instale as dependências:
   `pip install -r requirements.txt`

5. Configure as variáveis de ambiente:
   Crie um arquivo `.env` na raiz da pasta backend seguindo o modelo do `.env.example`.
   *(Nota: Nenhuma chave de API real é exposta neste repositório por questões de segurança).*

6. Inicie o servidor:
   `flask run`

## 📱 O Produto
O aplicativo está publicado e em fase de teste fechado na play store. Caso queira acessar mande mensagem no meu LinkedIn

## 👨‍💻 Autor
Desenvolvido por [Andrei Silveira Ribeiro](https://www.linkedin.com/in/andrei-silveira-ribeiro/).
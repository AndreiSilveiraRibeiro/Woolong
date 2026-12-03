from flask import Flask, request, jsonify, send_file
import pymysql
import os
from dotenv import load_dotenv
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity, get_jwt, JWTManager
from datetime import timedelta
import bcrypt
import secrets
import re
import mercadopago
from datetime import date, datetime, timedelta
from openpyxl import Workbook
from io import BytesIO
from openpyxl.styles import Font, PatternFill, Alignment
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail
import html
from sendgrid.helpers.mail import Mail, From, To
import uuid
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from decimal import Decimal
from functools import wraps

load_dotenv()

url_ngrok = os.getenv("url_ngrok")

app = Flask(__name__)

limiter = Limiter(
    get_remote_address,
    app=app,
    default_limits=[]
)

app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY')
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=1)

jwt = JWTManager(app)

def get_db_connection():

    return pymysql.connect(

        host=os.getenv('db_host'),
        port=int(os.getenv('db_port')),
        user=os.getenv('db_user'),
        password=os.getenv('db_password'),
        database=os.getenv('db_database'),
        ssl_ca='ca.pem',
        cursorclass=pymysql.cursors.DictCursor

    )

def hash_senha(senha):

    return bcrypt.hashpw(senha.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def gerar_link_pagamento(user_id, id_transacao, plano, valor, external_reference):

    sdk = mercadopago.SDK(os.getenv('MP_ACCESS_TOKEN'))

    preferencial = {

        'items': [{

            "title": f"Plano {plano} - Woolong",
            "quantity": 1,
            "currency_id": "BRL",
            "unit_price": float(valor)

        }],

        "external_reference": external_reference,
        "notification_url": f"{url_ngrok}/pagamentos"

    }

    preferencia = sdk.preference().create(preferencial)

    if preferencia.get('status') not in (200, 201):
        print("Erro ao criar preferência:", preferencia)
        raise Exception("Falha ao criar pagamento no Mercado Pago")

    return preferencia['response']['init_point']


def assinatura_ativa_required(fn):

    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):

        user_id = int(get_jwt_identity())

        conn = get_db_connection()

        try:
            with conn.cursor() as cursor:

                cursor.execute(
                    "SELECT ativo FROM usuarios WHERE id_usuario = %s",
                    (user_id,)
                )

                usuario = cursor.fetchone()

                if not usuario or not usuario['ativo']:
                    return jsonify({
                        "erro": "Assinatura inativa. Efetue o pagamento!"
                    }), 403

            return fn(*args, **kwargs)

        finally:
            conn.close()

    return wrapper

def enviar_email(email_destino, token):

    remetente_email = os.getenv("EMAIL_FROM")
    api_key = os.getenv("SENDGRID_API_KEY")
    
    if remetente_email:

        remetente_email = remetente_email.strip()

    assunto = "Confirme seu cadastro no Beebop"
    link = f"{url_ngrok}/verificar/email?token={token}"
    
    corpo = f"""
    Olá!

    Obrigado por se cadastrar no Beebop.
    Para confirmar seu e-mail, clique no link abaixo:

    {link}

    Se você não solicitou este cadastro, ignore este e-mail.

    Atenciosamente,
    Equipe Beebop
    """
    
    if not corpo or not corpo.strip():
        corpo = "Confirme seu cadastro no Beebop."

    try:

        from_email_obj = From(email=remetente_email, name="Woolong")
        
        message = Mail(
            from_email=from_email_obj,
            to_emails=To(email_destino),
            subject=assunto,
            plain_text_content=corpo
        )
        
        sg = SendGridAPIClient(api_key)
        response = sg.send(message)
        print(f"E-mail de cadastro enviado via SendGrid. Status: {response.status_code}")
        return {"resposta": "sucesso"}
    
    except Exception as e:

        if hasattr(e, 'body'):
            print(f"Erro detalhado do SendGrid: {e.body}")
        else:
            print(f"Erro ao enviar e-mail com SendGrid: {e}")
        return {"resposta": "falha"}

def enviar_email_reset(email_destino, token):

    remetente = os.getenv("EMAIL_FROM")
    api_key = os.getenv("SENDGRID_API_KEY")
    
    link = f"{url_ngrok}/redefinir-senha?token={token}"
    assunto = "Redefinir senha - Beebop"
    corpo = f"""
    Olá!

    Recebemos um pedido para redefinir sua senha.
    Para criar uma nova senha, clique no link abaixo:

    {link}

    Este link expira em 15 minutos.

    Se você não solicitou, ignore este e-mail.
    """

    message = Mail(
        from_email=remetente,
        to_emails=email_destino,
        subject=assunto,
        plain_text_content=corpo
    )
    
    try:
        sg = SendGridAPIClient(api_key)
        response = sg.send(message)
        print(f"E-mail enviado via SendGrid. Status: {response.status_code}")
        return {"resposta": "sucesso"}
    except Exception as e:
        print(f"Erro ao enviar e-mail com SendGrid: {e}")
        return {"resposta": "falha"}


from flask import render_template_string

@app.route("/", methods=["GET"])
def inicio():

    return render_template_string("""
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">

        <meta name="description" content="Woolong: aplicativo de organização financeira para acompanhar receitas, despesas e metas.">

        <title>Woolong | Organize hoje</title>

        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }

            body {
                font-family: Arial, sans-serif;
                background: #171E26;
                color: white;
                line-height: 1.6;
            }

            header {
                padding: 25px 8%;
                border-bottom: 1px solid #293744;
            }

            header h1 {
                color: #D51B1B;
                font-size: 32px;
            }

            .hero {
                text-align: center;
                padding: 100px 20px 75px;
                max-width: 850px;
                margin: auto;
            }

            .hero h2 {
                font-size: clamp(32px, 6vw, 55px);
                margin-bottom: 20px;
            }

            .hero p {
                color: #B8C2CC;
                font-size: 18px;
            }

            .destaque {
                color: #E32929;
            }

            .sobre {
                max-width: 1050px;
                margin: auto;
                padding: 50px 20px 90px;
                text-align: center;
            }

            .sobre h2 {
                font-size: 30px;
                margin-bottom: 15px;
            }

            .sobre > p {
                color: #B8C2CC;
                max-width: 700px;
                margin: auto;
            }

            .recursos {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
                gap: 20px;
                margin-top: 45px;
            }

            .card {
                background: #222E39;
                padding: 30px 20px;
                border-radius: 15px;
                border: 1px solid #30404E;
                text-align: left;
            }

            .card h3 {
                color: #F05252;
                margin-bottom: 10px;
            }

            .card p {
                color: #B8C2CC;
                font-size: 14px;
            }

            footer {
                text-align: center;
                padding: 30px 20px;
                background: #111820;
                color: #AAB5C0;
                font-size: 13px;
            }

            footer a {
                color: #E35B5B;
                text-decoration: none;
                margin: 0 8px;
            }
        </style>
    </head>

    <body>

        <header>
            <h1>Woolong</h1>
        </header>

        <main>

            <section class="hero">
                <h2>
                    Organize hoje.
                    <span class="destaque">Construa o amanhã.</span>
                </h2>

                <p>
                    Organize sua vida financeira, acompanhe suas
                    movimentações e tenha mais clareza sobre
                    seus objetivos.
                </p>
            </section>

            <section class="sobre">
                <h2>Conheça o Woolong</h2>

                <p>
                    O Woolong é um aplicativo de organização
                    financeira desenvolvido para ajudar seus
                    usuários a administrar suas finanças de
                    maneira prática e organizada.
                </p>

                <div class="recursos">

                    <div class="card">
                        <h3>Controle financeiro</h3>
                        <p>
                            Registre e acompanhe suas receitas
                            e despesas.
                        </p>
                    </div>

                    <div class="card">
                        <h3>Transações</h3>
                        <p>
                            Organize suas movimentações
                            financeiras.
                        </p>
                    </div>

                    <div class="card">
                        <h3>Metas financeiras</h3>
                        <p>
                            Crie objetivos e acompanhe seu
                            progresso.
                        </p>
                    </div>

                    <div class="card">
                        <h3>Análise financeira</h3>
                        <p>
                            Visualize informações para
                            compreender melhor suas finanças.
                        </p>
                    </div>

                </div>
            </section>

        </main>

        <footer>
            <p>Woolong — Organize hoje. Construa o amanhã.</p>
            <p>Aplicativo de organização financeira.</p>
            <p>Contato: equipe.beebop@gmail.com</p>
        </footer>

    </body>
    </html>
    """)

@app.route("/politica-de-privacidade")
def politica_privacidade():
    return render_template_string("""
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta name="description" content="Política de Privacidade oficial do Woolong. Saiba como seus dados pessoais e financeiros são tratados.">
        <meta name="robots" content="index, follow">
        <title>Política de Privacidade | Woolong</title>

        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }

            body {
                font-family: Arial, sans-serif;
                background: #171E26;
                color: white;
                line-height: 1.7;
            }

            header {
                padding: 25px 8%;
                border-bottom: 1px solid #293744;
            }

            header h1 {
                color: #D51B1B;
                font-size: 32px;
            }

            header p {
                color: #AAB5C0;
                font-size: 13px;
            }

            .hero {
                text-align: center;
                padding: 65px 20px 45px;
                max-width: 900px;
                margin: auto;
            }

            .hero h2 {
                font-size: clamp(30px, 5vw, 42px);
                margin-bottom: 15px;
            }

            .destaque {
                color: #E32929;
            }

            .hero p {
                color: #B8C2CC;
            }

            .container {
                max-width: 950px;
                margin: auto;
                padding: 20px 20px 80px;
            }

            .aviso, .secao {
                background: #222E39;
                border: 1px solid #30404E;
                border-radius: 12px;
                padding: 28px;
                margin-bottom: 20px;
            }

            .aviso {
                border-left: 4px solid #D51B1B;
            }

            .secao h2 {
                color: #F05252;
                font-size: 21px;
                margin-bottom: 15px;
            }

            .secao p, .secao li, .aviso p {
                color: #C5CED7;
                font-size: 14px;
                margin-bottom: 12px;
            }

            .secao ul {
                padding-left: 22px;
            }

            .secao li {
                margin-bottom: 9px;
            }

            .secao a, footer a {
                color: #F05252;
                text-decoration: none;
            }

            .secao a:hover, footer a:hover {
                text-decoration: underline;
            }

            .data {
                color: #8F9BA7;
                font-size: 12px;
            }

            footer {
                text-align: center;
                padding: 30px 20px;
                background: #111820;
                color: #AAB5C0;
                font-size: 13px;
            }

            @media (max-width: 600px) {
                header {
                    padding: 22px 6%;
                }

                .container {
                    padding: 15px 14px 55px;
                }

                .secao, .aviso {
                    padding: 22px 18px;
                }

                .hero {
                    padding: 50px 18px 35px;
                }
            }
        </style>
    </head>

    <body>

        <header>
            <h1>Woolong</h1>
            <p>Organize hoje. Construa o amanhã.</p>
        </header>

        <main>

            <section class="hero">
                <h2>Política de <span class="destaque">Privacidade</span></h2>
                <p>
                    Sua privacidade importa.
                    Conheça como tratamos suas informações
                    ao utilizar o Woolong.
                </p>
            </section>

            <div class="container">

                <div class="aviso">
                    <p>
                        <strong>Nosso compromisso:</strong>
                        o Woolong busca oferecer uma experiência
                        de organização financeira com transparência,
                        responsabilidade e respeito à privacidade.
                    </p>
                </div>

                <section class="secao">
                    <h2>1. Sobre esta Política</h2>
                    <p>
                        Esta Política de Privacidade explica como
                        o Woolong coleta, utiliza, armazena e
                        compartilha informações dos usuários.
                    </p>
                    <p>
                        Ao criar uma conta ou utilizar nossos
                        serviços, você declara estar ciente
                        das práticas descritas neste documento.
                    </p>
                </section>

                <section class="secao">
                    <h2>2. Informações coletadas</h2>
                    <p>
                        Para disponibilizar os recursos do Woolong,
                        podemos coletar e tratar as seguintes
                        informações:
                    </p>
                    <ul>
                        <li>
                            <strong>Dados de cadastro:</strong>
                            nome completo e endereço de e-mail.
                        </li>
                        <li>
                            <strong>Dados de autenticação:</strong>
                            informações necessárias para permitir
                            o acesso à conta, incluindo credenciais.
                        </li>
                        <li>
                            <strong>Dados financeiros:</strong>
                            receitas, despesas, saldos, categorias,
                            movimentações e metas cadastradas
                            pelo próprio usuário.
                        </li>
                        <li>
                            <strong>Dados de assinatura:</strong>
                            plano contratado, situação do pagamento,
                            cupons de desconto e informações
                            relacionadas à assinatura.
                        </li>
                        <li>
                            <strong>Dados de afiliados:</strong>
                            informações necessárias para identificar
                            indicações, cupons utilizados e comissões
                            relacionadas ao programa de afiliados.
                        </li>
                    </ul>
                    <p>
                        O Woolong não exige CPF ou senha bancária
                        para a criação de uma conta.
                    </p>
                    <p>
                        O aplicativo não realiza conexão automática
                        com contas bancárias. As informações
                        financeiras são inseridas manualmente
                        pelos usuários.
                    </p>
                </section>

                <section class="secao">
                    <h2>3. Como utilizamos as informações</h2>
                    <p>Utilizamos as informações para:</p>
                    <ul>
                        <li>Permitir a criação e administração de contas.</li>
                        <li>Disponibilizar ferramentas de organização financeira.</li>
                        <li>Registrar receitas, despesas e movimentações.</li>
                        <li>Calcular e acompanhar metas financeiras.</li>
                        <li>Disponibilizar análises e decisões de compra.</li>
                        <li>Gerar relatórios financeiros.</li>
                        <li>Processar pagamentos e assinaturas.</li>
                        <li>Validar cupons e administrar afiliados.</li>
                        <li>Enviar comunicações relacionadas aos serviços.</li>
                        <li>Manter o funcionamento e a segurança do aplicativo.</li>
                    </ul>
                </section>

                <section class="secao">
                    <h2>4. Informações financeiras</h2>
                    <p>
                        O Woolong permite que os usuários registrem
                        suas próprias informações financeiras para
                        organizar receitas, despesas, movimentações
                        e objetivos pessoais.
                    </p>
                    <p>
                        Essas informações são utilizadas para
                        disponibilizar funcionalidades como
                        acompanhamento financeiro, metas,
                        relatórios e análise de decisões de compra.
                    </p>
                    <p>
                        O usuário é responsável pelas informações
                        que decide inserir no aplicativo.
                    </p>
                </section>

                <section class="secao">
                    <h2>5. Pagamentos e assinaturas</h2>
                    <p>
                        O Woolong utiliza os serviços do Mercado Pago
                        para processar pagamentos e validar transações.
                    </p>
                    <p>
                        Durante uma operação, informações necessárias
                        para identificar e confirmar o pagamento
                        podem ser compartilhadas com o provedor,
                        conforme o funcionamento da integração.
                    </p>
                    <p>
                        O tratamento de informações pelo Mercado Pago
                        também está sujeito à política própria
                        do serviço.
                    </p>
                    <p>
                        Consulte:
                        <a href="https://www.mercadopago.com.br/privacidade"
                           target="_blank"
                           rel="noopener noreferrer">
                            Política de Privacidade do Mercado Pago
                        </a>.
                    </p>
                </section>

                <section class="secao">
                    <h2>6. Compartilhamento de informações</h2>
                    <p>
                        O Woolong não comercializa os dados pessoais
                        dos usuários.
                    </p>
                    <p>
                        Algumas informações podem ser compartilhadas
                        ou processadas por terceiros quando necessário
                        para o funcionamento dos serviços, incluindo:
                    </p>
                    <ul>
                        <li>
                            <strong>Mercado Pago:</strong>
                            processamento e validação de pagamentos.
                        </li>
                        <li>
                            <strong>Serviços de hospedagem:</strong>
                            infraestrutura necessária para manter
                            o funcionamento do aplicativo e seus
                            serviços, incluindo o Render quando
                            aplicável.
                        </li>
                    </ul>
                    <p>
                        Também poderemos fornecer informações
                        quando necessário para cumprir obrigações
                        legais ou atender determinações de
                        autoridades competentes.
                    </p>
                </section>

                <section class="secao">
                    <h2>7. Armazenamento e segurança</h2>
                    <p>
                        As informações dos usuários são armazenadas
                        em banco de dados administrado pelo Woolong.
                    </p>
                    <p>
                        Adotamos medidas técnicas e organizacionais
                        destinadas a proteger as informações contra
                        acessos não autorizados, alterações indevidas,
                        perdas e divulgações não autorizadas.
                    </p>
                    <p>
                        O acesso às informações é limitado conforme
                        as necessidades de funcionamento e
                        administração dos serviços.
                    </p>
                    <p>
                        Apesar dos cuidados adotados, nenhum sistema
                        eletrônico pode garantir segurança absoluta.
                    </p>
                </section>

                <section class="secao">
                    <h2>8. Análise e rastreamento</h2>
                    <p>
                        Atualmente, o Woolong não utiliza ferramentas
                        de Analytics ou rastreamento de comportamento
                        para análise publicitária ou acompanhamento
                        estatístico dos usuários.
                    </p>
                </section>

                <section class="secao">
                    <h2>9. Retenção e exclusão de dados</h2>
                    <p>
                        As informações são mantidas pelo período
                        necessário para disponibilizar os serviços,
                        administrar as contas e cumprir obrigações
                        legais aplicáveis.
                    </p>
                    <p>
                        O usuário pode solicitar a exclusão de sua
                        conta diretamente pelo aplicativo.
                    </p>
                    <p>
                        Também disponibilizamos uma página externa
                        para iniciar uma solicitação de exclusão:
                    </p>
                    <p>
                        <a href="/excluir-conta">
                            Solicitar exclusão da conta Woolong
                        </a>.
                    </p>
                    <p>
                        Após a solicitação, os dados pessoais
                        associados à conta serão excluídos,
                        ressalvadas as informações cuja conservação
                        seja exigida ou permitida pela legislação.
                    </p>
                </section>

                <section class="secao">
                    <h2>10. Direitos dos usuários</h2>
                    <p>
                        Nos termos da Lei Geral de Proteção de
                        Dados Pessoais (LGPD), os usuários podem
                        exercer, quando aplicável, direitos como:
                    </p>
                    <ul>
                        <li>Confirmar a existência de tratamento de dados.</li>
                        <li>Solicitar acesso às informações pessoais.</li>
                        <li>Solicitar correção de dados incompletos ou desatualizados.</li>
                        <li>Solicitar anonimização, bloqueio ou eliminação de dados.</li>
                        <li>Obter informações sobre o compartilhamento de dados.</li>
                        <li>Revogar consentimentos, quando aplicável.</li>
                    </ul>
                    <p>
                        Para exercer seus direitos, entre em contato:
                        <a href="mailto:equipe.beebop@gmail.com">
                            equipe.beebop@gmail.com
                        </a>.
                    </p>
                </section>

                <section class="secao">
                    <h2>11. Serviços de terceiros</h2>
                    <p>
                        Alguns recursos do Woolong dependem de
                        serviços externos, como processamento de
                        pagamentos e infraestrutura tecnológica.
                    </p>
                    <p>
                        Esses serviços possuem suas próprias
                        políticas e condições de tratamento
                        de informações.
                    </p>
                </section>

                <section class="secao">
                    <h2>12. Alterações nesta Política</h2>
                    <p>
                        Esta Política de Privacidade poderá ser
                        atualizada para refletir mudanças nas
                        funcionalidades, serviços ou práticas
                        de tratamento de informações do Woolong.
                    </p>
                    <p>
                        A versão atualizada será disponibilizada
                        nesta página.
                    </p>
                </section>

                <section class="secao">
                    <h2>13. Contato e responsável</h2>
                    <p>
                        O responsável pelo Woolong é uma pessoa
                        física, que atua como responsável pelo
                        tratamento dos dados pessoais relacionados
                        ao aplicativo.
                    </p>
                    <p>
                        Para dúvidas, solicitações ou questões
                        relacionadas à privacidade:
                    </p>
                    <p>
                        <strong>E-mail:</strong>
                        <a href="mailto:equipe.beebop@gmail.com">
                            equipe.beebop@gmail.com
                        </a>
                    </p>
                </section>

                <p class="data">
                    Última atualização: 27 de novembro de 2026.
                </p>

            </div>
        </main>

        <footer>
            <p>Woolong — Organize hoje. Construa o amanhã.</p>
            <p>Privacidade e transparência.</p>
            <p>
                <a href="mailto:equipe.beebop@gmail.com">
                    equipe.beebop@gmail.com
                </a>
            </p>
        </footer>

    </body>
    </html>
    """)

@app.route("/ativar/email", methods=['POST'])
@jwt_required()
def ativar_email():
    
    user_id = int(get_jwt_identity())

    if not url_ngrok:

        return jsonify({'erro': 'Configuração de URL ausente'}), 500

    conn = get_db_connection()

    try:

        with conn.cursor() as cursor:

            cursor.execute(
                "SELECT email, verificacao_email FROM usuarios WHERE id_usuario = %s",
                (user_id,)
            )
            resultado = cursor.fetchone()

            if not resultado:

                return jsonify({'erro': 'Usuário não encontrado'}), 404
            
            if resultado['verificacao_email']:

                return jsonify({"resposta": "Email já ativado!"}), 200

            email_destino = resultado['email']
            token = secrets.token_urlsafe(32)
            
            cursor.execute(
                "UPDATE usuarios SET token_verificacao = %s, verificacao_email = FALSE WHERE id_usuario = %s",
                (token, user_id)
            )
            conn.commit() 

            respostas = enviar_email(email_destino, token)

            return jsonify({
                "resposta": f"Ativação enviada com sucesso para {email_destino}",
                "email_resposta": respostas
            }), 200

    except Exception as e:
        print(f"Erro ao enviar email: {e}")
        return jsonify({"erro": "Falha ao enviar email"}), 500

    finally:
        conn.close()

@app.route("/gerar-pagamento", methods=['POST'])
@jwt_required()
def rota_gerar_pagamento():

    user_id = int(get_jwt_identity())

    if not request.is_json:
        return jsonify({"erro": "Content-Type deve ser application/json"}), 400

    dados = request.get_json(silent=True)

    if not isinstance(dados, dict):

        return jsonify({"erro": "JSON inválido"}), 400

    conn = get_db_connection()

    cupons = dados.get("cupom")

    if not isinstance(cupons, str) or not cupons.strip():

        cupons = None

    cupom_aplicado = None

    valor = 0

    try:

        with conn.cursor() as cursor:

            cursor.execute(

                "SELECT pf, ativo FROM usuarios WHERE id_usuario = %s",
                (user_id,)

            )

            resultado = cursor.fetchone()

            if not resultado:

                return jsonify({"erro": "Usuario não encontrado!"}), 404

            if not resultado['pf']:

                return jsonify({"erro": "Usuario sem plano adicionado!"}), 404

            valor = 24.90

            if cupons:

                cursor.execute(

                    "SELECT nome FROM cupons WHERE nome = %s",
                    (cupons,)
                )

                cupom_encontrado = cursor.fetchone()

                if cupom_encontrado:

                    valor = round(valor * 0.90, 2)

                    cupom_aplicado = cupons

            plano = 'PF'

            cursor.execute("""
                SELECT id_transacao
                FROM pagamentos
                WHERE id_usuario = %s
                AND status = 'pendente'
                ORDER BY data_criacao DESC
                LIMIT 1
            """, (user_id,))

            resposta = cursor.fetchone()

            if not resposta:

                return jsonify({"erro": "Nenhum pagamento pendente encontrado"}), 404

            id_transacao = resposta['id_transacao']

            cursor.execute("SELECT status, pagamento_expira FROM pagamentos WHERE id_transacao = %s", (id_transacao,))

            res = cursor.fetchone()

            if not res:
                
                return jsonify({"erro": "Pagamento não encontrado"}), 404

            if res['status'] == 'pago':

                if res:

                    expira = res['pagamento_expira']

                    if expira > datetime.now():

                        return jsonify({"erro": "Assinatura ainda não expirou!"}), 409

            external_reference = f"{user_id}_{id_transacao}_{uuid.uuid4().hex}"

            link = gerar_link_pagamento(

                user_id,
                id_transacao,
                plano,
                valor,
                external_reference

            )

            cursor.execute("""
                UPDATE pagamentos
                SET valor = %s,
                    external_reference = %s
                WHERE id_usuario = %s
                AND id_transacao = %s
                AND status = 'pendente'
            """, (valor, external_reference, user_id, id_transacao))

            if cursor.rowcount != 1:

                conn.rollback()
                return jsonify({"erro": "Não foi possível atualizar o pagamento"}), 500

            cursor.execute(
                "UPDATE usuarios SET cupom = %s WHERE id_usuario = %s",
                (cupom_aplicado, user_id)
            )

            conn.commit()

            return jsonify({'link': link}), 200

    except Exception as e:

        conn.rollback()
        print(f"Erro ao gerar pagamento: {e}")

        return jsonify({
            'erro': 'Não foi possível gerar o pagamento'
        }), 500

    finally:

        conn.close()

@app.route('/pagamentos', methods=['POST'])
def webhook_pagamento():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):

        return '', 400

    if data.get('type') != 'payment':

        return '', 200

    payment_data = data.get('data')

    if not isinstance(payment_data, dict) or not payment_data.get('id'):
        return '', 400

    payment_id = payment_data['id']
    print("📩 Webhook recebido:", data)

    sdk = mercadopago.SDK(os.getenv('MP_ACCESS_TOKEN'))
    payment_info = sdk.payment().get(payment_id)

    if payment_info.get('status') != 200:

        print("Erro ao consultar pagamento:", payment_info)
        return '', 500

    payment = payment_info.get('response')

    if not isinstance(payment, dict):

        print("Resposta inválida do Mercado Pago:", payment_info)
        return '', 500

    if payment.get('status') != 'approved':

        print(
            f"⚠️ Pagamento {payment_id} não aprovado: "
            f"{payment.get('status')}"
        )
        return '', 200

    if not isinstance(payment, dict):

        print("Resposta inválida do Mercado Pago:", payment_info)
        return '', 500

    external_ref = payment.get('external_reference')

    if not external_ref:
        print("❌ Pagamento sem external_reference")
        return '', 200

    conn = get_db_connection()

    try:

        with conn.cursor() as cursor:

            cursor.execute("""
                SELECT id_usuario, id_transacao, valor
                FROM pagamentos
                WHERE external_reference = %s
                AND status = 'pendente'
            """, (external_ref,))

            resultado = cursor.fetchone()

            if not resultado:

                print(
                    f"⚠️ Pagamento {payment_id} ignorado: "
                    "referência antiga ou não encontrada"
                )

                return '', 200

            user_id = resultado['id_usuario']
            id_transacao = resultado['id_transacao']

            if payment.get('currency_id') != 'BRL':

                print("Pagamento ignorado: moeda inválida")
                return '', 200

            try:

                valor_mp = Decimal(str(payment.get('transaction_amount'))).quantize(
                    Decimal('0.01')
                )

                valor_banco = Decimal(str(resultado['valor'])).quantize(
                    Decimal('0.01')
                )

            except Exception:

                print("Pagamento ignorado: valor inválido")
                return '', 200

            if valor_mp != valor_banco:

                print("Pagamento ignorado: valor diferente do registrado")

                return '', 200

            cursor.execute("""
                UPDATE pagamentos
                SET status = 'pago',
                    data_pagamento = NOW(),
                    pagamento_expira = DATE_ADD(NOW(), INTERVAL 1 MONTH),
                    external_reference = NULL
                WHERE id_usuario = %s
                AND id_transacao = %s
                AND external_reference = %s
                AND status = 'pendente'
            """, (user_id, id_transacao, external_ref))

            if cursor.rowcount == 1:

                cursor.execute("""
                    UPDATE usuarios
                    SET ativo = TRUE
                    WHERE id_usuario = %s
                """, (user_id,))

                cursor.execute("""
                    SELECT cupom
                    FROM usuarios
                    WHERE id_usuario = %s
                """, (user_id,))

                resultado_cupom = cursor.fetchone()

                if resultado_cupom and resultado_cupom['cupom']:

                    codigo = resultado_cupom['cupom']

                    cursor.execute("""
                        UPDATE cupons
                        SET quantidade = quantidade + 1
                        WHERE nome = %s
                    """, (codigo,))

                    if cursor.rowcount == 1:

                        cursor.execute("""
                            UPDATE usuarios
                            SET cupom = NULL
                            WHERE id_usuario = %s
                        """, (user_id,))

                conn.commit()

                print(f"Pagamento aprovado para usuário {user_id}")

            else:

                conn.rollback()

                print(
                    f"Pagamento {payment_id} ignorado: "
                    "tentativa já processada ou substituída"
                )

    except Exception as e:

        conn.rollback()
        print(f"Erro ao atualizar banco: {e}")
        return '', 500

    finally:
        conn.close()

    return '', 200


def status_pagamento(id, cursor):

    user_id = int(id)

    cursor.execute("""
        SELECT id_transacao, valor, status, external_reference
        FROM pagamentos
        WHERE id_usuario = %s
        LIMIT 1
    """, (user_id,))

    pagamento = cursor.fetchone()

    if not pagamento or not pagamento['external_reference']:

        return False

    if pagamento['status'] != 'pendente':

        return False

    external_reference = pagamento['external_reference']

    sdk = mercadopago.SDK(os.getenv('MP_ACCESS_TOKEN'))

    consulta = sdk.payment().search({
        "external_reference": external_reference
    })

    if consulta.get('status') != 200:

        raise Exception("Erro ao consultar pagamentos no Mercado Pago")

    resposta_mp = consulta.get('response', {})
    pagamentos_mp = resposta_mp.get('results', [])

    pagamento_aprovado = None

    for item in pagamentos_mp:

        if item.get('external_reference') != external_reference:

            continue

        if item.get('status') != 'approved':

            continue

        if item.get('currency_id') != 'BRL':

            continue

        try:

            valor_mp = Decimal(
                str(item.get('transaction_amount'))
            ).quantize(Decimal('0.01'))

            valor_banco = Decimal(
                str(pagamento['valor'])
            ).quantize(Decimal('0.01'))

        except (ValueError, TypeError, ArithmeticError):

            continue

        valor_banco = Decimal(str(pagamento['valor'])).quantize(
            Decimal('0.01')
        )

        if valor_mp != valor_banco:

            continue

        pagamento_aprovado = item

        break

    if not pagamento_aprovado:

        return False

    cursor.execute("""
        UPDATE pagamentos
        SET status = 'pago',
            data_pagamento = NOW(),
            pagamento_expira = DATE_ADD(NOW(), INTERVAL 1 MONTH),
            external_reference = NULL
        WHERE id_usuario = %s
        AND id_transacao = %s
        AND external_reference = %s
        AND status = 'pendente'
    """, (
        user_id,
        pagamento['id_transacao'],
        external_reference
    ))

    if cursor.rowcount != 1:
        
        return False

    cursor.execute("""
        UPDATE usuarios
        SET ativo = TRUE
        WHERE id_usuario = %s
    """, (user_id,))

    cursor.execute("""
        SELECT cupom
        FROM usuarios
        WHERE id_usuario = %s
    """, (user_id,))

    resultado_cupom = cursor.fetchone()

    if resultado_cupom and resultado_cupom['cupom']:

        codigo = resultado_cupom['cupom']

        cursor.execute("""
            UPDATE cupons
            SET quantidade = quantidade + 1
            WHERE nome = %s
        """, (codigo,))

        if cursor.rowcount == 1:

            cursor.execute("""
                UPDATE usuarios
                SET cupom = NULL
                WHERE id_usuario = %s
            """, (user_id,))

    return True

@app.route('/autenticacao/registrar', methods=['POST'])
@limiter.limit("3 per minute")
def registro():

    if not request.is_json:

        return jsonify({"erro": "Content-Type deve ser application/json"}), 400

    resposta = request.get_json()

    if not resposta:
    
            return jsonify({"erro": "Dados vazios ou invalidos"}), 400

    campos_obrigatorios = ['nome', 'email', 'senha', 'telefone', 'pf']

    for campo in campos_obrigatorios:

        if campo not in resposta:

            return jsonify({"erro": f"Campo '{campo}' é obrigatório"}), 400

    nome = resposta['nome']
    senha = resposta['senha']
    email = resposta['email']
    telefone = resposta['telefone']
    pf = resposta['pf']
    cupons = resposta.get('cupom', '')

    if not isinstance(cupons, str) or not cupons.strip():

        cupons = None

    if not isinstance(nome, str):

        return jsonify({"erro": "Nome inválido"}), 400

    if not re.fullmatch(r"[A-Za-zÀ-ÿ\s'-]+", nome):

        return jsonify({"erro": "O nome contém caracteres inválidos"}), 400

    if not isinstance(senha, str):
        
            return jsonify ({"erro": "Senha inválida"}), 400

    conn = get_db_connection()

    try:

        with conn.cursor() as cursor:

            cursor.execute("SELECT id_usuario FROM usuarios WHERE email = %s", (email, ))

            if cursor.fetchone():

                return jsonify({"erro": "Este email já está cadastrado"}), 400

            cursor.execute("SELECT id_usuario FROM usuarios WHERE telefone = %s", (telefone, ))

            if cursor.fetchone():

                return jsonify({"erro": "Este telefone já está cadastrado"}), 400

            if not re.match(r"^\(\d{2}\)\s\d{5}-\d{4}$", telefone):

                return jsonify({"erro": "O formato do numero ta errado!"}), 400

            if not re.match(r"[\w\.-]+@[\w\.-]+\.\w+$", email):
            
                return jsonify({"erro": "O formato do email ta errado!"}), 400

            if len(senha) < 6:

                return jsonify({"erro": "A senha deve ter pelo menos 6 caracteres"}), 400

            if len(nome) < 3:

                return jsonify({"erro": "O nome deve conter pelo menos 3 caracteres"}), 400

            if not pf:

                return jsonify({"erro": "Selecione uma opção, ou pf!"}), 400

            senha_bite = senha.encode('utf-8')
            salt = bcrypt.gensalt(rounds=12)
            senha_hash = bcrypt.hashpw(senha_bite, salt).decode('utf-8')
            token_verificacao = secrets.token_urlsafe(32)

            id_transacao = secrets.randbelow(10**15 - 1) + 1

            plano = 'PF'

            valor = 24.90

            if cupons:

                cursor.execute(
                    "SELECT nome FROM cupons WHERE nome = %s",
                    (cupons,)
                )

                cupom_encontrado = cursor.fetchone()

                if cupom_encontrado:
                    valor = round(valor * 0.90, 2)
                    cupons = cupom_encontrado['codigo']
                else:
                    cupons = None

            cursor.execute("INSERT INTO usuarios (nome, email, senha, pf, telefone, ultimo_login, ativo, token_verificacao, verificacao_email, cupom) VALUES (%s,%s ,%s,%s,%s, NULL, FALSE, %s, FALSE, %s)", (nome, email, senha_hash, pf, telefone, token_verificacao, cupons))

            user_id = cursor.lastrowid

            external_reference = f"{user_id}_{id_transacao}_{uuid.uuid4().hex}"

            cursor.execute("INSERT INTO pagamentos (id_usuario, id_transacao, valor, plano_escolhido, status, data_criacao, data_pagamento, data_expiracao, pagamento_expira, external_reference) VALUES (%s,%s,%s,%s,%s, NOW(), NULL, (NOW() +  INTERVAL 1 DAY), (NOW() + INTERVAL 1 MONTH), %s)", (user_id, id_transacao, valor, plano, 'pendente', external_reference))

            conn.commit()

            link = gerar_link_pagamento(user_id, id_transacao, plano, valor, external_reference)

            respostas = enviar_email(email, token_verificacao)

            return jsonify({
            
                'msg': "Usuário criado com sucesso! Verifique seu email para ativar a conta.",
                "id_usuario": user_id,
                "link": link,
                "email_resposta": respostas,

            }), 201

    except Exception as e:

        print(f"Erro no cadastro: {e}")
        return jsonify({"erro": "Erro interno no servidor"}), 500

    finally: 
        
        conn.close()

@app.route('/verificar/email', methods=['GET'])
def verificar_email():

    token = request.args.get('token')

    if not token:

        return jsonify({"erro": "Token não fornecido"}), 400

    conn = get_db_connection()

    try:

        with conn.cursor() as cursor:

            cursor.execute(
                "SELECT id_usuario FROM usuarios WHERE token_verificacao = %s AND verificacao_email = FALSE",
                (token,)
            )
            usuario = cursor.fetchone()

            if not usuario:

                return jsonify({"erro": "Token inválido ou já utilizado"}), 400

            cursor.execute(
                "UPDATE usuarios SET verificacao_email = TRUE WHERE id_usuario = %s",
                (usuario['id_usuario'],)
            )

            conn.commit()

            return jsonify({"msg": "Email verificado com sucesso!"}), 200
        
    finally:

        conn.close()

@app.route('/autenticacao/login', methods=['POST'])
def login():

    dados = request.get_json()

    if not dados:

        return jsonify({"erro": "JSON inválido"}), 400

    nome = dados.get('nome')
    senha = dados.get('senha')

    if not nome:

        return jsonify({"erro": "Nome de usuário é obrigatório"}), 400
    
    if not senha:

        return jsonify({"erro": "Senha é obrigatória"}), 400

    conn = get_db_connection()

    try:

        with conn.cursor() as cursor:

            cursor.execute("SELECT id_usuario, senha FROM usuarios WHERE nome = %s", (nome,))

            breve = cursor.fetchone()

            if not breve:
                
                return jsonify({"erro": "Nenhum registro encontrado"}), 401

            if not bcrypt.checkpw(senha.encode('utf-8'), breve['senha'].encode('utf-8')):
                            
                return jsonify({"erro": "senha inválidas"}), 401

            id = breve['id_usuario']
                        
            status_pagamento(id, cursor)

            cursor.execute("SELECT id_usuario, nome, email, senha, pf, pj, ativo, verificacao_email FROM usuarios WHERE nome = %s", (nome,))
            
            usuario = cursor.fetchone()

            if not usuario:
                            
                return jsonify({"erro": "Usuario nao encontrado"}), 401

            cursor.execute("SELECT id_transacao, valor, plano_escolhido, pagamento_expira FROM pagamentos WHERE id_usuario = %s", (id, ))
            resultado = cursor.fetchone()

            if not resultado or not resultado['pagamento_expira']:

                return jsonify({"erro": "Pagamento não encontrado"}), 404

            if usuario['pf'] and usuario['pj']:

                plano = "AM"

            elif usuario['pf']:

                plano = "PF"

            else:

                plano = "PJ"
            
            expira = resultado['pagamento_expira']

            if expira <= datetime.now():

                cursor.execute(
                    "UPDATE usuarios SET ativo = 0 WHERE id_usuario = %s",
                    (id,)
                )

                cursor.execute(
                    "UPDATE pagamentos SET status = 'pendente' WHERE id_usuario = %s AND id_transacao = %s",
                    (id, resultado['id_transacao'])
                )

                conn.commit()

                if not usuario['ativo']:
                
                    return jsonify({
    
                        "erro": "Pagamento pendente",
                        "access_token": create_access_token(identity=str(id)),
                        "user_id": id,
                        "nome": usuario['nome'],
                        "email_verificacao": usuario['verificacao_email'],
                        "ativo": False
    
                    }), 200

                token = create_access_token(identity=str(id))

                return jsonify({

                    "erro": "Assinatura expiro",
                    "user_id": id,
                    "nome": usuario['nome'],
                    "email_verificacao": usuario['verificacao_email'],
                    "ativo": False,
                    "access_token": create_access_token(identity=str(id)),

                }), 200

            cursor.execute("UPDATE usuarios SET ultimo_login = NOW() WHERE id_usuario = %s", (usuario['id_usuario'], ))
            conn.commit()

            token = create_access_token(

                identity=str(usuario['id_usuario'])

            )

            return jsonify({

                "access_token": token,
                "user_id": usuario['id_usuario'],
                "nome": usuario['nome'],
                "email_verificacao": usuario['verificacao_email'],
                "plano": plano,
                "email": usuario['email'],
                "pf": usuario['pf'],
                "ativo": usuario['ativo']

            }), 200

    except pymysql.err.OperationalError as e:

        print(f"❌ Erro de conexão com o BDD: {e}")

        return jsonify({"erro": "Banco de dados indisponível"}), 503
    
    except Exception as e:

        print(f"❌ Erro inesperado: {e}")

        return jsonify({"erro": "Erro interno no servidor"}), 500
    
    finally:
        
        conn.close()

@app.route("/transacoes/pf", methods=['POST'])
@assinatura_ativa_required
def criar_transacoes_pf():

    user_id = int(get_jwt_identity())
    data = request.get_json()

    if not isinstance(data, dict):

        return jsonify({"erro": "JSON inválido"}), 400

    required = ['nome', 'valor', 'quantidade','data', 'tipo_valor', 'categoria', 'tipo_pagamento', 'entrada']

    for campo in required:

        if campo not in data:

            return jsonify({"erro": f"Campo '{campo}' é obrigatório"}), 400
        
    parcelas = data.get('parcelas', 1)

    juros = data.get('juros')

    entrada = data.get('entrada')

    if not isinstance(parcelas, int) or isinstance(parcelas, bool) or parcelas < 1:

        return jsonify({"erro": "Número de parcelas deve ser um inteiro positivo"}), 400

    conn = get_db_connection()
    
    if not conn:

        return jsonify({"erro": "Falha em conectar com o banco de dados!"}), 503

    try:

        with conn.cursor() as cursor:

            sql = """
            INSERT INTO tabela_pf 
                (id_usuario, nome, valor, quantidade, data, tipo_valor, categoria, tipo_pagamento, parcelas, juros, entrada)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """

            cursor.execute(sql, (

                user_id,
                data['nome'],
                data['valor'],
                data['quantidade'],
                data['data'],
                data['tipo_valor'],
                data['categoria'],
                data['tipo_pagamento'],
                parcelas,
                juros,
                entrada,

            ))
            conn.commit()
            novo_id = cursor.lastrowid
            return jsonify({"msg": "Transação PF criada com sucesso", "id": novo_id}), 201

    except Exception as e:

        return jsonify({"erro": "Erro interno ao salvar transação"}), 500

    finally:

        conn.close()

@app.route("/transacoes/pj", methods=['POST'])
@assinatura_ativa_required
def criar_transacoes_pj():

    user_id = int(get_jwt_identity())

    data = request.get_json()

    if not isinstance(data, dict):

        return jsonify({"erro": "JSON inválido"}), 400

    required = ['nome', 'valor', 'data', 'tipo_valor', 'categoria', 'tipo_pagamento', 'forma_pagamento', 'status']

    for campo in required:

        if campo not in data:

            return jsonify({"erro": f"Campo '{campo}' é obrigatório"}), 400

    parcelas = data.get('parcelas', 1)
    juros = data.get('juros')
    observacao = data.get('observacao')
    data_vencimento = data.get('data_vencimento')

    if not isinstance(parcelas, int) or isinstance(parcelas, bool) or parcelas < 1:

        return jsonify({"erro": "Número de parcelas deve ser um inteiro positivo"}), 400

    conn = get_db_connection()

    if not conn:

        return jsonify({"erro": "Falha em conectar com o banco de dados!"}), 503

    try:

        with conn.cursor() as cursor:

            sql = """

                INSERT INTO tabela_pj 
                (id_usuario, nome, valor, data, tipo_valor, categoria, tipo_pagamento, 
                 forma_pagamento, status, parcelas, juros, observacao, data_vencimento)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                
            """
            cursor.execute(sql, (
                user_id,
                data['nome'],
                data['valor'],
                data['data'],
                data['tipo_valor'],
                data['categoria'],
                data['tipo_pagamento'],
                data['forma_pagamento'],
                data['status'],
                parcelas,
                juros,
                observacao,
                data_vencimento
            ))

            conn.commit()
            novo_id = cursor.lastrowid
            return jsonify({"msg": "Transação PJ criada com sucesso", "id": novo_id}), 201
        
    except Exception as e:

        print(f"Erro ao salvar transação PJ: {e}")

        return jsonify({"erro": "Erro interno ao salvar transação"}), 500
    
    finally:
        
        conn.close()

@app.route("/transacoes/meta", methods=['POST'])
@assinatura_ativa_required
def criar_transacoes_meta():

    user_id = int(get_jwt_identity())
    data = request.get_json()

    if not isinstance(data, dict):

        return jsonify({"erro": "JSON inválido"}), 400

    required = ['nome', 'valor']

    for campo in required:

        if campo not in data:

            return jsonify({

                "erro": f"Campo '{campo}' é obrigatório"
                
            }), 400

    conn = get_db_connection()

    if not conn:

        return jsonify({"erro": "Falha em conectar com o banco de dados!"}), 503

    try:

        with conn.cursor() as cursor:

            sql = """
            INSERT INTO metas (id_usuario, nome, valor) VALUES (%s, %s, %s)
            """

            cursor.execute(sql, (

                user_id,
                data['nome'],
                data['valor'],

            ))

            conn.commit()

            cursor.execute("SELECT nome FROM metas WHERE id_usuario = %s", (user_id, ))
            resposta = cursor.fetchall()

            if resposta == False:

                resposta = ''

            return jsonify({
                
                "msg": "Meta criada com sucesso",
                "metas": resposta
                
                }), 201

    except Exception as e:

        return jsonify({"erro": "Erro interno ao salvar meta"}), 500

    finally:

        conn.close()

@app.route("/metas", methods=['GET'])
@assinatura_ativa_required
def metas():

    user_id = int(get_jwt_identity())
    conn = get_db_connection()

    try:


        with conn.cursor() as cursor:

            cursor.execute("SELECT nome FROM metas WHERE id_usuario = %s", (user_id, ))
            resposta = cursor.fetchall()

            if resposta == False:

                resposta = ''

            return jsonify({'metas': resposta}), 201

    except Exception as e:
    
        print(f"❌ Erro: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({"erro": str(e)}), 500
    
    finally:

        conn.close()

@app.route("/transacoes", methods=['GET'])
@assinatura_ativa_required
def listar_transacoes():

    user_id = int(get_jwt_identity())
    ultimo_id = request.args.get('ultimo_id', type=int, default=0)
    limit = request.args.get('limit', type=int, default=50)
    offset = request.args.get('offset', type=int, default=0)

    conn = get_db_connection()

    try:

        with conn.cursor() as cursor:

            if ultimo_id > 0:

                cursor.execute("""
                    SELECT *, id_pf AS id
                    FROM tabela_pf
                    WHERE id_usuario = %s AND id_pf > %s
                    AND MONTH(data) = MONTH(CURDATE())
                    AND YEAR(data) = YEAR(CURDATE())
                    ORDER BY id_pf ASC
                """, (user_id, ultimo_id))

                pf = cursor.fetchall()

            else:

                cursor.execute("""
                    SELECT *, id_pf AS id
                    FROM tabela_pf
                    WHERE id_usuario = %s
                    AND MONTH(data) = MONTH(CURDATE())
                    AND YEAR(data) = YEAR(CURDATE())
                    ORDER BY id_pf DESC
                    LIMIT %s OFFSET %s
                """, (user_id, limit, offset))

                pf = cursor.fetchall()

            cursor.execute("""SELECT COALESCE(SUM(CASE WHEN tipo_valor = 'Ganho' THEN valor ELSE 0 END) - 
            SUM(CASE WHEN tipo_valor = 'Gasto' THEN valor ELSE 0 END), 0) AS saldo 
            FROM tabela_pf WHERE id_usuario = %s
            AND MONTH(data) = MONTH(CURDATE())
            AND YEAR(data) = YEAR(CURDATE())""", (user_id, ))
            resposta = cursor.fetchone()
            saldo = resposta['saldo']

            cursor.execute("""
            SELECT COALESCE(SUM(CASE WHEN tipo_valor = 'Ganho' THEN valor ELSE 0 END), 0) AS ganho,
            COALESCE(SUM(CASE WHEN tipo_valor = 'Gasto' THEN valor ELSE 0 END), 0) AS gasto
            FROM tabela_pf WHERE id_usuario = %s
            AND MONTH(data) = MONTH(CURDATE())
            AND YEAR(data) = YEAR(CURDATE())""", (user_id, ))
            novaresposta = cursor.fetchone()
            gasto = novaresposta['gasto']
            ganho = novaresposta['ganho']

            return jsonify({

                "pf": pf,
                'saldo': saldo,
                'ganho': ganho,
                'gasto': gasto,

                }), 200

    except Exception as e:

        print(f"❌ Erro: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({"erro": str(e)}), 500
    
    finally:

        conn.close()

@app.route("/transacoes/<int:id_transacao>", methods=['DELETE'])
@assinatura_ativa_required
def deletar(id_transacao):

    user_id = int(get_jwt_identity())
    conn = get_db_connection()

    try:

        with conn.cursor() as cursor:

            cursor.execute("DELETE FROM tabela_pf WHERE id_pf = %s AND id_usuario = %s", (id_transacao, user_id))
            if cursor.rowcount == 0:

                cursor.execute("DELETE FROM tabela_pj WHERE id_pj = %s AND id_usuario = %s", (id_transacao, user_id))

            if cursor.rowcount == 0:

                return jsonify({"erro": "Transação não encontrada"}), 404

            conn.commit()

            return jsonify({"sucesso": "apagado com sucesso"}), 200

    except Exception as e:

        return jsonify({"erro": str(e)}), 500

    finally:

        conn.close()

@app.route("/metas/<int:id_meta>", methods=['DELETE'])
@assinatura_ativa_required
def deletar_meta(id_meta):

    user_id = int(get_jwt_identity())
    conn = get_db_connection()

    try:

        with conn.cursor() as cursor:

            cursor.execute("DELETE FROM metas WHERE id_metas = %s AND id_usuario = %s", (id_meta, user_id))

            if cursor.rowcount == 0:

                return jsonify({"erro": "Transação não encontrada"}), 404

            conn.commit()

            return jsonify({"sucesso": "apagado com sucesso"}), 200

    except Exception as e:

        return jsonify({"erro": str(e)}), 500

    finally:

        conn.close()


@app.route("/usuarios/dados", methods=['GET'])
@jwt_required()
def dados():

    user_id = int(get_jwt_identity())
    conn = get_db_connection()

    try:

        with conn.cursor() as cursor:

            cursor.execute("SELECT nome, email, telefone, administrador, pf, pj FROM usuarios WHERE id_usuario = %s", (user_id,))
            dados_usuario = cursor.fetchone()

            if dados_usuario:
            
                nome = dados_usuario['nome']
                email = dados_usuario['email']
                telefone = dados_usuario['telefone']
                adm = dados_usuario['administrador']
                pf = dados_usuario['pf']
                pj = dados_usuario['pj']

                return jsonify({

                    'nome': nome,
                    'email': email,
                    'telefone': telefone,
                    'adm': adm,
                    'pf': pf,
                    'pj': pj,
    
                }), 200

            else:

                return jsonify({'erro': 'Usuario nao encontrado'}), 404

    except Exception as e:

        return jsonify({"erro": "Erro interno"}), 500

    finally:

        conn.close()

@app.route("/adm/usuarios", methods=['GET'])
@jwt_required()
def adm_users():

    user_id = int(get_jwt_identity())
    conn = get_db_connection()

    try:

        with conn.cursor() as cursor:

            cursor.execute("SELECT administrador FROM usuarios WHERE id_usuario = %s", (user_id, ))
            resposta = cursor.fetchone()
            
            if not resposta:

                return jsonify({'erro': 'Usuário não encontrado'}), 404

            if not resposta['administrador']:

                return jsonify({'erro': 'Acesso negado'}), 403

            cursor.execute("""
                SELECT id_usuario, nome, email, telefone, pf, pj, ativo,
                    verificacao_email, administrador
                FROM usuarios
            """)

            usuarios = cursor.fetchall()

            if usuarios:

                return jsonify({

                    'admin': resposta,
                    'lista': usuarios,
                    'quantidade': len(usuarios)

                }), 200

            else:

                return jsonify({
                    
                    'admin': resposta,
                    'msg': 'Nao tem nenhum usuario'
                    
                    }), 200

    except Exception as e:

        print(f"Erro: {e}")
        
        return jsonify({"erro": "Erro interno no servidor"}), 500

    finally:

        conn.close()

@app.route("/adm/receita", methods=['GET'])
@jwt_required()
def adm_receita():

    user_id = int(get_jwt_identity())
    conn = get_db_connection()

    try:

        with conn.cursor() as cursor:

            cursor.execute("SELECT administrador FROM usuarios WHERE id_usuario = %s", (user_id,))
            usuario = cursor.fetchone()
            
            if not usuario or not usuario['administrador']:

                return jsonify({"erro": "Acesso negado. Apenas administradores."}), 403

            cursor.execute("SELECT COALESCE(SUM(valor), 0) as total FROM pagamentos WHERE status = 'pago'")
            receita = cursor.fetchone()

            cursor.execute("""
                SELECT status, COUNT(*) as total 
                FROM pagamentos 
                WHERE status IN ('pago', 'pendente') 
                GROUP BY status
            """)
            status_data = cursor.fetchall()

            pagos = 0
            pendentes = 0

            for row in status_data:
                if row['status'] == 'pago':
                    pagos = row['total']
                elif row['status'] == 'pendente':
                    pendentes = row['total']

            grafico_colunas = {
                "labels": ["Pago", "Pendente"],
                "dados": [pagos, pendentes]
            }

            cursor.execute("""
                SELECT DATE(data_pagamento) as data, SUM(valor) as total 
                FROM pagamentos 
                WHERE status = 'pago' AND data_pagamento IS NOT NULL
                GROUP BY DATE(data_pagamento)
                ORDER BY DATE(data_pagamento) ASC
            """)
            lucro_data = cursor.fetchall()

            lucro_dict = {row['data']: float(row['total']) for row in lucro_data}

            datas = []
            valores = []
            
            hoje = datetime.now().date()

            for i in range(6, -1, -1):

                dia_alvo = hoje - timedelta(days=i)
                
                datas.append(dia_alvo.strftime('%d/%m'))
                
                valores.append(lucro_dict.get(dia_alvo, 0.0))

            grafico_linha = {
                "labels": datas,
                "dados": valores
            }

            cursor.execute("""
                SELECT plano_escolhido, COALESCE(SUM(valor), 0) as total 
                FROM pagamentos 
                WHERE status = 'pago' 
                GROUP BY plano_escolhido
            """)
            planos_data = cursor.fetchall()

            planos_lucro = {"AM": 0.0, "PF": 0.0, "PJ": 0.0}

            for row in planos_data:
                if row['plano_escolhido'] in planos_lucro:
                    planos_lucro[row['plano_escolhido']] = float(row['total'])

            grafico_planos = [
                {
                    "name": "AM",
                    "population": planos_lucro["AM"],
                    "color": "#FFD700", # Dourado
                    "legendFontColor": "#FFFFFF",
                    "legendFontSize": 13
                },
                {
                    "name": "PF",
                    "population": planos_lucro["PF"],
                    "color": "#4BC0C0", # Verde Água
                    "legendFontColor": "#FFFFFF",
                    "legendFontSize": 13
                },
                {
                    "name": "PJ",
                    "population": planos_lucro["PJ"],
                    "color": "#FF6384", # Rosa/Vermelho
                    "legendFontColor": "#FFFFFF",
                    "legendFontSize": 13
                }
            ]

            return jsonify({
                
                "receita": float(receita['total']),
                "grafico_status": grafico_colunas,
                "grafico_lucro": grafico_linha,
                "grafico_planos": grafico_planos
                
            
            }), 200

    except Exception as e:

        print(f"Erro: {e}")
        
        return jsonify({"erro": "Erro interno no servidor"}), 500

    finally:

        conn.close()

@app.route("/usuarios/dados/email", methods=['PUT'])
@jwt_required()
def mudar_email():

    user_id = int(get_jwt_identity())
    data = request.get_json()
    
    if not data:

        return jsonify({"erro": "Dados não enviados"}), 400
    
    email_novo = data.get('email_novo')
    
    if not email_novo:

        return jsonify({"erro": "Email novo é obrigatórios"}), 400
    
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:

            cursor.execute("SELECT email FROM usuarios WHERE id_usuario = %s", (user_id,))
            resposta = cursor.fetchone()

            if resposta is None:

                return jsonify({"erro": "Email antigo não corresponde ao usuário"}), 400
            
            cursor.execute("SELECT id_usuario FROM usuarios WHERE email = %s AND id_usuario != %s", (email_novo, user_id))

            resultado = cursor.fetchone()

            if resultado:
            
                return jsonify({"erro": "Email já utilizado!"}), 400
            
            cursor.execute("UPDATE usuarios SET email = %s, verificacao_email = 0 WHERE id_usuario = %s", (email_novo, user_id))
            
            if cursor.rowcount != 1:

                return jsonify({"erro": "Falha ao atualizar email"}), 500

            conn.commit()

            cursor.execute("SELECT email FROM usuarios WHERE id_usuario = %s", ( user_id,))
            email = cursor.fetchone()
            
            return jsonify({
                
                "mensagem": "Email alterado com sucesso!",
                'email': email
                
                }), 200
            
    except Exception as e:

        conn.rollback()

        print(f"Erro: {e}")

        return jsonify({"erro": "Erro interno no servidor"}), 500
    
    finally:

        conn.close()

@app.route("/usuarios/dados/telefone", methods=['PUT'])
@jwt_required()
def mudar_telefone():

    user_id = int(get_jwt_identity())
    data = request.get_json()
    
    if not data:
        
        return jsonify({"erro": "Dados não enviados"}), 400
    
    telefone_novo = data.get('telefone')
    
    if not telefone_novo:

        return jsonify({"erro": "Telefone novo é obrigatórios"}), 400
    
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:

            cursor.execute("SELECT telefone FROM usuarios WHERE id_usuario = %s", (user_id,))

            if cursor.fetchone() is None:

                return jsonify({"erro": "Telefone antigo não corresponde ao usuário"}), 400
            
            cursor.execute("SELECT id_usuario FROM usuarios WHERE telefone = %s AND id_usuario != %s", (telefone_novo, user_id))

            if cursor.fetchone():

                return jsonify({"erro": "Novo telefone já está em uso por outro usuário"}), 400
            
            cursor.execute("UPDATE usuarios SET telefone = %s WHERE id_usuario = %s", (telefone_novo, user_id))

            if cursor.rowcount == 0:
            
                return jsonify({"erro": "Falha ao atualizar telefone"}), 500

            conn.commit()

            cursor.execute("SELECT telefone FROM usuarios WHERE id_usuario = %s", ( user_id, ))
            telefone = cursor.fetchone()

            if not telefone:

                return jsonify({"mensagem": "Telefone não encontrado!"}), 409
            
            return jsonify({"mensagem": "Telefone alterado com sucesso!"}), 200
            
    except Exception as e:

        conn.rollback()

        print(f"Erro: {e}")

        return jsonify({"erro": "Erro interno no servidor"}), 500
    
    finally:

        conn.close()

@app.route("/usuarios/dados/senha", methods=['PUT'])
@jwt_required()
def mudar_senha():

    user_id = int(get_jwt_identity())
    data = request.get_json()
    
    if not data:
        return jsonify({"erro": "Dados não enviados"}), 400
    
    senha_antiga = data.get('senhaAntiga')
    senha_nova = data.get('senhaNova')
    
    if not senha_antiga or not senha_nova:

        return jsonify({"erro": "Senha antiga e nova são obrigatórias"}), 400
    
    if len(senha_nova) < 6:
        return jsonify({"erro": "A nova senha deve ter pelo menos 6 caracteres"}), 400
    
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:

            cursor.execute("SELECT senha FROM usuarios WHERE id_usuario = %s", (user_id,))
            resultado = cursor.fetchone()
            
            if not resultado:
                return jsonify({"erro": "Usuário não encontrado"}), 404
            
            if not bcrypt.checkpw(senha_antiga.encode('utf-8'), resultado['senha'].encode('utf-8')):
                return jsonify({"erro": "Senha antiga incorreta"}), 400
            
            nova_senha_hash = bcrypt.hashpw(senha_nova.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
            
            cursor.execute("UPDATE usuarios SET senha = %s WHERE id_usuario = %s", (nova_senha_hash, user_id))
            conn.commit()
            
            if cursor.rowcount == 0:

                return jsonify({"erro": "Falha ao atualizar senha"}), 500
            
            return jsonify({"mensagem": "Senha alterada com sucesso!"}), 200
            
    except Exception as e:
        
        conn.rollback()
        print(f"Erro: {e}")

        return jsonify({"erro": "Erro interno no servidor"}), 500
    
    finally:

        conn.close()

@app.route("/transacoes/dados", methods=['GET'])
@assinatura_ativa_required
def dados_grafico ():

    user_id = int(get_jwt_identity())

    conn = get_db_connection()

    try:

        with conn.cursor() as cursor:

            cursor.execute("""
                SELECT categoria, SUM(valor) AS total 
                FROM tabela_pf
                WHERE id_usuario = %s 
                AND MONTH(data) = MONTH(CURDATE()) 
                AND YEAR(data) = YEAR(CURDATE()) 
                GROUP BY categoria 
                ORDER BY total DESC
            """, (user_id,))
            resultado = cursor.fetchall()

            cursor.execute("""
                SELECT SUM(valor) AS total 
                FROM tabela_pf
                WHERE id_usuario = %s 
                AND MONTH(data) = MONTH(CURDATE()) 
                AND YEAR(data) = YEAR(CURDATE())
            """, (user_id,))
            valortotal = cursor.fetchone()

            if resultado:

                return jsonify({

                    'dadoscoluna': resultado,
                    'valortotal': valortotal

                }), 200

            else:

                return jsonify({'erro': 'Usuario sem dados'}), 400

    except Exception as e:

        return jsonify({'erro': 'Erro interno'}), 500

    finally:

        conn.close()

@app.route("/transacoes/dados/<categoria>", methods=['GET'])
@assinatura_ativa_required
def dados_grafico_geral (categoria):
    user_id = int(get_jwt_identity())

    conn = get_db_connection()

    try:

        with conn.cursor() as cursor:

            cursor.execute("""
            
                SELECT categoria, COALESCE(SUM(valor), 0) AS total
                FROM tabela_pf
                WHERE id_usuario = %s
                AND categoria != %s
                AND MONTH(data) = MONTH(CURDATE())
                AND YEAR(data) = YEAR(CURDATE())
                GROUP BY categoria
            """, (user_id, categoria, ))
            resultado = cursor.fetchall()

            cursor.execute("""
                SELECT 
                    data,
                    SUM(valor) AS total_dia
                FROM tabela_pf
                WHERE id_usuario = %s
                  AND categoria = %s
                  AND MONTH(data) = MONTH(CURDATE()) 
                  AND YEAR(data) = YEAR(CURDATE())
                GROUP BY data
                ORDER BY data ASC
            """, (user_id, categoria))
            por_dia = cursor.fetchall()

            cursor.execute("""

                SELECT COALESCE(SUM(valor), 0) AS total,
                COALESCE(SUM(CASE WHEN categoria = %s THEN valor ELSE 0 END), 0) AS gasto
                FROM tabela_pf
                WHERE id_usuario = %s 
                AND MONTH(data) = MONTH(CURDATE()) 
                AND YEAR(data) = YEAR(CURDATE())

            """, (categoria, user_id,))
            valortotal = cursor.fetchone()
            saldo = float(valortotal['total'])
            gasto = float(valortotal['gasto'])

            grafico_area = [

                {
                    'x': item['data'].strftime('%d/%m'),
                    'y': float(item['total_dia']),
                }

                for item in por_dia

            ]

            if len(grafico_area) == 1:

                from datetime import date

                hoje = date.today()
                grafico_area.insert(0, {

                    'x': f"01/{hoje.strftime('%m')}",
                    'y': 0

                })

            return jsonify({

                'categoria': resultado,
                'grafico': grafico_area,
                'saldo': saldo,
                'gasto': gasto,

            }), 200

    except Exception as e:

        return jsonify({'erro': 'Erro interno'}), 500

    finally:

        conn.close()

@app.route("/transacoes/analisar", methods=['PUT'])
@assinatura_ativa_required
def analise():

    user_id = int(get_jwt_identity())

    dados = request.get_json()

    if not isinstance(dados, dict):

        return jsonify({'erro': 'JSON inválido'}), 400

    try:

        parcela = int(dados.get('parcela'))
        valor = float(dados.get('valor'))
        juros = float(dados.get('juros'))
        entrada = float(dados.get('entrada'))

    except (ValueError, TypeError):

        return jsonify({'erro': 'Valores informados são inválidos'}), 400

    if parcela <= 0:

        return jsonify({'erro': 'A quantidade de parcelas deve ser maior que zero'}), 400

    conn = get_db_connection()

    try:

        with conn.cursor() as cursor:

            cursor.execute(

                "SELECT COUNT(total_mes) AS total FROM tabela_pf WHERE id_usuario = %s",
                (user_id,)

            )

            resultado = cursor.fetchone()

            if not resultado:

                return jsonify({'certo': 'Nenhum dado encontrado'}), 200

            if resultado['total'] == 0:

                query = """

                    SELECT COALESCE(
                        SUM(CASE WHEN tipo_valor = 'Ganho' THEN valor ELSE 0 END) -
                        SUM(CASE WHEN tipo_valor = 'Gasto' THEN valor ELSE 0 END),
                    0) AS Sobra
                    FROM tabela_pf
                    WHERE id_usuario = %s

                """

            else:

                query = "SELECT AVG(total_mes) AS Sobra FROM tabela_pf WHERE id_usuario = %s"

            cursor.execute(query, (user_id,))
            resultado_sobra = cursor.fetchone()

            sobra_bruta = float(resultado_sobra['Sobra'] or 0)
            emergencia = sobra_bruta * 0.10
            sobra_disponivel = sobra_bruta - emergencia
            parcela_maxima = sobra_disponivel * 0.30

            valor_financiado = valor - entrada

            if juros == 0:

                parcela_real = valor_financiado / parcela

                valor_financiado_maximo = parcela_maxima * parcela

                valor_maximo_item = valor_financiado_maximo + entrada

            else: 

               juros_decimal = juros / 100

               parcela_real = valor_financiado * (juros_decimal * (1 + juros_decimal) ** parcela) / ((1 + juros_decimal) ** parcela - 1)

               valor_financiado_maximo = parcela_maxima * ((1 + juros_decimal) ** parcela - 1) / (juros_decimal * (1 + juros_decimal) ** parcela)

               valor_maximo_item = valor_financiado_maximo + entrada

            if emergencia <= 0:

                return jsonify({'certo': f"A quantidade que sobra por mês para emergência é R${emergencia:.2f}, e é muito baixa para o necessário \n \n Recomendamos diminuir seus gastos ou procurar um produto mais barato! \n \n Sobra para você R$ {sobra_disponivel} por mês procure algo nesse valor ou melhore seus gastos!"}), 200

            if sobra_disponivel <= 0:

                return jsonify({'certo': f"A quantidade que sobra por mês é R${sobra_disponivel:.2f}, e não é o suficiente para comprar esse item \n \n Recomendamos diminuir seus gastos ou procurar um produto mais barato"}), 200

            porcentagem = (parcela_real / sobra_disponivel) * 100

            if porcentagem <= 30:

                return jsonify({'certo': f"A compra afeta {porcentagem:.0f}% do que sobra por mês, então está tudo bem! \n \n Com sua sobra atual, você poderia comprar um item de até R$ {valor_maximo_item}. Parabéns!"}), 200
            
            elif porcentagem <= 50:

                return jsonify({'certo': f"Cuidado, essa compra afeta {porcentagem:.0f}% do que sobra por mês. Seu financeiro pode ficar um pouco apertado! \n \n Com a sua sobra atual, você pode comprar um item de até R$ {valor_maximo_item}. Que tal buscar nessa faixa?"}), 200
            
            else:

                return jsonify({'certo': f"Essa compra não vale a pena porque afeta {porcentagem:.0f}% do que sobra por mês e não irá sobrar nada para você ou até não é possível comprar \n \n Recomendamos diminuir seus gastos ou procurar um produto mais barato na faixa de {valor_maximo_item}"}), 200

    except Exception as e:

        print(f"Erro: {e}")

        return jsonify({'erro': "Erro interno"}), 500
    
    finally:

        conn.close()

@app.route("/transacoes/dados/abaixar", methods=['GET'])
@assinatura_ativa_required
def abaixar_dados():

    user_id = int(get_jwt_identity())

    conn = get_db_connection()

    try:

        with conn.cursor() as cursor:

            cursor.execute("SELECT * FROM tabela_pf WHERE id_usuario = %s", (user_id, ))
            panilha = cursor.fetchall()

            wb = Workbook()
            ws = wb.active
            ws.title = "Transações"

            header_font = Font(bold=True, color="FFFFFF")
        header_fill = PatternFill("solid", fgColor="2C3E50")
        center = Alignment(horizontal="center")

        headers = ['Nome', 'Valor', 'Data', 'Tipo', 'Categoria', 'Pagamento']
        for col, titulo in enumerate(headers, start=1):
            cell = ws.cell(row=1, column=col, value=titulo)
            cell.font = header_font
            cell.fill = header_fill
            cell.alignment = center

        for row_idx, t in enumerate(panilha, start=2):
            ws.cell(row=row_idx, column=1, value=t['nome'])
            ws.cell(row=row_idx, column=2, value=float(t['valor']))
            ws.cell(row=row_idx, column=3, value=str(t['data']))
            ws.cell(row=row_idx, column=4, value=t['tipo_valor'])
            ws.cell(row=row_idx, column=5, value=t['categoria'])
            ws.cell(row=row_idx, column=6, value=t['tipo_pagamento'])

        for col in ws.columns:

            max_len = max(len(str(c.value)) for c in col if c.value) + 2
            ws.column_dimensions[col[0].column_letter].width = max_len

        output = BytesIO()
        wb.save(output)
        output.seek(0)

        return send_file(

            output,
            mimetype='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            as_attachment=True,
            download_name='transacoes.xlsx'

        )

    except Exception as e:

        return jsonify({'erro': "Erro interno"}), 500

    finally:

        conn.close()

@app.route("/esqueci-senha", methods=['POST'])
def esqueci_senha():

    dados = request.get_json()

    if not dados or not dados.get('email'):
        return jsonify({'erro': 'Email obrigatório'}), 400

    email = dados['email']
    conn = get_db_connection()

    try:
        with conn.cursor() as cursor:

            cursor.execute("SELECT id_usuario FROM usuarios WHERE email = %s", (email,))
            usuario = cursor.fetchone()

            if not usuario:
                return jsonify({'resposta': 'Se o email existir, enviaremos o link'}), 200

            token = secrets.token_urlsafe(32)
            expira = datetime.now() + timedelta(minutes=15)

            cursor.execute("""
                UPDATE usuarios 
                SET token_reset = %s, token_reset_expira = %s 
                WHERE id_usuario = %s
            """, (token, expira, usuario['id_usuario']))
            conn.commit()

            enviar_email_reset(email, token)

            return jsonify({'resposta': 'Se o email existir, enviaremos o link'}), 200

    except Exception as e:
        print(f"Erro: {e}")
        return jsonify({'erro': 'Erro interno'}), 500
    finally:
        conn.close()


@app.route("/redefinir-senha", methods=['GET', 'POST'])
def redefinir_senha():

    if request.method == 'GET':

        token = html.escape(request.args.get('token', ''))

        pagina_html = f"""
        <html>
        <head>
            <meta charset="utf-8">
            <title>Redefinir senha - Beebop</title>
            <style>
                body {{ font-family: Arial; background: #2D3036; color: white;
                        display: flex; justify-content: center; align-items: center;
                        height: 100vh; margin: 0; }}
                .box {{ background: #3a3e45; padding: 30px; border-radius: 10px; width: 320px; }}
                h2 {{ margin-bottom: 20px; }}
                input {{ width: 100%; padding: 12px; border-radius: 8px; border: none;
                         margin-bottom: 15px; font-size: 16px; box-sizing: border-box; }}
                button {{ width: 100%; padding: 12px; background: #066cb1; color: white;
                          border: none; border-radius: 8px; font-size: 16px; cursor: pointer; }}
            </style>
        </head>
        <body>
            <div class="box">
                <h2>Nova senha</h2>
                <form method="POST" action="/redefinir-senha">
                    <input type="hidden" name="token" value="{token}" />
                    <input type="password" name="nova_senha"
                           placeholder="Digite a nova senha"
                           required minlength="6" />
                    <button type="submit">Redefinir</button>
                </form>
            </div>
        </body>
        </html>
        """

        return pagina_html


    if request.is_json:

        dados = request.get_json(silent=True)

        if not isinstance(dados, dict):
            return jsonify({"erro": "JSON inválido"}), 400

        token = dados.get('token')
        nova_senha = dados.get('nova_senha')
        veio_do_html = False

    else:

        token = request.form.get('token')
        nova_senha = request.form.get('nova_senha')
        veio_do_html = True

    if not isinstance(token, str) or not isinstance(nova_senha, str):

        return jsonify({"erro": "Token ou senha inválidos"}), 400

    if not token or not nova_senha:
        if veio_do_html:
            return "<h2>Token e nova senha são obrigatórios</h2>", 400
        return jsonify({'erro': 'Token e nova senha são obrigatórios'}), 400

    if len(nova_senha) < 6:
        if veio_do_html:
            return "<h2>A senha deve ter pelo menos 6 caracteres</h2>", 400
        return jsonify({'erro': 'A senha deve ter pelo menos 6 caracteres'}), 400

    conn = get_db_connection()

    try:

        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT id_usuario, token_reset_expira 
                FROM usuarios 
                WHERE token_reset = %s
            """, (token,))
            usuario = cursor.fetchone()

            if not usuario:

                if veio_do_html:
                    
                    return "<h2>Token inválido</h2>", 400
                
                return jsonify({'erro': 'Token inválido'}), 400

            if usuario['token_reset_expira'] < datetime.now():
                
                if veio_do_html:
                    
                    return "<h2>Token expirado</h2>", 400
                
                return jsonify({'erro': 'Token expirado'}), 400

            nova_senha_hash = bcrypt.hashpw(nova_senha.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

            cursor.execute("""
                UPDATE usuarios 
                SET senha = %s, token_reset = NULL, token_reset_expira = NULL 
                WHERE id_usuario = %s
            """, (nova_senha_hash, usuario['id_usuario']))
            conn.commit()

            if veio_do_html:
                return """
                <html><body style="font-family:Arial;background:#2D3036;color:white;
                display:flex;justify-content:center;align-items:center;height:100vh;">
                <div style="text-align:center;">
                    <h2>✅ Senha alterada com sucesso!</h2>
                    <p>Você já pode fechar esta aba e fazer login no app.</p>
                </div></body></html>
                """

            return jsonify({'resposta': 'Senha redefinida com sucesso!'}), 200

    except Exception as e:

        print(f"Erro: {e}")
        if veio_do_html:

            return "<h2>Erro interno</h2>", 500
        
        return jsonify({'erro': 'Erro interno'}), 500
    
    finally:

        conn.close()

@app.route("/metas/dados", methods=['GET'])
@assinatura_ativa_required
def pegar_metas():

    user_id = int(get_jwt_identity())

    conn = get_db_connection()

    try:

        with conn.cursor() as cursor:

            cursor.execute("SELECT * FROM metas WHERE id_usuario = %s AND concluido = 0", (user_id, ))
            listaem = cursor.fetchall()

            cursor.execute("SELECT * FROM metas WHERE id_usuario = %s AND concluido = 1", (user_id, ))
            lista = cursor.fetchall()

            for meta in listaem:

                cursor.execute("SELECT COALESCE(SUM(valor), 0) AS valor FROM tabela_pf WHERE id_usuario = %s AND categoria = %s", (user_id, meta['nome']))

                soma = float(cursor.fetchone()['valor'])
                valor_meta = float(meta['valor'])

                meta['valor_atual'] = soma
                meta['porcentagem'] = round(min((soma / valor_meta * 100), 100), 1) if valor_meta > 0 else 0

                if soma >= valor_meta:

                    cursor.execute("UPDATE metas SET concluido = 1 WHERE id_usuario = %s AND nome = %s", (user_id, meta['nome']))
                    conn.commit()

                else:

                    cursor.execute("UPDATE metas SET concluido = 0 WHERE id_usuario = %s AND nome = %s", (user_id, meta['nome']))
                    conn.commit()

            return jsonify({
                
                'resposta': 'encontrado com sucesso!',
                'metas': listaem,
                'concluidos': lista
                
                }), 200

    except Exception as e:

        return jsonify({'erro': 'Erro interno'}), 500

    finally:

        conn.close()

if __name__ == '__main__':

    app.run(host='0.0.0.0', port=5000)
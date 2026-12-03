import React, { useState } from "react";
import { Image } from "react-native"
import {  View, Text, TextInput, Alert, StyleSheet, TouchableOpacity, Pressable, Keyboard, Linking, Modal } from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import api, { login } from "./api";
import logo from "../../../assets/logo.png"

export default function Login() {
    
    const navigation = useNavigation();
    const [nome, setNome] = useState('');
    const [senha, setSenha] = useState('');
    const [textobotao, setTextobotao] = useState("Entrar");
    const [modalVisivel, setModalVisivel] = useState(false);
    const [cupom, setCupom] = useState('');

    const formatar = (texto) => {

        return texto.toUpperCase()

    }

    const handleConfirmar = async () => {

        setModalVisivel(false);

        try {

            const resposta = await api.post("/gerar-pagamento", {cupom: cupom})

            const url = resposta.data.link;

            const link = await Linking.canOpenURL(url);

            if (link) {

                await Linking.openURL(url)
                setCupom('')

            } else {

                Alert.alert("Erro", "Não foi possivel abrir o link"); 
                setCupom('')

            }

        } catch (error) {

            const mensagem = error.response?.data?.erro || "Ocorreu um erro ao tentar gerar o pagamento.";

            Alert.alert("Erro", mensagem);
            setModalVisivel(true);
            setCupom('')

        }
    };

    async function verificar() {

        if (!nome || !senha) {

            Alert.alert("❌ Erro", "Preencha todos os campos");

            return;

        }

        if (senha.length < 6) {

            Alert.alert("❌ Erro", "A senha deve ter pelo menos 6 caracteres");
            return;

        }

        setTextobotao("Entrando...");

        try {

            const dados = await login(nome, senha);
            await AsyncStorage.setItem('@Woolong:token', dados.access_token);
            await AsyncStorage.setItem('@Woolong:nome', dados.nome);
            await AsyncStorage.setItem('@Woolong:user_id', String(dados.user_id));

            if (!dados.ativo) {
                
                setTextobotao("Entrar");
                setModalVisivel(true);
                return

            }

            if (!dados.email_verificacao) {

                Alert.alert("Aviso!", "Seu email não está ativado! Ative ele em seu email, se nao estiver lá vai em configurações no app!")

            }

            Alert.alert("✅ Sucesso", `Bem-vindo, ${dados.nome}!`);
            setNome('');
            setSenha('');
            setTextobotao("Entrar");
            navigation.replace('Inicial');

        } catch (error) {

            setTextobotao("Entrar");

            if (error.response) {

                const mensagem =
                    error.response.data?.erro ||
                    error.response.data?.msg ||
                    "Não foi possível fazer login.";

                if (error.response.status === 403) {
                    setModalVisivel(true);
                    return;
                }

                Alert.alert("Erro", mensagem);
                return;
            }

            if (error.code === "ECONNABORTED") {
                Alert.alert("Tempo esgotado", "O servidor demorou para responder.");
                return;
            }

            if (error.code === "ERR_NETWORK") {
                Alert.alert(
                    "Falha de conexão",
                    "Não foi possível estabelecer conexão com o servidor."
                );
                return;
            }

            Alert.alert("Erro", "Ocorreu uma falha inesperada.");

        }

    }

    return (

        <Pressable onPress={Keyboard.dismiss} style={estilo.container}>

            <Modal animationType="fade" transparent={true} visible={modalVisivel} onRequestClose={() => setModalVisivel(false)}>

                <View style={estilo.overlay}>
                <View style={estilo.caixaAlerta}>

                    <Text style={estilo.tituloo}>Alerta!</Text>
                    <Text style={estilo.mensagem}>Pagamento pendente ou assinatura expiro, deseja efetuar o pagamento?</Text>
                    
                    <TextInput style={estilo.input} placeholder="Digite caso tenha cupom" placeholderTextColor={'white'} value={cupom} onChangeText={(texto) => setCupom(formatar(texto))} keyboardType="email-address" autoCapitalize="none" />

                    <View style={estilo.areaBotoes}>

                    <TouchableOpacity onPress={() => setModalVisivel(false)} style={estilo.botaoCancelar}>

                        <Text style={{ color: 'white' }}>Cancelar</Text>

                    </TouchableOpacity>
                    
                    <TouchableOpacity onPress={handleConfirmar} style={estilo.botaoConfirmar}>

                        <Text style={{ color: 'white', textAlign: "center", paddingTop: 10 }}>Pagar</Text>

                    </TouchableOpacity>

                    </View>

                </View>

                </View>

            </Modal>

            <Image source={logo} style={[estilo.imagem, { width: 130, height: 50 }]} />

            <View style={estilo.containertitulo}>

                <Text style={estilo.titulo}>Woolong</Text>

                <Text style={estilo.subtitulo}>Organize hoje.</Text>
                <Text style={estilo.subtitulo}>Construa o amanhã.</Text>
                
            </View>

            <View style={estilo.form}>

                <TextInput

                    style={estilo.nome}
                    value={nome}
                    placeholder="Nome completo"
                    placeholderTextColor='white'
                    keyboardType="default"
                    onChangeText={setNome}

                />

                <TextInput

                    style={estilo.senha}
                    value={senha}
                    placeholder="Senha"
                    placeholderTextColor='white'
                    secureTextEntry={true}
                    keyboardType="default"
                    onChangeText={setSenha}

                />

                <TouchableOpacity onPress={() => navigation.replace('Recuperarsenha')}>

                    <Text style={estilo.esqueci}>Esqueceu sua senha?</Text>

                </TouchableOpacity>

                <TouchableOpacity style={estilo.botao} onPress={verificar}>

                    <Text style={estilo.txtbotao}>{textobotao}</Text>

                </TouchableOpacity>

            </View>

            <View style={estilo.rodape}>

                <Text style={[estilo.textocadastro, {marginRight: 5}]}>Não tem uma conta?</Text>

                <TouchableOpacity onPress={() => navigation.replace('Cadastrar')}>

                    <Text style={[estilo.textocadastro, {color: "#ec0606"}]}>Criar conta</Text>

                </TouchableOpacity>

            </View>

        </Pressable>
    );
}

const estilo = StyleSheet.create({

    container: {

        flex: 1,
        backgroundColor: "#171E26"

    },

    imagem: {

        marginTop: 150,
        marginLeft: "auto",
        marginRight: "auto",

    },

    containertitulo: {

        marginBottom: 50,
        backgroundColor: "#171E26",
        justifyContent: 'center',

    },

    titulo: {

        fontSize: 50,
        textAlign: "center",
        color: '#c71010',
        fontFamily: "Zodiak"

    },

    subtitulo: {

        fontSize: 17,
        textAlign: "center",
        color: 'white',


    },

    form: {

        flex: 1,

    },

    nome: {

        backgroundColor: "#222E39",
        width: "90%",
        height: 60,
        paddingLeft: 10,
        marginLeft: 'auto',
        marginRight: 'auto',
        borderRadius: 15,
        marginBottom: 10,
        fontSize: 16,
        color: 'white'

    },

    senha: {

        backgroundColor: "#222E39",
        width: "90%",
        height: 60,
        marginLeft: 'auto',
        marginRight: 'auto',
        paddingLeft: 10,
        borderRadius: 15,
        marginBottom: 10,
        marginBottom: 10,
        fontSize: 16

    },

    esqueci: {

        color: "red",
        position: "absolute",
        right: 30

    },

    botao: {

        width: "60%",
        height: 60,
        marginLeft: 'auto',
        marginRight: 'auto',
        backgroundColor: "#8f1414",
        textAlign: "center",
        marginTop: 40,
        borderRadius: 20

    },

    txtbotao: {

        margin: "auto",
        fontSize: 18,
        color: "white"

    },

    rodape: {

        flexDirection: "row",
        paddingBottom: 100,
        margin: "auto"

    },

    textocadastro: {

        color: "white",
        fontSize: 17,

    },

    overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    },

    caixaAlerta: {

        width: '80%',
        backgroundColor: '#243344',
        borderRadius: 10,
        padding: 20,

    },

    tituloo: { 
        
        fontSize: 18, 
        fontWeight: 'bold', 
        marginBottom: 10,
        color: 'white'

    },

    mensagem: { 
        
        fontSize: 14, 
        marginBottom: 15, 
        color: 'white'
    
    },

    input: {

        backgroundColor: "#222E39",
        width: "90%",
        height: 60,
        paddingLeft: 10,
        marginLeft: 'auto',
        marginRight: 'auto',
        marginTop: 5,
        borderRadius: 15,
        marginBottom: 10,
        borderWidth: 1.1,
        borderColor: '#2f3f4e',
        fontSize: 16,
        color: 'white'

    },
    areaBotoes: { 
        
        flexDirection: 'row', 
        justifyContent: 'flex-end' 
    
    },

    botaoCancelar: { 
        
        padding: 10, 
        marginRight: 10 
    
    },

    botaoConfirmar: { 
         
        backgroundColor: '#1f394b',
        borderRadius: 5,
        width: 80,
        height: 45,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#296186'
    
    },

});
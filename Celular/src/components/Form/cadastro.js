import React, {useState} from "react";
import { Image } from "react-native";
import { View, Text, StyleSheet, TextInput, Pressable, TouchableOpacity, ScrollView, Keyboard, Alert, KeyboardAvoidingView, Platform, Linking} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from '@react-navigation/native';
import { cadastrar } from './api';
import logo from "../../../assets/logo.png"


export default function Cadastrar() {

    const [nome, setNome] = useState('');
    const [senha, setSenha] = useState('');
    const [repetirsenha, setSenharepetir] = useState('');
    const [planopf, setPlanopf] = useState(true);
    const [email, setEmail] = useState('');
    const [telefone, setTelefone] = useState('');
    const navigation = useNavigation();
    const [botaoenviar, setEnviar] = useState("Cadastrar")
    const [cupons, setCupom] = useState('')
    const [carregando, setCarregando] = useState(false);

const abrir = async (url) =>{

    const link = await Linking.canOpenURL(url);

    if (link) {

        await Linking.openURL(url)

    } else {

        Alert.alert("Erro", "Não foi possivel abrir o link"); 

    };

}

const formatarcupom = (texto) => {

    return texto.toUpperCase()

}

const formatar = (texto) => {

    const numeros = texto.replace(/\D/g, '').slice(0, 11);

    if (numeros.length <= 0) {

        return numeros

    }

    if (numeros.length <= 2) {

        return `(${numeros}`;

    }

    if (numeros.length <= 6) {

        return `(${numeros.slice(0, 2)}) ${numeros.slice(2)}`;

    }

    if (numeros.length <= 10) {

        return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 6)}-${numeros.slice(6)}`;

    }

    const telefone = `(${numeros.slice(0, 2)}) ${numeros.slice(2, 7)}-${numeros.slice(7)}`

    setTelefone(telefone)

    return telefone;
    
};

const handleChange = (texto) => {

    setTelefone(formatar(texto));

}

async function Verificar() {

    if (!nome || !senha || !repetirsenha || !email || !telefone) {

        Alert.alert("❌ Erro", "Preencha todos os campos");

        return;
        
    }

    if (senha !== repetirsenha) {

        Alert.alert("❌ Erro", "As senhas não coincidem");
        return;

    }

    if (senha.length < 6) {
        Alert.alert("❌ Erro", "A senha deve ter pelo menos 6 caracteres");
        return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        Alert.alert("❌ Erro", "Email inválido");
        return;
    }

    const telefoneRegex = /^\(\d{2}\)\s\d{5}-\d{4}$/;

    if (!telefoneRegex.test(telefone)) {

        Alert.alert("❌ Erro", "Telefone inválido.");

        return;

    }

    if (!planopf) {

        Alert.alert("❌ Erro", "Selecione pelo menos um plano");
        return;

    }

    const dados = {

        nome,
        senha,
        email,
        telefone,
        pf: planopf,
        cupom: cupons,

    };

    setEnviar("Cadastrando...")
    setCarregando(true)

    try {
        
        const resposta = await cadastrar(dados);

        Alert.alert("✅ Sucesso", resposta.msg || "Usuário cadastrado com sucesso!");

        abrir(resposta.link)

        setNome('');
        setSenha('');
        setSenharepetir('');
        setEmail('');
        setTelefone('');
        setEnviar("Cadastrar")
        setCupom('')
        setCarregando(false);

    } catch (error) {

        const msg = error.response?.data?.erro || 'Erro ao cadastrar';

        Alert.alert("❌ Erro", msg);
        setEnviar("Cadastrar")
        setCarregando(false);

    }

}


    return(

        <Pressable style={estilo.container} onPress={Keyboard.dismiss}> 

            <View style={estilo.containertitulo}>

                <Image source={logo} style={[estilo.imagem, { width: 100, height: 50 }]} />

            </View>

            <TouchableOpacity style={estilo.containervoltar} onPress={() => navigation.replace('Login')}>

                <Ionicons name="arrow-back" style={estilo.setavoltar}/>

            </TouchableOpacity>

            <Text style={estilo.comeco}>Criar conta</Text>

            <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">

                <ScrollView style={estilo.formulario} keyboardShouldPersistTaps='handled' contentContainerStyle={{ flexGrow: 1 }}>

                    <TextInput value={nome} onChangeText={setNome} style={[estilo.input, {marginTop: 30}]} autoFocus={true} placeholder="Nome completo" placeholderTextColor={"#cac3c3"}/>

                    <TextInput style={estilo.input} placeholder="Senha" secureTextEntry={true} value={senha} onChangeText={setSenha} placeholderTextColor={"#cac3c3"}/>

                    <TextInput style={estilo.input} placeholder="Confirmar senha" secureTextEntry={true} value={repetirsenha} onChangeText={setSenharepetir} placeholderTextColor={"#cac3c3"}/>

                    <TextInput style={estilo.input} placeholder="Email" keyboardType="email-address" value={email} onChangeText={setEmail} placeholderTextColor={"#cac3c3"}/>

                    <TextInput style={estilo.input} keyboardType="phone-pad" placeholder="(xx) xxxxx-xxxx" value={telefone} onChangeText={handleChange} placeholderTextColor={"#cac3c3"}/>

                    <TextInput style={estilo.input} placeholder="Digite o Cupom" placeholderTextColor={'#cac3c3'} value={cupons} onChangeText={(texto) => setCupom(formatarcupom(texto))} />

                    <View style={estilo.containerbotao}>

                        <TouchableOpacity style={estilo.botao} onPress={() => Verificar()} disabled={carregando}>

                            <Text style={estilo.textobotao}>{botaoenviar}</Text>

                        </TouchableOpacity>

                    </View>

                </ScrollView>

            </KeyboardAvoidingView>

        </Pressable>

    );

}

const estilo = StyleSheet.create({

    container: {

        backgroundColor: "#171E26",
        flex: 1,

    },

    containertitulo: {

        flex: 0.15,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 30

    },

    imagem: {

        marginLeft: "auto",
        marginRight: 10

    },

    containervoltar: {

        position: "absolute",
        top: 60,
        marginLeft: 10,
        flexDirection: "row"

    },

    setavoltar: {

        fontSize: 40,
        marginTop: 2,
        color: "white",

    },

    comeco: {

        fontSize: 28,
        color: "white",
        marginLeft: 15,

    },

    formulario: {

        flexGrow: 1,
        paddingBottom: 20,
        backgroundColor: "#171E26",
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,

    },

    texto: {

        fontSize: 16,
        paddingLeft: 20,
        paddingTop: 15,
        color: 'white',

    },

    input: {

        backgroundColor: "#222E39",
        width: "90%",
        height: "60",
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

    botaopf: {

        marginLeft: 10,
        marginTop: 10,
        borderWidth: 1,
        borderColor: 'white',
        height: 30,
        width: 30,
        borderRadius: 20,
        alignContent: "center",
        justifyContent: "center"

    },

    pf: {

        marginTop: 11,
        marginLeft: 5,
        fontSize: 18,
        color: "white",

    },

    botaopj: {

        marginLeft: 10,
        marginTop: 10,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: 'white',
        height: 30,
        width: 30,
        borderRadius: 20,
        alignContent: "center",
        justifyContent: "center"

    },

    pj: {

        marginTop: 11,
        marginLeft: 5,
        fontSize: 18,
        color: "white",

    },

    botaoselecionado: {

        backgroundColor: 'white'

    },

    containerbotaoplano: {

        flexDirection: 'row',

    },

    containerbotao: {

        marginTop: 10,
        width: "100%",
        height: 100,
        paddingVertical: 10,
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,

    },

    botao: {

        backgroundColor: "#8f1414",
        marginTop: 10,
        width: 220,
        height: 60,
        marginLeft: "auto",
        marginRight: "auto",
        textAlign: "center",
        borderRadius: 20

    },

    textobotao: {

        margin: "auto",
        color: "white",
        fontSize: 18

    },


})
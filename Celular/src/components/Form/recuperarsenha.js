import React, { useState } from "react";
import { Image } from "react-native";
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, Pressable, Keyboard } from "react-native";
import api from "./api";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import logo from "../../../assets/logo.png"

export default function Recuperarsenha() {

    const navigation = useNavigation()
    const [email, setEmail] = useState('')
    const [carregando, setCarregando] = useState(false);

    const enviar = async () => {

        if (!email) {

            Alert.alert("❌ Erro", "Digite seu email");
            return;

        }

        setCarregando(true);

        try {

            const resposta = await api.post('/esqueci-senha', { email });
            Alert.alert(

                "📧 Email enviado",
                resposta.data.resposta || "Se o email existir, enviaremos o link."

            );

            navigation.replace("Login")

        } catch (error) {

            const msg = error.response?.data?.erro || 'Falha ao enviar email';
            Alert.alert("❌ Erro", msg);
        } finally {
            setCarregando(false);
        }
    };

    return (

        <View style={estilo.container}>

            <View style={estilo.containertitulo}>
            
                <Image source={logo} style={[estilo.imagem, { width: 100, height: 50 }]} />

            </View>

            <TouchableOpacity style={estilo.containervoltar} onPress={() => navigation.replace('Login')}>
            
                <Ionicons name="arrow-back" style={estilo.setavoltar}/>

            </TouchableOpacity>

            <Text style={estilo.texto}>Recuperar senha</Text>

            <View style={estilo.formulario}>

                <TextInput value={email} onChangeText={setEmail} style={estilo.input} placeholder="Digite seu email" placeholderTextColor={'white'}/>

                <TouchableOpacity style={estilo.botao} onPress={() => enviar()}>

                    <Text style={estilo.textobotao}>Enviar</Text>

                </TouchableOpacity>

            </View>

        </View>

    )

}

const estilo = StyleSheet.create({

    container: {

        flex: 1,
        backgroundColor: "#171E26",
        justifyContent: "center"

    },

    containertitulo: {

        flex: 0.15,
        marginLeft: "auto",
        marginTop: 50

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

    formulario: {

        flex: 1,
        alignItems: "center",
        justifyContent: "center"

    },

    texto: {

        color: 'white',
        fontSize: 25,
        paddingLeft: 15,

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

    botao: {

        width: 220,
        height: 60,
        marginLeft: "auto",
        marginRight: "auto",
        marginTop: 100,
        borderRadius: 20,
        backgroundColor: "#8f1414",
        borderRadius: 20

    },

    textobotao: {

        margin: "auto",
        color: "white",
        fontSize: 18

    },

    })
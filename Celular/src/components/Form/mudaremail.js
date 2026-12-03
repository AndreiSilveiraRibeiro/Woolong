import React, { useCallback, useState } from "react";
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import api from "./api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";

export default function Mudaremail() {

    const navigation = useNavigation();
    const [emailrepetido, setEmailrepetido] = useState('');
    const [emailNovo, setEmailNovo] = useState('');
    const [email, setEmail] = useState('')

    const dados = async () => {

        const email = await AsyncStorage.getItem("@Woolong:email")
        const emailmascarado = `${email.slice(0,4)}******@gmail.com`
        setEmail(emailmascarado)

    }

    const mudaemail = async () => {

        if (!emailNovo) {

            Alert.alert('Atenção', 'Preencha ambos os campos');
            return;

        }

        if (emailNovo !== emailrepetido) {

            Alert.alert("Atenção", "Os email não são iguais!")
            return

        }

        try {

            const resposta = await api.put('/usuarios/dados/email', {

                email_novo: emailNovo

            });

            Alert.alert('Sucesso', `${resposta.data.mensagem} \n\n Não esqueça de ativar seu email em configurações`);
            await AsyncStorage.setItem('@Woolong:email', String(resposta.data.email));
            navigation.goBack();

        } catch (error) {
            console.error('Erro ao mudar email:', error);
            const mensagem = error.response?.data?.erro || 'Erro ao alterar e-mail';
            Alert.alert('Erro', mensagem);
        }
    };

    useFocusEffect(

        useCallback(() => {

            dados()

        })

    )

    return (

        <View style={estilo.tela}>

            <TouchableOpacity style={estilo.containervoltar} onPress={() => navigation.replace('Configuracao')}>

                <Ionicons name="arrow-back" style={estilo.setavoltar}/>

            </TouchableOpacity>

            <Text style={estilo.titulo}>Mudar E-mail</Text>

            <View style={estilo.containertitulo}>

                <Text style={estilo.email}>Seu atual email</Text>

                <Text style={[estilo.email, {fontSize: 20}]}>{email}</Text>

            </View>

            <View style={estilo.formulario}>

                <View>

                    <TextInput

                        style={[estilo.inputemail, {marginTop: 50,}]}
                        placeholder="Email Novo"
                        placeholderTextColor={'#ececec'}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        value={emailNovo}
                        onChangeText={setEmailNovo}

                    />

                </View>

                <View>

                    <TextInput

                        style={estilo.inputemail}
                        placeholder="Repita o Email"
                        placeholderTextColor={'#ececec'}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        value={emailrepetido}
                        onChangeText={setEmailrepetido}

                    />

                </View>

                <View>

                    <TouchableOpacity style={estilo.botao} onPress={mudaemail}>

                        <Text style={estilo.textobotao}>Mudar</Text>

                    </TouchableOpacity>

                </View>

            </View>

        </View>

    );
}

const estilo = StyleSheet.create({

    tela: {

        backgroundColor: '#171E26',
        flex: 1,

    },

    containervoltar: {

        position: "absolute",
        top: 40,
        marginLeft: 10,
        flexDirection: "row"

    },

    setavoltar: {

        fontSize: 40,
        marginTop: 2,
        color: "white",

    },

    titulo: {

        fontSize: 20,
        color: "white",
        marginLeft: 20,
        marginTop: 100,

    },

    containertitulo: {

        marginTop: 70,
        paddingLeft: 20,
        paddingBottom: 10,
        alignItems: 'center',

    },

    email: {

        fontSize: 16,
        color: "white",
        paddingTop: 10,

    },

    formulario: {

        width: "100%",

    },

    inputemail: {

        backgroundColor: "#222E39",
        width: "90%",
        height: "60",
        paddingLeft: 10,
        marginTop: 10,
        marginLeft: 'auto',
        marginRight: 'auto',
        borderRadius: 15,
        borderWidth: 1.1,
        borderColor: '#2f3f4e',
        fontSize: 16,
        color: 'white'

    },

    botao: {

        backgroundColor: "gold",
        width: 220,
        height: 60,
        marginTop: 50,
        marginLeft: "auto",
        marginRight: "auto",
        borderRadius: 20

    },

    textobotao: {

        margin: "auto",
        color: "black",
        fontSize: 18

    },

});
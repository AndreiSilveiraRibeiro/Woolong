import React, { useCallback, useState } from "react";
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, Linking } from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import api from "./api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { ScrollView } from "react-native-gesture-handler";

export default function Contato() {

    const navigation = useNavigation();

    const enviarMensagemWhatsApps = async () => {

        const numeroTelefone = '5548999211805';

        const mensagem = 'Olá! Gostaria de saber mais sobre o app Woolong.';

        const url = `whatsapp://send?phone=${numeroTelefone}&text=${encodeURIComponent(mensagem)}`;
        
        try {

            await Linking.openURL(url);

        } catch (error) {

            Alert.alert('Erro', 'Não foi possível abrir o WhatsApp. Verifique se ele está instalado.');

        }

    };

    const enviarMensagemWhatsApp = async () => {

        Alert.alert("Erro", "Numero fora de funcionamento")

    };

    const enviarEmail = async () => {

        const email = 'equipe.beebop@gmail.com';
        const url = `mailto:${email}`;

        try {

            await Linking.openURL(url);

        } catch (error) {

            Alert.alert('Erro', 'Não foi possível abrir o app de email.');

        }

    };

    return (
    
        <View style={estilo.tela}>

            <TouchableOpacity style={estilo.containervoltar} onPress={() => navigation.replace('Configuracao')}>

                <Ionicons name="arrow-back" style={estilo.setavoltar}/>

            </TouchableOpacity>

            <Text style={estilo.titulo}>Contato</Text>

            <ScrollView horizontal style={estilo.formulario}>

                <View>

                    <View style={estilo.info}>

                        <Text style={{textAlign: "center", fontSize: 30, color: "white", paddingTop: 10}}>WhatsApp</Text>

                        <Text style={estilo.texto}>Tem uma ideia, sugestão de mecânica ou precisa de ajuda urgente? Fale com nosso suporte.</Text>

                        <Text style={estilo.texto}>Como a aba Comunidade ainda está em construção, esse é o nosso canal para ouvir você e melhorar o app juntos.</Text>

                    </View>

                    <TouchableOpacity style={estilo.botao} onPress={() => enviarMensagemWhatsApp()}>
                                        
                        <Text style={estilo.textobotao}>Abrir WhatsApp</Text>

                    </TouchableOpacity>

                </View>

                <View>

                    <View style={estilo.info}>

                        <Text style={{textAlign: "center", fontSize: 30, color: "white", paddingTop: 10}}>Email</Text>

                        <Text style={estilo.texto}>Para dúvidas, sugestões, problemas técnicos ou questões sobre privacidade e seus dados.</Text>

                        <Text style={estilo.texto}>📧 equipe.beebop@gmail.com</Text>

                        <Text style={estilo.texto}>Respondemos em até 48h úteis.</Text>

                    </View>

                    <TouchableOpacity style={estilo.botao} onPress={() => enviarEmail()}>
                                        
                        <Text style={estilo.textobotao}>Enviar e-mail</Text>

                    </TouchableOpacity>

                </View>

            </ScrollView>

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

    assinatura: {

        fontSize: 10,
        color: "white",
        textAlign: "center",

    },

    titulo: {

        fontSize: 25,
        color: "white",
        marginLeft: 20,
        marginTop: 90,

    },

    contato: {

        fontSize: 16,
        color: "white",
        paddingTop: 10,

    },

    formulario: {

        width: "100%",

    },

    info: {

        borderColor: '#2a3644',
        borderRadius: 10,
        borderWidth: 2,
        width: 300,
        height: 250,
        marginRight: 20,
        marginTop: 10,
        marginLeft: 30

    },

    texto: {

        color: "white",
        fontSize: 13,
        paddingLeft: 10,
        paddingRight: 10,
        paddingTop: 10,

    },

    botao: {

        backgroundColor: "gold",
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
        color: "black",
        fontSize: 18

    },

    textoassi: {

        marginLeft: "auto",
        marginRight: "auto",
        marginTop: 10,
        color: "white",
        fontSize: 18

    },

});
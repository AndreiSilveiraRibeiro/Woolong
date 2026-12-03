import React, { useState, useCallback } from "react";
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, ScrollView, Alert } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import api from "./api";
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

export default function Configuracao() {

    const navegacao = useNavigation()
    const [nome, setNome] = useState()
    const [adm, setAdm] = useState()

    const dados = async () => {

        try {

            const nomesalvo = await AsyncStorage.getItem('@Woolong:nome');

            if (nomesalvo) {

                setNome(nomesalvo)

            }
            
            const resposta = await api.get("/usuarios/dados");
            const nomeApi = resposta.data.nome
            const administrador = resposta.data.adm
            const email = resposta.data.email
            const telefone = resposta.data.telefone
            const pf = resposta.data.pf
            const pj = resposta.data.pj

            await AsyncStorage.setItem('@Woolong:email', email);
            await AsyncStorage.setItem('@Woolong:telefone', telefone);
            await AsyncStorage.setItem('@Woolong:pf', String(pf));
            await AsyncStorage.setItem('@Woolong:pj', String(pj));

            if (administrador) {

                await AsyncStorage.setItem('Woolong:adm', String(administrador))
                setAdm(administrador)

            }

            if (nomeApi && nomeApi !== nomesalvo) {

                setNome(nomeApi);
                await AsyncStorage.setItem('@Woolong:nome', nomeApi);

            }

        } catch (error) {

            console.error('Polling error:', error)

        }
        

    }

    const ativaremail = async () => {

        try {

            const dados = await api.post("/ativar/email");
            Alert.alert("Resposta", dados.data.resposta);


        } catch (error) {

            console.error('Erro ao ativar email:', error);
            const msg = error.response?.data?.erro || 'Falha ao ativar email';
            Alert.alert('Erro', msg);

        }
        
    };

    const baixarPlanilha = async () => {

        try {
            
                const token = await AsyncStorage.getItem('@Woolong:token');
                const url = `${api.defaults.baseURL}/transacoes/dados/abaixar`;
                const fileUri = FileSystem.documentDirectory + 'transacoes.xlsx';

                const resultado = await FileSystem.downloadAsync(url, fileUri, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (resultado.status !== 200) {
                    Alert.alert('Erro', 'Não foi possível baixar a planilha');
                    return;
                }

                if (await Sharing.isAvailableAsync()) {
                    await Sharing.shareAsync(resultado.uri, {
                        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                        dialogTitle: 'Compartilhar planilha',
                        UTI: 'com.microsoft.excel.xlsx' // iOS
                    });
                } else {

                    Alert.alert('Sucesso', `Planilha salva em: ${resultado.uri}`);

                }

            } catch (error) {

                console.error('Erro ao baixar planilha:', error);
                Alert.alert('Erro', 'Falha ao baixar a planilha');

            }
        };

    useFocusEffect(

        useCallback(() => {

            dados();

        }, [])

    );

    function desconectar() {

        Alert.alert("Saida", "Saindo...")
        navegacao.replace("Login")

    }

    return(

        <View style={estilo.container}>

            <View >

                <Text style={estilo.nome}>Olá, {nome}</Text>

            </View>
            
            <ScrollView style={estilo.formulario} keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}>

                <View style={estilo.opcoes}>

                    <View style={estilo.containers}>

                        <Text style={estilo.titulos}>CONTA E SEGURANÇA</Text>

                        <TouchableOpacity style={estilo.botoess} onPress={() => navegacao.navigate("Mudaremail")}>

                            <Text style={estilo.texto}>Mudar Email</Text>

                        </TouchableOpacity>

                        <TouchableOpacity style={estilo.botoess} onPress={() => navegacao.navigate("Mudartelefone")}>

                            <Text style={estilo.texto}>Mudar Telefone</Text>

                        </TouchableOpacity>

                        <TouchableOpacity style={estilo.botoess} onPress={() => navegacao.navigate("Mudarsenha")}>

                            <Text style={estilo.texto}>Mudar Senha</Text>

                        </TouchableOpacity>

                    </View>

                    <View style={[estilo.containers, {height: 150}]}>

                        <Text style={estilo.titulos}>PREFERÊNCIAS</Text>

                        <TouchableOpacity style={estilo.botoess}>

                            <Text style={estilo.texto}>Relatório</Text>

                        </TouchableOpacity>

                    </View>

                    <View style={[estilo.containers, {height: 380}]}>

                        <Text style={estilo.titulos}>ASSINATURA E DADOS</Text>

                        <TouchableOpacity style={estilo.botoess} onPress={() => navegacao.navigate("Assinatura")}>

                            <Text style={estilo.texto}>Assinatura</Text>

                        </TouchableOpacity>

                        <TouchableOpacity style={estilo.botoess} onPress={() => baixarPlanilha()}>

                            <Text style={estilo.texto}>Baixar Dados</Text>

                        </TouchableOpacity>

                        <TouchableOpacity style={estilo.botoess} onPress={() => ativaremail()}>

                            <Text style={estilo.texto}>Ativar Verificação</Text>

                        </TouchableOpacity>

                        <TouchableOpacity style={estilo.botoess} onPress={() => navegacao.navigate("Contato")}> 

                            <Text style={estilo.texto}>Contato</Text>

                        </TouchableOpacity>

                    </View>

                    <TouchableOpacity style={[estilo.botoess, adm === 1 ? {} : {display: "none"}]} onPress={() => navegacao.replace('Adm')}>

                        <Text style={estilo.texto}>Administração</Text>

                    </TouchableOpacity>

                    <TouchableOpacity style={[estilo.botoess, {borderRightColor: "red", }]} onPress={() => desconectar()}>

                        <Text style={estilo.texto}>Desconectar</Text>

                    </TouchableOpacity>

                </View>

            </ScrollView>

            <View style={estilo.rodape}>
            
                <TouchableOpacity style={estilo.botaos} onPress={() => navegacao.replace('Inicial')}>

                    <Ionicons name="albums-outline" style={[estilo.icones]}/>
                    <Text style={[estilo.textos]}>planilhas</Text>

                </TouchableOpacity>

                <TouchableOpacity style={estilo.botaos} onPress={() => navegacao.replace('Comunidade')}>

                    <Ionicons name="chatbox" style={[estilo.icones]}/>
                    <Text style={[estilo.textos]}>comunidade</Text>

                </TouchableOpacity>

                <TouchableOpacity style={estilo.botaos}>

                    <Ionicons name="person-circle" style={[estilo.icones]}/>
                    <Text style={[estilo.textos]}>Configuração</Text>

                </TouchableOpacity>
            
            </View>

        </View>

    );

}

const estilo = StyleSheet.create({

    container: {

        backgroundColor: '#171E26',
        flex: 1,

    },

    titulo: {

        color: "white",
        fontSize: 25,
        paddingTop: 40,
        paddingLeft: 20

    },

    nome: {

        color: "white",
        fontSize: 30,
        paddingTop: 80,
        paddingLeft: 20,
        marginBottom: 20

    },

    opcoes: {

        flex: 1,
        paddingBottom: 100

    },

    containers: {

        height: 300,
        width: 340,
        marginTop: 10,
        marginLeft: 10,
        marginBottom: 10,
        borderBottomWidth: 1,
        borderColor: '#2f3f52'

    },

    titulos: {

        color: 'white',
        fontSize: 18

    },

    texto: {

        color: "white"

    },

    botoess: {

        width: "90%",
        height: 70,
        backgroundColor: "#222c38",
        marginTop: 10,
        marginLeft: 20,
        justifyContent: "center",
        paddingLeft: 10,
        borderRightWidth: 2,
        borderRightColor: "gold",
        borderRadius: 20,

    },

    rodape: {

        flexDirection: 'row',
        backgroundColor: '#243242',
        width: '100%',
        height: 60,
        justifyContent: 'space-around',
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 10,
        position: "absolute",
        bottom: 37

    },

    botaos: {

        alignItems: 'center',
        justifyContent: 'center',

    },

    icones: { 
        
        fontSize: 28 
    
    },

    textos: {

        color: 'white',
        fontsize: 19,

    },

})
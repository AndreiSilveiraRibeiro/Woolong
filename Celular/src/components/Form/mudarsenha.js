import React, { useState } from "react";
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from "react-native";
import { useNavigation } from "@react-navigation/native";
import api from "./api";
import { Ionicons } from "@expo/vector-icons";

export default function Mudarsenha() {

    const navegacao = useNavigation();
    const [senhaAntigo, setsenhaAntigo] = useState('');
    const [senhaNovo, setsenhaNovo] = useState('');

    const mudasenha = async () => {

        if (!senhaAntigo || !senhaNovo) {

            Alert.alert('Atenção', 'Preencha ambos os campos');
            return;

        }

        try {

            const resposta = await api.put('/usuarios/dados/senha', {

                senhaAntiga: senhaAntigo,
                senhaNova: senhaNovo

            });

            Alert.alert('Sucesso', resposta.data.mensagem || 'Senha alterado com sucesso!');
            navegacao.goBack();

        } catch (error) {

            console.error('Erro ao mudar senha:', error);
            const mensagem = error.response?.data?.erro || 'Erro ao alterar senha';
            Alert.alert('Erro', mensagem);
        }
    };

    return (

        <View style={estilo.tela}>

            <TouchableOpacity style={estilo.containervoltar} onPress={() => navegacao.replace('Configuracao')}>
            
                <Ionicons name="arrow-back" style={estilo.setavoltar}/>

            </TouchableOpacity>

            <Text style={estilo.titulo}>Mudar Senha</Text>

            <View style={estilo.formulario}>

                <View>

                    <TextInput

                        style={estilo.input}
                        placeholder="Senha atual"
                        placeholderTextColor={'#ececec'}
                        autoCapitalize="none"
                        value={senhaAntigo}
                        keyboardType="default"
                        onChangeText={setsenhaAntigo}
                    />
                </View>

                <View>

                    <TextInput
                        style={estilo.input}
                        placeholder="Nova senha"
                        placeholderTextColor={'#ececec'}
                        keyboardType="default"
                        autoCapitalize="none"
                        value={senhaNovo}
                        onChangeText={setsenhaNovo}
                    />

                </View>

                <View>

                    <TouchableOpacity style={estilo.botao} onPress={mudasenha}>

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

        fontSize: 25,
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

    telefone: {

        fontSize: 16,
        color: "white",
        paddingTop: 10,

    },

    formulario: {

        width: '100%',
        marginTop: 150,

    },

    input: {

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
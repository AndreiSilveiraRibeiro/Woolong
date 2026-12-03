import React, { useCallback, useState } from "react";
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import api from "./api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";

export default function Mudartelefone() {

    const navigation = useNavigation();
    const [telefonerepetido, setTelefonerepetido] = useState('');
    const [telefoneNovo, setTelefoneNovo] = useState('');
    const [telefone, setTelefone] = useState('')

    const dados = async () => {

        const telefone = await AsyncStorage.getItem("@Woolong:telefone")
        const telefonemascarado = `(${telefone.slice(1,3)}) *****-${telefone.slice(11,15)}`
        setTelefone(telefonemascarado)

    }

    const mudatelefone = async () => {

        if (!telefoneNovo) {

            Alert.alert('Atenção', 'Preencha ambos os campos');
            return;

        }

        if (telefoneNovo !== telefonerepetido) {

            Alert.alert("Atenção", "Os Telefones não são iguais!")
            return

        }

        try {

            const resposta = await api.put('/usuarios/dados/telefone', {

                telefone: telefoneNovo

            });

            Alert.alert('Sucesso', `${resposta.data.mensagem}`);
            await AsyncStorage.setItem('@Woolong:telefone', String(resposta.data.telefone));
            navigation.goBack();

        } catch (error) {

            console.error('Erro ao mudar o telefone:', error);
            const mensagem = error.response?.data?.erro || 'Erro ao alterar o telefone';
            Alert.alert('Erro', mensagem);

        }
    };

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

        return telefone;
        
    };

    useFocusEffect(

        useCallback(() => {

            dados()

        })

    )

    const handleChange1 = (item) => {

        setTelefoneNovo(formatar(item))

    }

    const handleChange2 = (item) => {

        setTelefonerepetido(formatar(item))

    }

    return (

        <View style={estilo.tela}>

            <TouchableOpacity style={estilo.containervoltar} onPress={() => navigation.replace('Configuracao')}>

                <Ionicons name="arrow-back" style={estilo.setavoltar}/>

            </TouchableOpacity>

            <Text style={estilo.titulo}>Mudar Telefone</Text>

            <View style={estilo.containertitulo}>

                <Text style={estilo.telefone}>Seu atual telefone</Text>

                <Text style={[estilo.telefone, {fontSize: 20}]}>{telefone}</Text>

            </View>

            <View style={estilo.formulario}>

                <View>

                    <TextInput

                        style={[estilo.input, {marginTop: 50,}]}
                        placeholder="Telefone Novo"
                        placeholderTextColor={'#ececec'}
                        keyboardType="number-pad"
                        autoCapitalize="none"
                        value={telefoneNovo}
                        onChangeText={handleChange1}

                    />

                </View>

                <View>

                    <TextInput

                        style={estilo.input}
                        placeholder="Repita o Telefone"
                        placeholderTextColor={'#ececec'}
                        keyboardType="number-pad"
                        autoCapitalize="none"
                        value={telefonerepetido}
                        onChangeText={handleChange2}

                    />

                </View>

                <View>

                    <TouchableOpacity style={estilo.botao} onPress={mudatelefone}>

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

    telefone: {

        fontSize: 16,
        color: "white",
        paddingTop: 10,

    },

    formulario: {

        width: "100%",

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
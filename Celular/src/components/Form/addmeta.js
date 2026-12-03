import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TextInput, Pressable, TouchableOpacity, ScrollView, Keyboard, Alert, KeyboardAvoidingView, Platform, Linking } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from "./api";

export default function Addmeta() {

    const navigation = useNavigation();
    const route = useRoute();
    const [nome, setNome] = useState('');
    const [valor, setValor] = useState('');
    const [botaosalvar, setBotaosalvar] = useState('Salvar');

    const limparValor = (texto) => {

        if (!texto) return 0;

        return parseFloat(

            String(texto).replace(/\./g, '').replace(',', '.')

        ) || 0;

    };

    const formatarMoeda = (numero) => {

        if (!numero && numero !== 0) return '0,00';

        return Number(numero).toLocaleString('pt-BR', {

            minimumFractionDigits: 2,
            maximumFractionDigits: 2,

        });

    };

    const formatarvalor = (texto) => {

        let numeros = texto.replace(/\D/g, '');
        
        if (!numeros) return '';
        
        numeros = numeros.replace(/^0+(?=\d)/, '');
        
        numeros = numeros.slice(0, 15);
        
        numeros = numeros.padStart(3, '0');
        
        const centavos = numeros.slice(-2);
        const inteiro = numeros.slice(0, -2);
        const inteiroFormatado = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
        
        return `${inteiroFormatado},${centavos}`;

    };

    async function Verificar() {

        if (!nome || !valor) {

            Alert.alert("❌ Erro", "Preencha todos os campos obrigatórios");

            return;

        }

        const dados = {

            nome: nome,
            valor: limparValor(valor),


        };

        setBotaosalvar("Salvando...");

        try {

            const resposta = await api.post('/transacoes/meta', dados);

            const metas = resposta.data.metas.map(item => item.nome)

            await AsyncStorage.removeItem('@Woolong:categoria');

            await AsyncStorage.setItem("@Woolong:categoria", JSON.stringify(metas))
            
            Alert.alert("✅ Sucesso", resposta.data.msg || "Meta criada com sucesso!");

            setNome('');
            setValor('');
            setBotaosalvar("Salvar");

        } catch (error) {

            const msg = error.response?.data?.erro || 'Erro ao salvar meta';

            Alert.alert("❌ Erro", msg);

            setBotaosalvar("Salvar");
        }
    }

    useEffect(() => {

        const carregar = async () => {

            

        };

        carregar();

    }, []);

    return (

        <View style={estilo.container}>

            <TouchableOpacity style={estilo.containervoltar} onPress={() => navigation.replace('Meta')}>

                <Ionicons name="arrow-back" style={estilo.setavoltar} />

            </TouchableOpacity>


            <ScrollView style={estilo.formulario} keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}>

                <Text style={estilo.texto}>Nome da Meta</Text>

                <TextInput value={nome} onChangeText={setNome} style={estilo.input} placeholder="Nome" placeholderTextColor={'white'}/>


                <Text style={estilo.texto}>Valor (R$)</Text>

                <TextInput value={valor} onChangeText={(texto) => setValor(formatarvalor(texto))} style={estilo.input} placeholder="Ex: 150.50" keyboardType="decimal-pad" placeholderTextColor={'white'}/>

                <View style={estilo.containerbotao}>

                    <TouchableOpacity style={estilo.botao} onPress={() => Verificar()} disabled={botaosalvar === "Salvando..."}>

                        <Text style={estilo.textobotao}>{botaosalvar}</Text>

                    </TouchableOpacity>

                </View>

            </ScrollView>

        </View>
    );
}

const estilo = StyleSheet.create({

    container: { 
        
        backgroundColor: "#171E26",
        flex: 1 
    },

    containervoltar: { 

        position: "absolute",
        top: 60, 
        marginLeft: 8, 
        flexDirection: "row" 
    
    },

    setavoltar: { 
        
        fontSize: 30, 
        marginTop: 2, 
        color: "white" 
    
    },

    formulario: { 
         
        marginTop: 110
    
    },

    texto: { 
        
        fontSize: 16, 
        paddingLeft: 20, 
        paddingTop: 15,
        color: "white" 
    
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

    containerbotao: { 
        
        marginTop: 10, 
        marginBottom: 25, 
        width: "100%", 
        height: 100, 
        paddingVertical: 10, 
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10 
    
    },

    botao: { 
        
        backgroundColor: "gold",
        marginTop: 10, 
        width: 220, height: 60, 
        marginLeft: "auto", 
        marginRight: "auto", 
        textAlign: "center", 
        borderRadius: 20, 
        justifyContent: 'center', 
        alignItems: 'center' 
    
    },

    textobotao: { 
        
        color: "black", 
        fontSize: 18 
    
    },
});
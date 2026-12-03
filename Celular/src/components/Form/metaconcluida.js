import React, { useState, useCallback, useMemo, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ScrollView} from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GestureHandlerRootView, TextInput } from "react-native-gesture-handler";
import Swipeable from 'react-native-gesture-handler/Swipeable';
import { RectButton } from 'react-native-gesture-handler';

export default function Metaconcluida() {

    const navigation = useNavigation();
    const [metas, setmetas] = useState([])

    const formatarvalor = (numero) => {

        if (!numero && numero !== 0) return '0,00';

        return Number(numero).toLocaleString('pt-BR', {

            minimumFractionDigits: 2,
            maximumFractionDigits: 2,

        });

    };

    const carregarTransacoesIniciais = async () => {

        try {

            const resposta = await api.get("/metas/dados")

            setmetas(resposta.data.concluidos)

        } catch (error) {

            console.error('Erro ao carregar dados iniciais:', error);

        }

    };

    useFocusEffect(

        useCallback(() => {
            
            carregarTransacoesIniciais()

        }, [])

    );

    return (

        <View style={estilo.container}>

            <View style={estilo.tituloContainer}>

                <Text style={estilo.titulo}>Metas</Text>

                <View style={estilo.opcoes}>

                    <TouchableOpacity style={{ width: 70, marginRight: 'auto'}} onPress={() => navigation.replace('Inicial')}>

                        <Text style={[estilo.opcoestexto, {textAlign: 'center'}]}>Inicio</Text>

                    </TouchableOpacity>

                    <TouchableOpacity style={{ marginLeft: 'auto', marginRight: 'auto'}} onPress={() => navigation.replace('Graficos')}>

                        <Text style={estilo.opcoestexto}>Graficos</Text>

                    </TouchableOpacity>

                    <TouchableOpacity style={{marginRight: 'auto', marginLeft: 'auto', borderColor: 'gold', borderBottomWidth: 2}}>

                        <Text style={[estilo.opcoestexto, {color: 'gold'}]}>Metas</Text>

                    </TouchableOpacity>

                </View>

            </View>

            <View style={{flexDirection: "row", marginLeft: "auto", marginRight: "auto"}}>

                <TouchableOpacity style={estilo.filtroe} onPress={() => navigation.replace('Meta')}>

                    <Text style={{color: "white", margin: "auto"}}>Em andamento</Text>

                </TouchableOpacity>

                <TouchableOpacity style={estilo.filtroc}>

                    <Text style={{color: "gold", margin: "auto"}}>Concluídas</Text>

                </TouchableOpacity>

            </View>

            <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 120 }}>

                {(metas || []).map((item) => (
                
                    <View key={item.id_metas} style={estilo.metas}>

                        <Text style={estilo.metasnome}>{item.nome}</Text>

                        <Text style={estilo.metasvalor}>R$ {formatarvalor(item.valor_atual)} / R$ {formatarvalor(item.valor)}</Text>

                        <Text style={estilo.metastexto}>Concluido</Text>

                    </View>

                ))}

            </ScrollView>

            <View style={estilo.rodape}>

                <TouchableOpacity style={estilo.botaos} onPress={() => navigation.replace('Inicial')}>

                    <Ionicons name="albums-outline" style={estilo.icones} />

                    <Text style={estilo.textos}>planilhas</Text>

                </TouchableOpacity>

                <TouchableOpacity style={estilo.botaos} onPress={() => navigation.replace('Comunidade')}>

                    <Ionicons name="chatbox" style={estilo.icones}/>

                    <Text style={estilo.textos}>comunidade</Text>

                </TouchableOpacity>

                <TouchableOpacity style={estilo.botaos} onPress={() => navigation.replace('Configuracao')}>

                    <Ionicons name="person-circle" style={estilo.icones}/>

                    <Text style={estilo.textos}>Configuração</Text>

                </TouchableOpacity>

            </View>

        </View>
    );

};

const estilo = StyleSheet.create({

    container: {

        backgroundColor: '#171E26',
        flex: 1,

    },

    tituloContainer: {

        paddingTop: 40,
        paddingLeft: 20,
        marginBottom: 20,
        height: 130,
        borderBottomColor: '#1e1e31',
        borderBottomWidth: 2,


    },

    titulo: {

        color: 'white',
        fontSize: 23,
        paddingTop: 10

    },

    iconbotao: {

        width: 30,
        height: 30,
        marginLeft: "auto",
        marginRight: 20,
        borderRadius: 20,
        marginTop: -35,
        marginBottom: 10,

    },

    icon: {

        width: 40,
        height: 40,
        marginLeft: "auto",
        marginRight: 20,
        borderRadius: 20,
        fontSize: 30,
        paddingLeft: 4,
        paddingTop: 6,

    },

    opcoes: {

        flexDirection: "row",
        paddingTop: 14,
        fontSize: 18

    },

    opcoestexto: {

        color: "white",
        fontSize: 18,

    },

    filtroe: {

        borderColor: '#02023a',
        borderWidth: 1,
        borderRightWidth: 0,
        borderTopLeftRadius: 10,
        borderBottomLeftRadius: 10,
        height: 50,
        width: 150,

    },

    filtroc: {

        borderColor: '#02023a',
        borderBottomColor: 'gold',
        borderBottomWidth: 2,
        borderWidth: 1,
        borderLeftWidth: 0,
        borderTopRightRadius: 10,
        borderBottomRightRadius: 10,
        height: 50,
        width: 150,

    },

    metas: {

        backgroundColor: '#192636',
        marginLeft: 'auto',
        marginRight: 'auto',
        marginTop: 10,
        width: "90%",
        height: 130,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: "#151c24",

    },

    metasnome: {

        color: 'white',
        fontSize: 18,
        marginLeft: 30,
        marginTop: 10

    },

    metasvalor: {

        color: '#c0bebe',
        fontSize: 14,
        marginLeft: 25,
        marginTop: 10

    },

    metastexto: {

        color: 'gold',
        fontSize: 17,
        marginLeft: 25,
        marginTop: 10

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

});
import React, { useState, useCallback, useMemo, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, FlatList} from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { VictoryChart, VictoryBar, VictoryAxis, VictoryTheme } from 'victory-native';
import { ScrollView } from "react-native-gesture-handler";

export default function Inicial() {

    const navigation = useNavigation();
    const [dados, setDados] = useState([])
    const [categoria, setCategoria] = useState([])
    const [saldo, setSaldo] = useState()
    const alturaGrafico = Math.max(200, dados.length * 60);
    const paleta = [

    '#00f5ff',
    '#ff0055',
    '#f9f002',
    '#00ff9f',
    '#b100ff',
    '#ff6600',
    '#ff00e6',
    '#00ff41',

    ]

    const formatarvalor = (numero) => {

        if (!numero && numero !== 0) return '0,00';

        return Number(numero).toLocaleString('pt-BR', {

            minimumFractionDigits: 2,
            maximumFractionDigits: 2,

        });

    };

    const formatar = (item) => {

        if (item.length >= 8) return `${item.slice(0, 7)}...`;

        return item

    };

    const corPorCategoria = (nome) => {

        let hash = 0;
        for (let i = 0; i < nome.length; i++) {

            hash = nome.charCodeAt(i) + ((hash << 5) - hash);

        }
        
        return paleta[Math.abs(hash) % paleta.length];

    };

    const pegardados = async () => {

        try {

            const resposta = await api.get("/transacoes/dados")
            const dadoscoluna = resposta.data.dadoscoluna
            const saldonovo = resposta.data.valortotal
            const final = dadoscoluna.map((item) => ({x: formatar(item.categoria), y: Number(item.total)}))
            setDados(final)
            setCategoria(dadoscoluna)
            setSaldo(saldonovo['total'])

        } catch (error) {

            console.error('Erro ao carregar os dados:', error);

        }

    }

    useFocusEffect(
    
        useCallback(() => {
            
            pegardados()

        }, [])

    );

    return (

        <View style={estilo.container}>

            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingBottom: 120 }}>

                <View style={estilo.tituloContainer}>
                
                    <Text style={estilo.titulo}>Graficos</Text>

                    <View style={estilo.opcoes}>

                        <TouchableOpacity style={{ width: 70, marginRight: 'auto'}} onPress={() => navigation.replace('Inicial')}>

                            <Text style={[estilo.opcoestexto, {textAlign: 'center'}]}>Inicio</Text>

                        </TouchableOpacity>

                        <TouchableOpacity style={{ marginLeft: 'auto', marginRight: 'auto', borderColor: 'gold', borderBottomWidth: 2}} onPress={() => navigation.replace('Graficos')}>

                            <Text style={[estilo.opcoestexto, {color: 'gold'}]}>Graficos</Text>

                        </TouchableOpacity>

                        <TouchableOpacity style={{marginRight: 'auto', marginLeft: 'auto'}} onPress={() => navigation.replace('Meta')}>

                            <Text style={estilo.opcoestexto}>Metas</Text>

                        </TouchableOpacity>

                    </View>

                </View>

                <Text style={estilo.subtitulo}>Gasto por categoria</Text>

                <VictoryChart padding={{ top: 30, bottom: 60, left: 80, right: 40 }} height={alturaGrafico} width={350} domainPadding={{ x: 20, y: 100 }}>

                    <VictoryAxis 
                    
                    style={{

                        tickLabels: {
                            
                            fill: "#b6b5b5",
                            fontSize: 13
                        
                        },

                    }}/>

                    <VictoryAxis
                    
                    dependentAxis

                    tickFormat={(t) => `R$ ${t}`}
                    
                    style={{

                        tickLabels: {
                            
                            fill: "#b6b5b5",
                            fontSize: 13
                        
                        },

                    }}/>

                    <VictoryBar 
                    
                    data={dados}

                    horizontal
                    
                    style={{

                        data: {

                            fill: ({datum}) => corPorCategoria(datum.x),
                            width: 10

                        },

                    }}
                    
                    />
                    
                </VictoryChart>


                {/*<Text style={estilo.subtitulo}>Opcoes Graficos</Text>

                <TouchableOpacity style={estilo.botoess}>

                    <Text style={estilo.texto}>Relatorio</Text>

                </TouchableOpacity>

                <TouchableOpacity style={estilo.botoess}>

                    <Text style={estilo.texto}>Relatorio</Text>

                </TouchableOpacity> Deixar pro futuro*/}

                <Text style={estilo.subtitulo}>Categoria</Text>

                {categoria.map((item, index) => (

                    <TouchableOpacity key={item.categoria} onPress={() => navigation.replace("Graficov", {nome: item.categoria})}>

                        <View style={estilo.cplanilha}>

                            <View style={{flexDirection: 'row'}}>

                                <Text style={estilo.texto1}>{item.categoria}</Text>

                            </View>

                            <View style={{flexDirection: 'row'}}>

                                <Text style={estilo.texto2}>{saldo > 0 ? ((item.total / saldo) * 100).toFixed(0) : 0}% - </Text>

                                <Text style={estilo.texto2}>R$ {formatarvalor(item.total)}</Text>

                                <Ionicons name="arrow-forward" style={estilo.seta}/>
                                
                            </View>

                        </View>

                    </TouchableOpacity>
                    
                ))}

            </ScrollView>

            <View style={estilo.rodape}>
            
                <TouchableOpacity style={estilo.botaos}>

                    <Ionicons name="albums-outline" style={estilo.icones} onPress={() => navigation.replace('Inicial')}/>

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

    subtitulo: {

        color: 'white',
        fontSize: 20,
        paddingTop: 10,
        paddingLeft: 13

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

    containerplanilha: {

        marginTop: 30,

    },

    ctituloplanilha: {

        flexDirection: "row",
        marginBottom: 10

    },

    tituloplanilha: {

        color: 'white',
        fontSize: 20,
        marginLeft: 10,

    },

    cplanilha: {

        borderBottomWidth: 1,
        borderColor: '#263342',
        width: "85%",
        height: 80,
        marginLeft: 20,
        marginTop: 10

    },

    texto1: {

        color: '#039e6b',
        fontSize: 18,

    },

    texto2: {

        color: '#b6b3b3',
        fontSize: 13,
        marginTop: 9,

    },

    seta: {

        color: 'white',
        fontSize: 30,
        marginLeft: "auto"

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

});
import React, { useState, useCallback, useMemo, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, FlatList} from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect, useRoute } from "@react-navigation/native";
import api from './api';
import { VictoryChart, VictoryArea, VictoryAxis } from 'victory-native';
import { Defs, LinearGradient, Stop } from 'react-native-svg';
import { ScrollView } from "react-native-gesture-handler";

export default function Graficov() {

    const navigation = useNavigation();
    const route = useRoute();
    const { nome } = route.params;
    const [categoria, setCategoria] = useState([])
    const [saldo, setSaldo] = useState(0)
    const [dados, setDados] = useState([])
    const [gasto, setGasto] = useState(0)
    const [grafico, setGrafico] = useState([]);

    const formatarvalor = (numero) => {

        if (!numero && numero !== 0) return '0,00';

        return Number(numero).toLocaleString('pt-BR', {

            minimumFractionDigits: 2,
            maximumFractionDigits: 2,

        });

    };
    
    const formatarData = (data) => {

        if (!data) return '';
        
        const d = new Date(data);
        if (isNaN(d)) return data;
        
        const dia = String(d.getDate()).padStart(2, '0');
        const mes = String(d.getMonth() + 1).padStart(2, '0');
        const ano = d.getFullYear();
        
        return `${dia}/${mes}`;

    };

    const pegardados = async () => {

        try {

            const resposta = await api.get(`/transacoes/dados/${(nome)}`)
            setCategoria(resposta.data.categoria || []);
            setGrafico(resposta.data.grafico || []);
            setGasto(resposta.data.gasto || 0);
            setSaldo(resposta.data.saldo || 0);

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

                <TouchableOpacity style={estilo.containervoltar} onPress={() => navigation.replace('Graficos')}>
                
                    <Ionicons name="arrow-back" style={estilo.setavoltar} />

                </TouchableOpacity>

                <View style={estilo.containeranalise}>

                    <Text style={estilo.textoanalise}>{nome}</Text>

                </View>
            
                <View>

                    <Text style={estilo.valor}>R$ {formatarvalor(gasto)}</Text>

                    <Text style={estilo.texto}>{saldo > 0 ? ((gasto / saldo) * 100).toFixed(0) : 0}% do total do saldo</Text>

                    <VictoryChart

                        domainPadding={{ x: 20, y: 10 }}
                        height={250}
                        padding={{ top: 40, bottom: 60, left: 70, right: 30 }}

                    >
                        <Defs>

                            <LinearGradient id="gradiente" x1="0%" y1="0%" x2="0%" y2="100%">

                                <Stop offset="0%" stopColor="#ff0064" stopOpacity="0.6" />
                                <Stop offset="100%" stopColor="#ff0064" stopOpacity="0" />

                            </LinearGradient>
                            
                        </Defs>
                        
                        <VictoryAxis

                            style={{
                                tickLabels: { fill: '#b6b5b5', fontSize: 10 },
                                axis: { stroke: '#3a4a5a' },
                                ticks: { stroke: 'transparent' },
                            }}

                        />

                        <VictoryAxis

                            dependentAxis
                            tickFormat={(t) => `R$ ${t}`}
                            style={{
                                tickLabels: { fill: '#b6b5b5', fontSize: 10 },
                                axis: { stroke: '#3a4a5a' },
                                ticks: { stroke: 'transparent' },
                            }}

                        />
                        
                        <VictoryArea

                            data={grafico}
                            x="x"
                            y="y"
                            interpolation="monotoneX"
                            style={{

                                data: {

                                    fill: 'url(#gradiente)',
                                    stroke: '#ff0064',
                                    strokeWidth: 2,

                                },

                            }}

                        />
                        
                    </VictoryChart>

                    <Text style={estilo.subtitulo}>Principais Gastos</Text>

                    {categoria.map((item) => (

                        <TouchableOpacity key={item.id_pf} style={estilo.cplanilha} onPress={() => navigation.replace("Graficov", {nome: item.categoria})}>
                        
                            <View style={{flexDirection: 'row'}}>

                                <Text style={estilo.texto1}>{item.categoria}</Text>

                            </View>

                            <View style={{flexDirection: 'row'}}>

                                <Text style={estilo.texto2}>{formatarData(item.data)}</Text>

                                <Text style={estilo.texto3}>R$ {formatarvalor(item.total)}</Text>

                                <Ionicons name="arrow-forward" style={estilo.seta}/>
                                
                            </View>

                        </TouchableOpacity>

                    ))}

                </View>

            </ScrollView>

        </View>

    )

}

const estilo = StyleSheet.create({

    container: {

        backgroundColor: '#171E26',
        flex: 1,

    },

    containervoltar: { 

        position: "absolute", 
        top: 60, marginLeft: 8, 
        flexDirection: "row" 
    
    },

    setavoltar: { 
        
        fontSize: 25, 
        marginTop: 2, 
        color: "white" 
    
    },

    textoanalise: { 
        
        fontSize: 25, 
        marginTop: 58,
        marginLeft: 50,
        color: "white" 
    
    },

    valor: {
        
        fontSize: 25, 
        marginTop: 20,
        marginLeft: 20,
        color: "white" 
    
    },

    texto: {
        
        fontSize: 15, 
        marginTop: 5,
        marginLeft: 20,
        color: "#d6d6d6" 
    
    },

    subtitulo: {
        
        fontSize: 18, 
        marginTop: 20,
        marginLeft: 20,
        color: "white" 
    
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
        height: 70,
        marginLeft: 20,
        marginTop: 10

    },

    texto1: {

        color: 'white',
        fontSize: 18,

    },

    texto2: {

        color: '#b6b3b3',
        fontSize: 15,
        marginTop: 2,

    },

    texto3: {

        color: 'white',
        fontSize: 18,
        marginRight: 10,
        marginLeft: "auto",
        marginTop: -10

    },

    seta: {

        color: 'white',
        fontSize: 27,
        marginTop: -10

    },

})
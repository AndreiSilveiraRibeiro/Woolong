import React, { useState, useCallback } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Dimensions } from "react-native";
import api from "./api";
import { Ionicons } from "@expo/vector-icons";
import { BarChart, LineChart, PieChart  } from "react-native-chart-kit";
import { useNavigation, useFocusEffect } from "@react-navigation/native";

const screenWidth = Dimensions.get("window").width;

export default function Receita() {

    const navegacao = useNavigation();
    const [receita, setReceita] = useState("0,00");
    const [graficos, setGraficos] = useState(null);
    const [loading, setLoading] = useState(true);

    const formatarvalor = (numero) => {
        if (!numero && numero !== 0) return '0,00';
        return Number(numero).toLocaleString('pt-BR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    };

    const dados = async () => {

        try {

            setLoading(true);

            const resposta = await api.get("/adm/receita");

            setReceita(formatarvalor(resposta.data.receita));
            setGraficos(resposta.data);

        } catch (error) {

            console.error('Erro ao carregar dados:', error);

        } finally {

            setLoading(false);

        }
    };

    useFocusEffect(

        useCallback(() => {

            dados();

        }, [])

    );

    const chartConfig = {
        backgroundGradientFrom: "#1E2732",
        backgroundGradientTo: "#1E2732",
        color: (opacity = 1) => `rgba(255, 215, 0, ${opacity})`, // Dourado
        labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`, // Branco
        strokeWidth: 2,
        barPercentage: 0.6,
        decimalPlaces: 2,
        propsForBackgroundLines: {
            strokeDasharray: "", 
            stroke: "#354658",   
        },
    };

    return (

        <ScrollView style={estilo.container} contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}>
            
            {/* HEADER E NAVEGAÇÃO */}
            <View style={{ paddingHorizontal: 10 }}>

                <TouchableOpacity style={estilo.containervoltar} onPress={() => navegacao.replace('Configuracao')}>

                    <Ionicons name="arrow-back" style={estilo.setavoltar} />

                </TouchableOpacity>

                <View style={estilo.opcoes}>

                    <View style={{flexDirection: 'row', marginLeft: 'auto', marginRight: 'auto'}}>

                        <TouchableOpacity style={estilo.quadrado} onPress={() => navegacao.replace('Adm')}> 

                            <Text style={estilo.texto}>Usuarios</Text>

                        </TouchableOpacity>

                        <TouchableOpacity style={[estilo.quadrado, {borderBottomWidth: 1.5, borderBottomColor: 'gold'}]}> 

                            <Text style={[estilo.texto, {color: 'gold'}]}>Receita</Text>

                        </TouchableOpacity>

                        <TouchableOpacity style={estilo.quadrado}> 

                            <Text style={estilo.texto}>Marketing</Text>

                        </TouchableOpacity>

                        <TouchableOpacity style={estilo.quadrado}> 

                            <Text style={estilo.texto}>Segurança</Text>

                        </TouchableOpacity>

                    </View>

                </View>

            </View>

            <View style={{flexDirection: 'row', marginTop: 10, paddingHorizontal: 10}}>
                <Text style={estilo.textor}>Receita: </Text>
                <View style={estilo.receita}>
                    <Text style={estilo.dinheiro}>R$ {receita}</Text>
                </View>
            </View>

            {loading ? (

                <View style={{ marginTop: 50, alignItems: 'center' }}>

                    <ActivityIndicator size="large" color="gold" />

                    <Text style={{ color: '#fff', marginTop: 10 }}>Carregando dados...</Text>

                </View>

            ) : graficos ? (

                <View style={{ paddingBottom: 40 }}>

                    <View style={estilo.graficoBox}>

                        <Text style={estilo.tituloGrafico}>Status dos Clientes</Text>

                        <BarChart

                            data={{

                                labels: graficos.grafico_status.labels,
                                datasets: [{ data: graficos.grafico_status.dados }]

                            }}

                            width={screenWidth - 20}
                            height={220}
                            yAxisLabel=""
                            yAxisSuffix=""
                            chartConfig={chartConfig}
                            fromZero={true}
                            showValuesOnTopOfBars={true}
                            style={estilo.graficoEstilo}

                        />

                    </View>

                    <View style={estilo.graficoBox}>

                        <Text style={estilo.tituloGrafico}>Evolução do Faturamento</Text>
                        
                        {graficos.grafico_lucro.labels.length > 1 ? (

                            <LineChart
                            
                                data={{

                                    labels: graficos.grafico_lucro.labels,
                                    datasets: [{ 
                                        data: graficos.grafico_lucro.dados,
                                        color: (opacity = 1) => `rgba(75, 192, 192, ${opacity})`,
                                        strokeWidth: 3

                                    }]

                                }}

                                width={screenWidth - 20}
                                height={220}
                                yAxisLabel="R$ "
                                chartConfig={chartConfig}
                                bezier
                                style={estilo.graficoEstilo}

                            />

                        ) : (

                            <Text style={{ color: '#aaa', textAlign: 'center', marginTop: 20, marginBottom: 20 }}>

                                Dados insuficientes para gerar o gráfico de linha.

                            </Text>

                        )}

                    </View>

                    <View style={estilo.graficoBox}>

                        <Text style={estilo.tituloGrafico}>Lucro por Plano (R$)</Text>
                        
                        {graficos.grafico_planos?.reduce((acc, item) => acc + item.population, 0) > 0 ? (

                            <PieChart

                                data={graficos.grafico_planos}
                                width={screenWidth - 20}
                                height={220}
                                chartConfig={chartConfig}
                                accessor={"population"}
                                backgroundColor={"transparent"}
                                paddingLeft={"15"}
                                center={[10, 0]}
                                absolute
                                style={estilo.graficoEstilo}

                            />

                        ) : (

                            <Text style={{ color: '#aaa', textAlign: 'center', marginTop: 20, marginBottom: 20 }}>

                                Nenhum pagamento aprovado para gerar o gráfico de planos.

                            </Text>

                        )}

                    </View>

                </View>

            ) : (

                <Text style={{ color: 'red', textAlign: 'center', marginTop: 20 }}>

                    Erro ao carregar os gráficos.

                </Text>

            )}

        </ScrollView>

    );
}

const estilo = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#171E26",
    },

    containervoltar: {
        marginTop: 30,
        marginBottom: 10
    },

    setavoltar: { 
        fontSize: 30, 
        marginTop: 2, 
        color: "white" 
    },

    opcoes: {
        borderBottomWidth: 1,
        borderColor: '#354658',
        width: "100%",
        borderRadius: 10
    },

    quadrado: {
        marginTop: 10,
        marginLeft: 10,
        marginRight: 'auto',
    },

    texto: {
        fontSize: 17,
        margin: "auto",
        color: 'white'
    },

    textor: {
        color: 'white',
        fontSize: 18,
        marginLeft: 10,
        marginTop: 10
    },

    dinheiro: {
        color: 'white',
        fontSize: 17,
        margin: 'auto',
        paddingRight: 10,
        marginTop: 12
    },

    graficoBox: {
        backgroundColor: '#1E2732',
        borderRadius: 10,
        marginTop: 20,
        marginHorizontal: 10,
        paddingVertical: 15,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#354658',
    },

    tituloGrafico: {
        color: 'gold',
        fontSize: 16,
        fontWeight: 'bold',
        alignSelf: 'flex-start',
        marginLeft: 15,
        marginBottom: 10,
    },

    graficoEstilo: {
        borderRadius: 8,
        marginLeft: -10,
    }

});
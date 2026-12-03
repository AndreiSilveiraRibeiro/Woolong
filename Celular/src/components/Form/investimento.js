import React, { useEffect, useState, useCallback, useMemo } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, ScrollView, Alert, FlatList} from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { VictoryPie, VictoryChart, VictoryBar, VictoryGroup, VictoryAxis, VictoryTheme, Style } from 'victory-native';
import AsyncStorage from "@react-native-async-storage/async-storage";
import api from "./api";

export default function Graficos() {

    const navegacao = useNavigation()
    const [dadospizza, setPizza] = useState([])
    const [dadoscoluna, setDadosColuna] = useState({ gastos: [], ganhos: [] });
    const cor = ['#8fe28f', '#f7473a', '#6664e2']
    const [filtros, setFiltro] = useState(false);
    const [dadosgastos, setGasto] = useState(false);
    const [dadosganhos, setGanhos] = useState(false);
    const [dadosparcelado, setParcelado] = useState(false);
    const [categoriasFiltrada, setCategoriaFiltrada] = useState([]);
    const [categorias, setCategoria] = useState([]);
    const [ultimoId, setUltimoId] = useState(0);
    const [transacoes, setTransacoes] = useState([]);
    const [categoriaselecionada, setCategoriaselecionada] = useState([]);
    const [categorianova, setCategorianova] = useState([]);
    const [dadospizzaOriginal, setDadospizzaOriginal] = useState([]);
    const [menudado, setMenu] = useState(false)

    const formatarDataEixo = (dataString) => {

        if (!dataString) return '';

        try {

            const data = new Date(dataString);

            if (isNaN(data)) return dataString;

            const dias = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

            const diaSemana = dias[data.getUTCDay()];

            const dia = data.getUTCDate().toString().padStart(2, '0');

            return `${diaSemana} ${dia}`;

        } catch {

            return dataString;

        }

    };

    const dadosgrafico = async () => {

        try {
    
            const response = await api.get("/transacoes/dados");

            let dadosbrutopizza = response.data.dadospizza || []

            let dadosbrutopizzas = dadosbrutopizza.filter(item => {
                
                if (dadosgastos === true) {return item.tipo_valor === 'Gasto'}
                else if (dadosganhos === true) {return item.tipo_valor === 'Ganho'}
                else if (dadosparcelado === true) {return item.tipo_pagamento === 'Parcelado'}
                else {return true}
            
            })

            const dados_formatadopizza = dadosbrutopizzas.map((item, index) => {

                let valornumerico = item.total
                if (typeof valornumerico === 'string') {

                    valornumerico = parseFloat(valornumerico.replace(',', '.'))

                }
                if (isNaN(valornumerico) || valornumerico === null || valornumerico === undefined) {

                    valornumerico = 0

                }

                let categoria = item.categoria

                if (categoria.length >= 10) {

                    categoria = categoria.slice(0, 5) + '..';

                }

                return {

                    x: categoria,
                    y: valornumerico,

                }


            })
            
            setPizza(dados_formatadopizza);

            setDadospizzaOriginal(dados_formatadopizza);

            const dadosbrutocoluna = response.data.dadoscoluna || [];

            const acumulado = {};

            dadosbrutocoluna.forEach(item => {

                const total = parseFloat(item.quantidade) || 0;

                if (!acumulado[item.data]) {

                    acumulado[item.data] = { gasto: 0, ganho: 0 };

                }

                if (item.tipo_valor === 'Gasto') {

                    acumulado[item.data].gasto += total;

                } else if (item.tipo_valor === 'Ganho') {

                    acumulado[item.data].ganho += total;

                }

            });

            const gastos = Object.keys(acumulado).map(data => ({

                x: data,
                y: acumulado[data].gasto

            }));

            const ganhos = Object.keys(acumulado).map(data => ({

                x: data,
                y: acumulado[data].ganho

            }));

            setDadosColuna({ gastos, ganhos });
            

        } catch (error) {

            console.error('error', error)

        }
    
    }

    const carregarTransacoesIniciais = async () => {

        try {

            const resposta = await api.get('/transacoes?limit=50&offset=0');
            const novasPF = resposta.data.pf || [];
            const novasPJ = resposta.data.pj || [];
            const todas = [...novasPF, ...novasPJ];

            if (todas.length > 0) {

                const ordenadas = todas.sort((a, b) => b.id - a.id);
                await AsyncStorage.setItem("@Woolong:transacao", JSON.stringify(ordenadas));
                setTransacoes(ordenadas);
                const maiorId = Math.max(...todas.map(t => t.id));

                if (String(maiorId) === String(ultimoId)) {

                    return

                }

                setUltimoId(maiorId);
                await AsyncStorage.setItem('@ultimoId', String(maiorId));
                const categoriaprov = [...new Set(todas.map(t => t.categoria))]
                setCategoria(categoriaprov)

            } else {
                
                
                setUltimoId(0);
                await AsyncStorage.setItem('@ultimoId', '0');

            }

        } catch (error) {

            console.error('Erro ao carregar dados iniciais:', error);

        }

    };

    function selecionarcategoria(dado) {

        setCategoriaselecionada(prev => {

            const novaSelecao = prev.includes(dado) 

                ? prev.filter(c => c !== dado) 

                : [...prev, dado];
            
            if (novaSelecao.length === 0) {

                setPizza(dadospizzaOriginal);

            } else {

                const filtrados = dadospizzaOriginal.filter(item => novaSelecao.includes(item.x));
                setPizza(filtrados);

            }
            
            return novaSelecao;

        });

    }


    useFocusEffect(
    useCallback(() => {
        carregarTransacoesIniciais();
        dadosgrafico();
    }, [])
    );

    useEffect(() => {
    const intervalId = setInterval(() => {
        carregarTransacoesIniciais();
        dadosgrafico();
    }, 30000);
    return () => clearInterval(intervalId);
    }, []);

    function filtrar() {

        if (filtros) {

            setFiltro(false);

        } else {

            setFiltro(true);

        }

    }

    function todos() {

        setGasto(false);
        setGanhos(false);
        setParcelado(false)
        setCategoriaFiltrada([]);

    }

    function mudargasto() {

        if (dadosgastos){

            setGasto(false);
        
        }else {

            setGasto(true);

        }


    }

    function mudarganho() {

        if (dadosganhos) {

            setGanhos(false);

        } else {

            setGanhos(true);

        }

    }

    function mudaprarcelados() {

        if (dadosparcelado) {

            setParcelado(false);

        } else {

            setParcelado(true);

        }

    }

    const total = useMemo(() => {

        return dadospizza.reduce((acc, item) => acc + item.y, 0);

    }, [dadospizza]);

    function mudarmenu () {

        setMenu(prev => !prev);

    }

    const todasDatas = useMemo(() => {

        const gastosDatas = dadoscoluna.gastos?.map(g => g.x) || [];
        const ganhosDatas = dadoscoluna.ganhos?.map(g => g.x) || [];
        return [...new Set([...gastosDatas, ...ganhosDatas])];

    }, [dadoscoluna.gastos, dadoscoluna.ganhos]);

    return(

        <View style={estilo.container}>

            <View>

                <Text style={estilo.titulo}>Woolong</Text>

                <TouchableOpacity style={[estilo.iconbotaofiltro, !filtros ? {} : estilo.iconbotaomudarfiltro]} onPress={() => filtrar()}>
                
                    <Ionicons name='filter' style={[estilo.iconfiltro, !filtros ? {} : {fontSize: 27}]}/>

                </TouchableOpacity>

                <TouchableOpacity style={[estilo.iconbotao, menudado ? {zIndex: 3} : {}]} onPress={mudarmenu}>
                
                    <Ionicons name='menu' style={[estilo.icon, menudado ? {} : {}]}/>

                </TouchableOpacity>

            </View>

            <View style={[estilo.containerfiltro, filtros ? {} : {display: "none"}]} value={filtros}>

                <Text style={[estilo.tipovalor, {color: "#0dfc04"}]}>Tipo de valor</Text>
            
                <View style={estilo.status}>
                    

                    <TouchableOpacity onPress={todos}>

                        <Text style={estilo.textostatus}>Todos</Text>

                    </TouchableOpacity>

                    <TouchableOpacity value={dadosgastos} onPress={() => mudargasto()} style={estilo.statusBotao}>

                        <Text style={[estilo.textostatus, !dadosgastos ? {} : {color: "#0dfc04"}]}>Gastos</Text>

                    </TouchableOpacity>

                    <TouchableOpacity value={dadosganhos} onPress={() => mudarganho()} style={estilo.statusBotao}>

                        <Text style={[estilo.textostatus, !dadosganhos ? {} : {color: "#0dfc04"}]}>Ganhos</Text>

                    </TouchableOpacity>

                    <TouchableOpacity value={dadosparcelado} style={estilo.statusBotao} onPress={() => mudaprarcelados()}>

                        <Text style={[estilo.textostatus, !dadosparcelado ? {} : {color: "#0dfc04"}]}>Parcelados</Text>

                    </TouchableOpacity>
            
                </View>

                <Text style={{color: "#2bfd01", paddingLeft: 8, paddingTop: 2}}>Categoria</Text>

                <View style={estilo.categoriacontainer}> 

                    <FlatList

                        data={categorias}
                        horizontal
                        renderItem={({ item }) => (

                            <TouchableOpacity

                                style={[

                                    estilo.statusBotao

                                ]}

                                onPress={() => {

                                    selecionarcategoria(item);

                                }}
                            >
                                <Text style={[

                                    estilo.textoCategoria,
                                    categoriaselecionada.includes(item) && estilo.statusBotaoselecionado

                                ]}>
                                    {item}
                                </Text>
                            </TouchableOpacity>
                        )}

                        keyExtractor={(item, index) => index.toString()}

                    />

                </View>

            </View>

            <View value={menudado} style={[estilo.menuescolha, menudado ? {} : {display: 'none'}]}>

                <TouchableOpacity style={estilo.opcoes1} onPress={() => navegacao.replace('Graficos')}>

                    <Text style={estilo.textopcoes}>Graficos</Text>

                </TouchableOpacity>

                <TouchableOpacity style={estilo.opcoes}>

                    <Text style={[estilo.textopcoes, {color: "black"}]}>Investimento</Text>

                </TouchableOpacity>

            </View>

            <ScrollView style={estilo.graficos} keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingBottom: 120 }}>

                <Text style={[estilo.semdados, dadoscoluna.ganhos.length === 0 && dadoscoluna.gastos.length === 0 && dadospizza.length === 0 ? {display: "flex"} : {}]}>Sem dados encontrados</Text>

                <View style={[estilo.graficosss, dadospizza.length === 0 ? {display: "none"} : {}]}>

                    <Text style={estilo.titulograficopizza}>Maiores quantidade</Text>

                    <VictoryPie
                    
                    data={dadospizza}
                    x='x'
                    y='y'
                    labels={({ datum }) => {

                        const pct = total > 0 ? ((datum.y / total) * 100).toFixed(0) : 0;
                        return `${datum.x}: ${pct}%`;

                    }}
                    colorScale={cor}
                    innerRadius={20}
                    width={320}
                    height={320}
                    radius={60}
                    labelRadius={68}
                    labelPlacement="parallel"
                    style={{

                        data: { fillOpacity: 0.9, stroke: "#000000", strokeWidth: 1 },
                        labels: { fontSize: 13, fill: "#ffffff" },

                    }}

                    />

                </View>

                <View style={[estilo.graficoss, dadoscoluna.ganhos.length == 0 && dadoscoluna.gastos.length === 0 ? {display: "none"} : {}]}>

                    <Text style={estilo.titulograficocoluna}>Gasto x Ganhos semana</Text>

                    <VictoryChart theme={VictoryTheme.material} domainPadding={{ x: 30, y: 10 }} height={250}>

                        <VictoryAxis

                            tickValues={todasDatas}
                            tickFormat={(t) => formatarDataEixo(t)}

                        />

                        <VictoryAxis dependentAxis />

                        <VictoryGroup offset={15} colorScale={['#ff6384', '#36a2eb']}>

                            <VictoryBar data={dadoscoluna.gastos || []} x="x" y="y" />

                            <VictoryBar data={dadoscoluna.ganhos || []} x="x" y="y" />

                        </VictoryGroup>

                    </VictoryChart>

                </View>

                <View>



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

                <TouchableOpacity style={estilo.botaos} onPress={() => navegacao.replace('Configuracao')}>

                    <Ionicons name="person-circle" style={[estilo.icones]}/>
                    <Text style={[estilo.textos]}>Configuração</Text>

                </TouchableOpacity>
            
            </View>

        </View>

    );

}

const estilo = StyleSheet.create({

    container: {

        backgroundColor: '#2D3036',
        flex: 1,

    },

    titulo: {

        color: "white",
        fontSize: 25,
        paddingTop: 40,
        paddingLeft: 20,
        marginBottom: 10

    },

    containerfiltro: {

        backgroundColor: "#777474",
        width: "90%",
        height: 120,
        marginLeft: "auto",
        marginRight: "auto",
        borderRadius: 20,
        marginTop: 20,
        paddingTop: 10,
        marginBottom: 10,

    },

    tipofiltro: {

        flexDirection: "row"

    },

    iconbotaofiltro: {

        position: "absolute",
        right: 70,
        top: 53,

    },

    iconbotaomudarfiltro: {


    },

    iconfiltro: {

        color: 'white',
        fontSize: 25

    },

    iconbotao: {

        position: "absolute",
        right: 20,
        top: 50,

    },

    icon: {

        color: 'white',
        fontSize: 30,

    },

    menuescolha: {

        backgroundColor: "grey",
        height: "100%",
        width: 150,
        position: "absolute",
        right: 0,
        zIndex: 2,
        marginTop: 50,
        borderTopLeftRadius: 10,

    },

    opcoes1: {

        marginTop: 50,
        paddingLeft: 20,
        color: "white",

    },

    opcoes: {

        paddingTop: 5,
        paddingLeft: 10,
        color: "white",

    },

    textopcoes : {

        color: "white",
        fontSize: 15

    },

    tipovalor: {

        paddingLeft: 10,
        paddingBottom: 3,

    },

    status: {

        flexDirection: "row",
        paddingLeft: 20,
        borderBottomWidth: 1,
        paddingBottom: 10
        

    },

    statusBotao: {

        paddingLeft: 10,

    },

    statusBotaoselecionado: {

        color: '#00ff15'

    },

    textostatus: {

        color: "white",
        fontSize: 14,

    },

    textoCategoria: {

        color: "#fff",
        fontSize: 14,
        paddingTop: 10,
        paddingLeft: 10

    },

    graficos: {

        width: "100%",
        flex: 1,

    },

    titulograficopizza: {

        fontSize: 18,
        paddingLeft: 10,
        paddingBottom: 5,
        paddingTop: 5,
        marginBottom: 15,
        marginLeft: 10,
        marginTop: -30,
        color: "white",
        backgroundColor: '#2D3036',
        borderWidth: 2,
        width: "48%",

    },

    titulograficocoluna: {

        fontSize: 18,
        paddingLeft: 10,
        paddingBottom: 5,
        paddingTop: 5,
        marginBottom: 15,
        marginLeft: 10,
        marginTop: -25,
        color: "white",
        backgroundColor: '#2D3036',
        borderWidth: 2,
        width: "48%",

    },

    graficosss: {

        paddingTop: 10,
        marginTop: 20,
        marginLeft: 20,
        marginRight: 20,
        borderWidth: 2,
        borderColor: "black",
        width: "90%",

    },

    graficoss: {

        paddingTop: 10,
        marginTop: 20,
        marginLeft: 20,
        marginRight: 20,
        borderWidth: 2,
        borderColor: "black",
        width: "90%",

    },

    semdados : {

        color: "white",
        marginLeft: "auto",
        marginRight: "auto",
        marginTop: 30,
        fontSize: 18,
        display: 'none'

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
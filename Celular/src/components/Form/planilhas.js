import React, { useState, useCallback, useMemo, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ScrollView, Alert} from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GestureHandlerRootView, TextInput } from "react-native-gesture-handler";
import Swipeable from 'react-native-gesture-handler/Swipeable';
import { RectButton } from 'react-native-gesture-handler';

export default function Inicial() {

    const navigation = useNavigation();
    const [transacoes, setTransacoes] = useState([]);
    const [ultimoId, setUltimoId] = useState(0);
    const [categoria, setCategoria] = useState([]);
    const [filtros, setFiltro] = useState(false);
    const [gastos, setGasto] = useState(false);
    const [ganhos, setGanhos] = useState(false);
    const [saldogastos, setsaldogasto] = useState(false);
    const [saldoganhos, setsaldoganhos] = useState(false);
    const [parcelado, setparcelado] = useState(false);
    const [categoriasFiltrada, setCategoriaFiltrada] = useState([]);
    const [saldo, setSaldo] = useState(0);
    const [data, setData] = useState('');

    const formatarvalor = (numero) => {

        if (!numero && numero !== 0) return '0,00';

        return Number(numero).toLocaleString('pt-BR', {

            minimumFractionDigits: 2,
            maximumFractionDigits: 2,

        });

    };

    const formatarnome = (nome) => {

        const resultado = nome.split(' ')

        if (resultado.length > 1) {

            return resultado[0]

        }

        return nome

    }

    const formatardata = (data) => {

        if (!data) return ('');

        if (data.includes('-')) {

            const partes = data.split('-')
            if (partes.length === 3) {

                return `${partes[2]}/${partes[1]}`

            }

        }

        if (data.includes('/')) {

            const partes = data.split('/')

            if (partes.length === 3) {

                return `${partes[2]}/${partes[1]}`

            }

        }

        const d = new Date(data);
        if (!isNaN(d)) {

            const dia = String(d.getDate()).padStart(2, '0');
            const mes = String(d.getMonth() + 1).padStart(2, '0');
            return `${dia}/${mes}`;

        }

    }

    const carregarSaldoLocal = async () => {

        try {

            const saldoSalvo = await AsyncStorage.getItem('@Woolong:saldo');
            const transacaosalvo = await AsyncStorage.getItem('@Woolong:transacao');
            const dicionario = transacaosalvo ? JSON.parse(transacaosalvo) : [];

            if (saldoSalvo) {

                setSaldo(saldoSalvo);

            }

            if (dicionario) {

                setTransacoes(dicionario);

            }

        } catch (error) {

            console.error('Erro ao carregar saldo local:', error);

        }

    };

    const carregarTransacoesIniciais = async () => {

        try {

            const resposta = await api.get('/transacoes?limit=50&offset=0');
            const novasPF = resposta.data.pf || [];
            const gasto = resposta.data.gasto
            const ganho = resposta.data.ganho
            const data = resposta.data.data
            let saldobruto = resposta.data.saldo
            const saldo = saldobruto
            await AsyncStorage.setItem('@Woolong:saldo', saldo)
            setSaldo(formatarvalor(saldo))
            setsaldoganhos(formatarvalor(ganho))
            setsaldogasto(formatarvalor(gasto))
            setData(data)

            if (novasPF.length > 0) {

                const ordenadas = novasPF.sort((a, b) => b.id - a.id);
                await AsyncStorage.setItem("@Woolong:transacao", JSON.stringify(ordenadas));
                setTransacoes(ordenadas);
                const maiorId = Math.max(...novasPF.map(t => t.id));

                if (String(maiorId) === String(ultimoId)) {

                    return

                }

                setUltimoId(maiorId);
                await AsyncStorage.setItem('@ultimoId', String(maiorId));
                const categoriaprov = [...new Set(novasPF.map(t => t.categoria))]
                setCategoria(categoriaprov)

            } else {
                
                
                setUltimoId(0);
                await AsyncStorage.setItem('@ultimoId', '0');
                await AsyncStorage.setItem('@Woolong:transacao', '[]')

            }

        } catch (error) {

            console.error('Erro ao carregar dados iniciais:', error);
            carregarSaldoLocal()

        }

    };

    const handleDelete = async (id) => {
        
        try {

                await api.delete(`/transacoes/${id}`);

                setTransacoes(prev => prev.filter(t => t.id !== id));

                const salvo = await AsyncStorage.getItem('@Woolong:transacao');

                if (salvo) {
                    
                    const lista = JSON.parse(salvo);
                    const novaLista = lista.filter(t => t.id !== id);
                    await AsyncStorage.setItem('@Woolong:transacao', JSON.stringify(novaLista));

                }

            } catch (error) {

                const msg = error.response?.data?.erro || 'Erro ao apagar';
                Alert.alert('❌ Erro', msg);

            }

        };

    useFocusEffect(

        useCallback(() => {
            
            carregarSaldoLocal();
            carregarTransacoesIniciais();

        }, [])

    );

    return (

        <View style={estilo.container}>

            <View style={estilo.tituloContainer}>

                <Text style={estilo.titulo}>Planilhas</Text>

                <View style={estilo.opcoes}>

                    <TouchableOpacity style={{borderColor: 'gold', borderBottomWidth: 2, width: 70, marginLeft: -10}}>

                        <Text style={[estilo.opcoestexto, {textAlign: 'center', color: 'gold'}]}>Início</Text>

                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => navigation.replace('Graficos')}>

                        <Text style={[estilo.opcoestexto, {paddingLeft: 70}]}>Gráficos</Text>

                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => navigation.replace('Meta')}>

                        <Text style={[estilo.opcoestexto, {paddingLeft: 70}]}>Metas</Text>

                    </TouchableOpacity>

                </View>

            </View>

            <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 120 }}>

                <View style={estilo.containersaldo}>

                    <Text style={estilo.containertexto}>Saldo Atual</Text>

                    <Text style={estilo.saldotexto}>R$ {saldo}</Text>

                    <View style={{flexDirection: "row"}}>

                        <View style={estilo.entrada}>

                            <Text style={estilo.descricao}>Ganhos</Text>

                            <Text style={[estilo.saldodescricao, {color: "green"}]}>R$ {saldoganhos}</Text>

                        </View>

                        <View style={estilo.saida}>

                            <Text style={estilo.descricao}>Gastos</Text>

                            <Text style={[estilo.saldodescricao, {color: "red"}]}>R$ {saldogastos}</Text>

                        </View>

                    </View>

                </View>

                <View style={estilo.containerplanilha}>

                    <View style={estilo.ctituloplanilha}>

                        <Text style={estilo.tituloplanilha}>Esse mês</Text>

                        <TouchableOpacity style={{marginLeft: "auto", marginRight: 15}}>

                            <Text style={{color: 'white', fontSize: 16}}>Ver todas</Text>

                        </TouchableOpacity>

                    </View>

                    {transacoes.map((item, index) => (

                        <Swipeable

                            key={item.id?.toString() || `item-${index}`}

                            renderRightActions={(progress, dragX) => (

                                <RectButton

                                    style={{

                                        backgroundColor: '#ff3b30',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        width: 80,
                                        height: 80,
                                        marginTop: 10,
                                        borderRadius: 10,

                                    }}

                                    onPress={() => handleDelete(item.id)}

                                >
                                    
                                    <Ionicons name="trash" size={24} color="white" />

                                </RectButton>
                            )}
                            rightThreshold={40}
                            overshootRight={false}
                            friction={2}
                        >
                            <View style={estilo.cplanilha}>

                                <View style={{flexDirection: 'row'}}>

                                    <Text style={estilo.texto1}>{formatarnome(item.nome)}</Text>

                                    <Text style={[estilo.texto2, item.tipo_valor === 'Gasto' ? {color: "red"} : {color: "green"} ]}>R$ {formatarvalor(item.valor)}</Text>

                                </View>

                                <View style={{flexDirection: 'row'}}>

                                    <Text style={estilo.texto3}>{item.tipo_valor} - {item.categoria}</Text>

                                    <Text style={estilo.texto2}>{formatardata(item.data)}</Text>
                                    
                                </View>
                            </View>
                        </Swipeable>
                    ))}

                </View>

            </ScrollView>

            <View style={estilo.rodape}>

                <TouchableOpacity style={estilo.botaos}>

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

            <TouchableOpacity style={estilo.botaoadd} onPress={() => 
            
                navigation.navigate('Addpf')
                
            }>
                <Ionicons name={"add"} style={[estilo.add, { color: 'black'}]} />

            </TouchableOpacity>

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

    containersaldo: {

        width: '90%',
        height: 150,
        borderWidth: 1,
        borderColor: "#263342",
        borderRadius: 20,
        marginLeft: 20,

    },

    containertexto: {

        color: "white",
        marginLeft: 20,
        marginTop: 10,
        fontSize: 16,

    },

    saldotexto: {

        color: "white",
        marginLeft: 20,
        marginTop: 3,
        fontSize: 25,
        marginBottom: 10,

    },

    saldo: {

        color: "white",

    },

    entrada: {

        paddingRight: 45,
        marginLeft: 20,
        borderRightWidth: 1,
        borderColor: "white"

    },

    saida: {

        marginLeft: 10

    },

    descricao: {

        color: '#b4b4b4',
        fontSize: 16

    },

    saldodescricao: {

        color: '#ebe8e8',
        fontSize: 16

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

        color: 'white',
        fontSize: 19,

    },

    texto2: {

        color: 'white',
        fontSize: 17,
        marginLeft: "auto"

    },

    texto3: {

        color: 'white',
        fontSize: 12,
        marginTop: 10,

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

    botaoadd: {

        width: 50,
        height: 50,
        backgroundColor: "#f7de04",
        alignItems: "center",
        justifyContent: "center",
        position: "absolute",
        bottom: 130,
        right: 20,
        borderRadius: 30,

    },

    add: { 
        
        fontSize: 30 
    
    },

});
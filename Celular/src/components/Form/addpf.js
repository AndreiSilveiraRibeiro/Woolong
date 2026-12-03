import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TextInput, Pressable, TouchableOpacity, ScrollView, Keyboard, Alert, KeyboardAvoidingView, Platform, Linking } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import api, { criarTransacaoPF } from "./api";
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Addpf() {

    const navigation = useNavigation();
    const route = useRoute();
    const [transacoes, setTransacoes] = useState([]);
    const [ultimoId, setUltimoId] = useState(0);
    const [nome, setNome] = useState('');
    const [valor, setValor] = useState(0);
    const [tipovalor, setTipovalor] = useState('Ganho');
    const [dataTexto, setDataTexto] = useState('');
    const [showPicker, setShowPicker] = useState(false);
    const [categoria, setCategoria] = useState('');
    const [categorias, setCategorias] = useState(['Outros', 'Mercado', 'Transporte', 'Lazer']);
    const [tipopagamento, setTipopagamento] = useState('À vista');
    const [parcela, setParcela] = useState(0);
    const [juros, setJuros] = useState(0);
    const [botaosalvar, setBotaosalvar] = useState('Salvar');
    const [categoriaOutros, setCategoriaOutros] = useState('');
    const [mostrarInputOutros, setMostrarInputOutros] = useState(false);
    const [data, setData] = useState(new Date());
    const [entrada, setentrada] = useState(0);
    const [quantidade, setquantidade] = useState(0)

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

    const onValueChange = (selectedDate) => {

        const currentDate = selectedDate instanceof Date ? selectedDate : data;
        setData(currentDate)
        const dia = currentDate.getDate().toString().padStart(2, '0');
        const mes = (currentDate.getMonth() + 1).toString().padStart(2, '0');
        const ano = currentDate.getFullYear();
        setDataTexto(`${dia}/${mes}/${ano}`);

        if (Platform.OS === "android") {

            setShowPicker(false);

        }

    }

    const onDismiss = () => {

        setShowPicker(false);

    }

    const handleCategoriaChange = (itemValue) => {

        setCategoria(itemValue);

        if (itemValue === 'Outros') {

            setMostrarInputOutros(true);

        } else {

            setMostrarInputOutros(false);

            setCategoriaOutros('');

        }

    };

    async function Verificar() {

        const [dia, mes, ano] = dataTexto.split('/');
        const dataFormatada = `${ano}-${mes}-${dia}`;
        const categoriaFinal = mostrarInputOutros ? categoriaOutros : categoria;

        if (!nome || !valor || !dataTexto || !categoria || !tipopagamento ) {

            Alert.alert("❌ Erro", "Preencha todos os campos obrigatórios");

            return;
        }

        if (mostrarInputOutros && categoriaOutros == '') {

            Alert.alert("❌ Erro", "Preencha todos os campos obrigatórios");

            return

        }

        if (tipopagamento === 'Parcelado' && !parcela) {

            Alert.alert("❌ Erro", "Informe o número de parcelas");

            return;

        }

        const dados = {

            nome: nome,
            valor: limparValor(valor),
            quantidade: quantidade,
            data: dataFormatada,
            tipo_valor: tipovalor,
            categoria: categoriaFinal,
            tipo_pagamento: tipopagamento,
            parcelas: tipopagamento === 'Parcelado' ? parseInt(parcela) : 1,
            juros: juros ? parseFloat(juros.replace(',', '.')) : null,
            entrada: entrada,


        };

        setBotaosalvar("Salvando...");

        try {

            const resposta = await criarTransacaoPF(dados);

            if (resposta.id && setTransacoes && setUltimoId && ultimoId !== undefined) {

                const novaTransacao = { ...dados, id: resposta.id };
                setTransacoes(prev => [novaTransacao, ...prev]);
                const novoUltimoId = Math.max(ultimoId, novaTransacao.id);
                setUltimoId(novoUltimoId);
                await AsyncStorage.setItem('@ultimoId', String(novoUltimoId));

            }

            Alert.alert("✅ Sucesso", resposta.msg || "Transação criada com sucesso!");

            if(!categoriaOutros.includes(categorias)) {
                
                categorias.push(categoriaOutros)
                await AsyncStorage.setItem("@Woolong:categoria", categoriaOutros)

            }

            setNome('');
            setValor('');
            setTipovalor('Ganho');
            setquantidade('');
            setData(new Date());
            setDataTexto('');
            setCategoria('');
            setTipopagamento('À vista');
            setParcela('');
            setJuros('');
            setentrada('');
            setCategoriaOutros('');
            setMostrarInputOutros(false);
            setBotaosalvar("Salvar");

        } catch (error) {

            const msg = error.response?.data?.erro || 'Erro ao salvar transação';

            Alert.alert("❌ Erro", msg);

            setBotaosalvar("Salvar");
        }
    }

    async function analisar() {

        if (!nome || !valor || !dataTexto || !categoria || !tipopagamento ) {

            Alert.alert("❌ Erro", "Preencha todos os campos obrigatórios");

            return;
        }

        if (mostrarInputOutros && categoriaOutros == '') {

            Alert.alert("❌ Erro", "Preencha todos os campos obrigatórios");

            return

        }

        if (tipopagamento === 'Parcelado' && !parcela) {

            Alert.alert("❌ Erro", "Informe o número de parcelas");

            return;

        }

        try {

            const resposta = await api.put("/transacoes/analisar", {parcela: limparValor(parcela), valor: limparValor(valor), juros: limparValor(juros), entrada: limparValor(entrada)})

            Alert.alert("Analisado", String(resposta.data.certo))


        } catch (error) {

            const msg = error.response?.data?.erro || 'Erro ao salvar transação';

            Alert.alert("❌ Erro", msg);
        }
    }

    useEffect(() => {

        const carregar = async () => {

            const salvot = await AsyncStorage.getItem('@Woolong:transacao');
            const salvou = await AsyncStorage.getItem('@ultimoId');
            const sla = await AsyncStorage.getItem('@Woolong:categoria')
            const cat = sla ? JSON.parse(sla) : [];

            if (salvot) {

                setTransacoes(JSON.parse(salvot));

            }

            if (salvou) {

                setUltimoId(Number(salvou));

            }

            if (cat.length > 0) {

                cat.forEach(item => {

                    if (!categorias.includes(item)) {

                        categorias.push(item);

                    }
                    
                });

            }

        };

        carregar();

    }, []);

    return (

        <View style={estilo.container}>

            <TouchableOpacity style={estilo.containervoltar} onPress={() => navigation.replace('Inicial')}>

                <Ionicons name="arrow-back" style={estilo.setavoltar} />

            </TouchableOpacity>

            <TouchableOpacity style={estilo.containeranalise} onPress={() => analisar()}>

                <Text style={estilo.textoanalise}>Análise</Text>

            </TouchableOpacity>


            <ScrollView style={estilo.formulario} keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}>

                <Text style={estilo.texto}>Nome do Produto</Text>

                <TextInput value={nome} onChangeText={setNome} style={estilo.input} placeholder="Nome do produto" placeholderTextColor={'white'}/>


                <Text style={estilo.texto}>Valor (R$)</Text>

                <TextInput value={valor} onChangeText={(texto) => setValor(formatarvalor(texto))} style={estilo.input} placeholder="Ex: 150.50" keyboardType="decimal-pad" placeholderTextColor={'white'}/>

                <Text style={estilo.texto}>Quantidade</Text>

                <TextInput value={quantidade} onChangeText={setquantidade} style={estilo.input} placeholder="Ex: 100.00" keyboardType="decimal-pad" placeholderTextColor={'white'}/>

                <Text style={estilo.texto}>Tipo de Valor</Text>

                <Picker selectedValue={tipovalor} onValueChange={(item) => setTipovalor(item)} style={estilo.picker}>

                    <Picker.Item label="Ganho" value="Ganho"/>

                    <Picker.Item label="Gasto" value="Gasto"/>

                </Picker>

                <Text style={[estilo.texto, {fontSize: 18}]}>Data</Text>

                <TouchableOpacity onPress={() => setShowPicker(true)} style={estilo.input}>

                    <Text style={[estilo.texto, {marginLeft: "auto", marginRight: 'auto', fontSize: 18}]}>{dataTexto || 'Selecionar Data'}</Text>

                </TouchableOpacity>
                
                {showPicker && (

                    <DateTimePicker value={data} mode="date" display="default" onValueChange={onValueChange} onDismiss={onDismiss}/>

                )}

                <Text style={estilo.texto}>Categoria</Text>

                {!mostrarInputOutros ? (

                    <Picker

                        selectedValue={categoria}

                        onValueChange={handleCategoriaChange}

                        style={estilo.picker}

                    >
                        <Picker.Item label="Selecione uma categoria" value="" />
                        {categorias.map((cat) => (

                            <Picker.Item
                            
                            key={cat}
                            label={cat}
                            value={cat}

                            />

                        ))}
                        
                    </Picker>

                    ) : (

                    <TextInput

                        style={estilo.input}
                        placeholder="Digite a categoria"
                        value={categoriaOutros}
                        onChangeText={setCategoriaOutros}
                        
                    />

                    )}

                <Text style={estilo.texto}>Tipo de Pagamento</Text>

                <Picker selectedValue={tipopagamento} onValueChange={(item) => setTipopagamento(item)} style={estilo.picker}>

                    <Picker.Item label="À vista" value="À vista" />

                    <Picker.Item label="Parcelado" value="Parcelado" />

                </Picker>

                {tipopagamento === 'Parcelado' && (

                    <>

                        <Text style={estilo.texto}>Nº de Parcelas</Text>
                        <TextInput value={parcela} onChangeText={setParcela} style={estilo.input} placeholder="Ex: 3" keyboardType="numeric" placeholderTextColor={'white'} />
                        <Text style={estilo.texto}>Juros (%)</Text>
                        <TextInput value={juros} onChangeText={setJuros} style={estilo.input} placeholder="Ex: 2.5" keyboardType="numeric" placeholderTextColor={'white'} />
                        <Text style={estilo.texto}>Entrada</Text>
                        <TextInput value={entrada} onChangeText={(texto) => setentrada(formatarvalor(texto))} style={estilo.input} placeholder="Se precisar de entrada coloque" keyboardType="numeric" placeholderTextColor={'white'}/>

                    </>
                )}

                <Text style={estilo.texto}>Resumo da compra</Text>

                <View style={estilo.containerresumo}>

                    <View style={{flexDirection: "row"}}>

                        <Text style={estilo.textoresumos}>Valor Total</Text>

                        <Text style={estilo.textoresumo}>R$ {valor ? `${valor}` : '0,00'}</Text>

                    </View>

                    <View style={{flexDirection: "row"}}>

                        <Text style={estilo.textoresumos}>Parcelas</Text>

                        <Text style={estilo.textoresumo}>{parcela ? `${parcela}` : '0'}x de R$ {(parcela && valor) ? formatarMoeda(limparValor(valor) / parseInt(parcela)) : '0,00'}</Text>

                    </View>

                    <View style={{flexDirection: "row"}}>

                        <Text style={estilo.textoresumos}>Juros</Text>

                        <Text style={estilo.textoresumo}>R$ {juros ? `${limparValor(valor) * (juros / 100)}` : '0,00'}</Text>

                    </View>

                </View>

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
        top: 60, marginLeft: 8, 
        flexDirection: "row" 
    
    },

    setavoltar: { 
        
        fontSize: 25, 
        marginTop: 2, 
        color: "white" 
    
    },

    containeranalise: { 
        
        position: "absolute", 
        top: 50,
        right: 20,
        marginLeft: 8, 
        flexDirection: "row", 
        backgroundColor: "#1f3042",
        width: 100,
        height: 40,
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 10,
        borderColor: "#314153",
        borderWidth: 1
    
    },

    textoanalise: { 
        
        fontSize: 18, 
        marginLeft: 3, 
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

    picker: { 
        
        backgroundColor: '#273341', 
        width: "90%", 
        marginLeft: 20, 
        borderRadius: 20, 
        marginBottom: 10,
        color: "white"
    
    },

    botaoData: { 
        
        backgroundColor: '#273341', 
        width: "90%", 
        marginLeft: 20, 
        padding: 10, 
        borderRadius: 20, 
        alignItems: 'center', 
        marginBottom: 10 
    
    },

    containerresumo: { 
        
        width: "90%",
        height: 150,
        borderWidth: 1,
        borderColor: '#304864',
        borderRadius: 20,
        marginLeft: "auto",
        marginRight: 'auto',
        marginTop: 20,
        backgroundColor: "#1a2838",
        justifyContent: "center"
    
    },

    textoresumo: { 
        
        marginLeft: "auto",
        marginRight: 20,
        marginTop: 10,
        color: 'white'
    
    },

    textoresumos: { 
        
        marginLeft: 20,
        marginTop: 10,
        color: 'gold'
    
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
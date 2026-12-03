import React, { useCallback, useState } from "react";
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, Button } from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import api from "./api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { ScrollView } from "react-native-gesture-handler";

export default function Assinatura() {

    const navigation = useNavigation();
    const [pf, setPf] = useState('')
    const [pj, setPj] = useState('')

    const dados = async () => {

        const pf = await AsyncStorage.getItem("@Woolong:pf")
        const pj = await AsyncStorage.getItem("@Woolong:pj")

        setPf(pf)
        setPj(pj)

    }

    useFocusEffect(

        useCallback(() => {

            dados()

        })

    )

    return (

        <View style={estilo.tela}>

            <TouchableOpacity style={estilo.containervoltar} onPress={() => navigation.replace('Configuracao')}>

                <Ionicons name="arrow-back" style={estilo.setavoltar}/>

            </TouchableOpacity>

            <Text style={estilo.titulo}>Assinatura</Text>

            <Text style={[estilo.assinatura, {fontSize: 17, marginTop: 20}]}>Sua assinatura é</Text>

            <Text style={[estilo.assinatura, {fontSize: 20, marginBottom: 10}]}>{pf && pj ? "PF e PJ" : pf ? "PF" : pj ? "PJ" : "Você não tem assinatura!"}</Text>

            <ScrollView horizontal style={estilo.formulario}>

                <View>

                    <View style={estilo.info}>

                        <Text style={{textAlign: "center", fontSize: 30, color: "white", paddingTop: 10}}>PF</Text>

                        <Text style={[estilo.texto, {fontSize: 18}]}>Beneficios:</Text>

                        <Text style={estilo.texto}>💰 Valor: R$ 24.90</Text>
                        
                        <Text style={estilo.texto}>📊 Controle sem Excel: Esqueça as planilhas. O app organiza tudo pra você.</Text>
                        
                        <Text style={estilo.texto}>🚦 Semáforo de Compras: Descubra na hora se a parcela cabe no seu bolso.</Text>

                        <Text style={estilo.texto}>🛡️ Prevenção de Dívidas: A gente te avisa antes de você comprometer sua segurança.</Text>

                        <Text style={estilo.texto}>🏆 Metas e Sonhos: Crie objetivos e acompanhe o quanto falta para realizar cada um.</Text>

                        <Text style={estilo.texto}>🎯 Análise de Decisão: Joga o valor, a entrada e as parcelas. O app diz se é melhor à vista ou parcelado.</Text>

                        <Text style={estilo.texto}> E muito mais!!!</Text>

                    </View>

                    <TouchableOpacity style={[estilo.botao, (pf && !pj) ? {display: 'none' } : {}]}>
                    
                        <Text style={estilo.textobotao}>Assinar</Text>

                    </TouchableOpacity>

                    {pf && !pj && <Text style={estilo.textoassi}>Já possui essa assinatura</Text>}

                </View>

                <View>

                    <View style={estilo.info}>

                        <Text style={{textAlign: "center", fontSize: 30, color: "white", paddingTop: 10}}>PJ</Text>

                        <Text style={[estilo.texto, {fontSize: 18}]}>Beneficios:</Text>

                        <Text style={estilo.texto}>💰 Valor: R$ 49.90</Text>
                        
                        <Text style={estilo.texto}>💼 Separação PF e PJ: Nunca mais misture o dinheiro da empresa com o seu. Cada um no seu lugar.</Text>
                        
                        <Text style={estilo.texto}>📊 Fluxo de Caixa: Tempo Real Veja quanto entrou, quanto saiu e quanto sobrou. Sem surpresa no fim do mês.</Text>

                        <Text style={estilo.texto}>📅 Contas a Pagar e a Receber: Saiba o que vence essa semana e o que ainda vai cair na conta. Sem esquecer boleto.</Text>

                        <Text style={estilo.texto}>💰 Projeção de Caixa: O app prevê quanto você vai ter no fim do mês. Dá pra planejar compra e investimento.</Text>

                        <Text style={estilo.texto}> E muito mais!!!</Text>

                    </View>

                    <Text style={estilo.textoassi}>Em breve</Text>

                </View>

                <View>

                    <View style={estilo.info}>

                        <Text style={{textAlign: "center", fontSize: 30, color: "white", paddingTop: 10}}>PF e PJ</Text>

                        <Text style={[estilo.texto, {fontSize: 18}]}>Beneficios:</Text>

                        <Text style={estilo.texto}>💰 Valor: R$ 69,90</Text>
                        
                        <Text style={estilo.texto}>🔗 Tudo do PF e do PJ em Um Só Lugar: Sua vida pessoal e sua empresa no mesmo app. Sem trocar de conta.</Text>
                        
                        <Text style={estilo.texto}>💼 Separação Inteligente PF e PJ: Um botão alterna entre "meu bolso" e "meu negócio". Os dados nunca se misturam.</Text>

                        <Text style={estilo.texto}>📊 Visão Unificada do Patrimônio: Veja quanto você tem no pessoal + quanto a empresa vale. Tudo somado.</Text>

                        <Text style={estilo.texto}>🏦 Reserva para Impostos e Reserva Pessoal: O app separa o dinheiro do DAS e o seu dinheiro de emergência. Sem confusão.</Text>

                        <Text style={estilo.texto}> E muito mais!!!</Text>

                    </View>

                    <Text style={estilo.textoassi}>Em breve</Text>

                </View>

            </ScrollView>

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

    assinatura: {

        fontSize: 10,
        color: "white",
        textAlign: "center",

    },

    titulo: {

        fontSize: 25,
        color: "white",
        marginLeft: 20,
        marginTop: 90,

    },

    contato: {

        fontSize: 16,
        color: "white",
        paddingTop: 10,

    },

    formulario: {

        width: "100%",

    },

    info: {

        borderColor: '#2a3644',
        borderRadius: 10,
        borderWidth: 2,
        width: 300,
        height: 420,
        marginRight: 20,
        marginTop: 10,
        marginLeft: 30

    },

    texto: {

        color: "white",
        fontSize: 13,
        paddingLeft: 10,
        paddingTop: 10,

    },

    botao: {

        backgroundColor: "gold",
        marginTop: 10,
        width: 220,
        height: 60,
        marginLeft: "auto",
        marginRight: "auto",
        textAlign: "center",
        borderRadius: 20

    },

    textobotao: {

        margin: "auto",
        color: "black",
        fontSize: 18

    },

    textoassi: {

        marginLeft: "auto",
        marginRight: "auto",
        marginTop: 10,
        color: "white",
        fontSize: 18

    },

});
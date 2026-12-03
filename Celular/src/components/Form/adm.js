import React, { useState, useCallback, useMemo, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { VictoryChart, VictoryArea, VictoryAxis } from 'victory-native';
import { Defs, LinearGradient, Stop } from 'react-native-svg';
import api from "./api";

export default function Adm() {

    const navegacao = useNavigation()
    const [quantidadeuser, setQuantidade] = useState('')
    const [usuarios, setUsuarios] = useState([])
    const [adm, setAdm] = useState()

    const formatarnome = (nome) => {

        const resultado = nome.split(' ')

        if (resultado.length > 1) {

            const texto = `${resultado[0]} ${resultado[1].slice(0, 1).toUpperCase()}`

            return texto

        }

        return resultado[0]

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

    const formatar = (item) => {

        if (item == 1) {

            return 'Sim'

        }else {

            return 'Não'

        }

    }

    const dados = async () => {

        try {

            const resposta = await api.get("/adm/usuarios")

            const temp = resposta.data.admin
            setAdm(temp.administrador)

            if (adm === 0) {

                Alert.alert("Erro", 'Você não tem permissão para está aqui!')
                navegacao.replace("Configuracao")

            }

            setUsuarios(resposta.data.lista)

            setQuantidade(resposta.data.quantidade)

        } catch (error) {

            console.error('Erro ao carregar saldo local:', error);

        }

    }

    useFocusEffect(

        useCallback(() => {

            dados()

        })

    )

    return(

        <View style={estilo.container}>

            <TouchableOpacity style={estilo.containervoltar} onPress={() => navegacao.replace('Configuracao')}>
            
                <Ionicons name="arrow-back" style={estilo.setavoltar}/>

            </TouchableOpacity>

            <View style={estilo.opcoes}>

                <View style={{flexDirection: 'row', marginLeft: 'auto', marginRight: 'auto'}}>

                    <TouchableOpacity style={[estilo.quadrado, {borderBottomWidth: 1.5, borderBottomColor: 'gold'}]}> 

                        <Text style={[estilo.texto, {color: 'gold'}]}>Usuarios</Text>

                    </TouchableOpacity>

                    <TouchableOpacity style={estilo.quadrado} onPress={() => navegacao.replace('Receita')}> 

                        <Text style={estilo.texto}>Receita</Text>

                    </TouchableOpacity>

                    <TouchableOpacity style={estilo.quadrado}> 

                        <Text style={estilo.texto}>Marketing</Text>

                    </TouchableOpacity>

                    <TouchableOpacity style={estilo.quadrado}> 

                        <Text style={estilo.texto}>Segurança</Text>

                    </TouchableOpacity>
                
                </View>

            </View>

            <View>

                <Text style={[estilo.info, {fontSize: 35, marginTop: 10}]}>{quantidadeuser}</Text>

                <Text style={[estilo.info, {fontSize: 16}]}>Usuarios</Text>

            </View>

            <View style={estilo.grafico}>



            </View>

            <View style={estilo.lista}>

                <View style={estilo.header}>

                    <Text style={[estilo.headertexto, {marginLeft: 20, paddingRight: 30}]}>Nome</Text>

                    <Text style={[estilo.headertexto, {marginLeft: 20, paddingRight: 20}]}>PF</Text>

                    <Text style={[estilo.headertexto, {marginLeft: 20, paddingRight: 20}]}>PJ</Text>

                    <Text style={[estilo.headertexto, {marginLeft: 10, paddingRight: 9}]}>Criação</Text>

                    <Text style={[estilo.headertexto, {marginLeft: 10, paddingRight: 20}]}>Ultimo login</Text>

                </View>

                <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 350 }}>

                    {usuarios.map( (item, index) => (

                        <TouchableOpacity key={item.id?.toString() || `item-${index}`} style={estilo.containerlista} onPress={() => navegacao.replace('Usuarios', {nome: item.nome, telefone: item.telefone , pf: item.pf, pj: item.pj, email: item.email, criacao: item.data_criacao, ultimo: item.ultimo_login, adm: item.administrador, verificacao: item.verificacao_email, ativa: item.ativo})}>

                            <Text style={[estilo.listatexto, {textAlign: 'center'}]}>{formatarnome(item.nome)}</Text>

                            <Text style={[estilo.listatexto, {textAlign: 'center', width: 60}]}>{formatar(item.pf)}</Text>

                            <Text style={[estilo.listatexto, {textAlign: 'center', width: 60}]}>{formatar(item.pj)}</Text>

                            <Text style={[estilo.listatexto, {textAlign: 'center', width: 70}]}>{formatardata(item.data_criacao)}</Text>

                            <Text style={[estilo.listatexto, {textAlign: 'center', width: 90}]}>{formatardata(item.ultimo_login)}</Text>

                        </TouchableOpacity>

                    ))}

                </ScrollView>

            </View>

        </View>

    );

}

const estilo = StyleSheet.create({

    container: {

        backgroundColor: '#171E26',
        flex: 1,

    },

    containervoltar: {

        marginTop: 30,
        marginLeft: 10,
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
        marginLeft: 'auto',
        marginRight: 'auto',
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

    info: {

        color: 'white',
        marginLeft: 'auto',
        marginRight: 'auto'

    },

    grafico: {



    },

    lista: {

        

    },

    header: {

        backgroundColor: '#354658',
        width: '100%',
        height: 30,
        marginTop: 10,
        marginBottom: 10,
        flexDirection: 'row',
        borderRadius: 10

    },

    headertexto: {

        paddingTop: 5,
        borderRightWidth: 1,
        height: 30,
        color: 'white',
        fontSize: 14,
        textAlign: 'center'

    },

    containerlista: {

        flexDirection: 'row',
        borderBottomWidth: 1,
        marginTop: 10,
        height: 40,

    },

    listatexto: {

        color: 'white',
        fontSize: 15,
        width: 80,
        height: 30,

    },

})
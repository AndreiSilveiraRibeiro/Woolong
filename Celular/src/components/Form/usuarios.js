import React, { useState, useCallback, useMemo, useEffect } from "react";
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, Pressable, Keyboard } from "react-native";
import api from "./api";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";

export default function Usuarios() {

    const navigation = useNavigation()
    const route = useRoute();
    const {nome} = route.params;
    const {telefone} = route.params;
    const {pf} = route.params;
    const {pj} = route.params;
    const {email} = route.params;
    const {criacao} = route.params;
    const {ultimo} = route.params;
    const {adm} = route.params;
    const {verificacao} = route.params;
    const {ativa} = route.params;

    const formatar = (item) => {

        if (item == 1) {

            return 'Ativo'

        }else {

            return 'Não Ativo'

        }

    }

    const formatarv = (item) => {

        if (item == 1) {

            return 'Sim'

        }else {

            return 'Não'

        }

    }

    const formatare = (item) => {

        if (item == 1) {

            return 'Email Verificado'

        }else {

            return 'Não Verificado'

        }

    }

    const formatardata = (data) => {

        if (!data) return ('');

        if (data.includes('-')) {
            const partes = data.split('-')
            if (partes.length === 3) {

                return `${partes[2]}/${partes[1]}/${partes[3]}`

            }

        }

        if (data.includes('/')) {

            const partes = data.split('/')

            if (partes.length === 3) {

                return `${partes[2]}/${partes[1]}/${partes[3]}`

            }

        }

        const d = new Date(data);
        
        if (!isNaN(d)) {

            const dia = String(d.getDate()).padStart(2, '0');
            const mes = String(d.getMonth() + 1).padStart(2, '0');
            const ano = String(d.getFullYear()).padStart(2, '0');
            return `${dia}/${mes}/${ano}`;

        }

    }

    return (

        <View style={estilo.container}>

            <TouchableOpacity style={estilo.containervoltar} onPress={() => navigation.replace('Adm')}>
            
                <Ionicons name="arrow-back" style={estilo.setavoltar} />

            </TouchableOpacity>

            <Ionicons name="person" style={estilo.pessoa}></Ionicons>

            <View style={estilo.info}>

                <Text style={estilo.nome}>{nome}</Text>

                <View style={{flexDirection: 'row'}}>

                    <View style={estilo.telefone}>

                        <Text style={{color: 'white'}}>Telefone</Text>

                        <Text style={{color: 'white', marginTop: 5}}>{telefone}</Text>

                    </View>

                    <View style={estilo.planos}>

                        <Text style={{color: 'white', marginTop: 10, fontSize: 16}}>PF</Text>

                        <Text style={{color: 'white', marginTop: 3}}>{formatar(pf)}</Text>

                    </View>

                    <View style={estilo.planos}>

                        <Text style={{color: 'white', marginTop: 10, fontSize: 16}}>PJ</Text>

                        <Text style={{color: 'white', marginTop: 3}}>{formatar(pj)}</Text>

                    </View>

                </View>

                <View style={estilo.email}>

                    <Text style={{color: 'white'}}>Email</Text>

                    <Text style={{color: 'white'}}>{email}</Text>

                </View>

                <View style={{flexDirection: 'row', marginLeft: 'auto', marginRight: 'auto', marginTop: 10}}>

                    <View style={estilo.datas}>

                        <Text style={{color: 'white'}}>Data Criação</Text>

                        <Text style={{color: 'white'}}>{formatardata(criacao)}</Text>

                    </View>

                    <View style={estilo.datas}>

                        <Text style={{color: 'white'}}>Ultimo login</Text>

                        <Text style={{color: 'white'}}>{formatardata(ultimo)}</Text>

                    </View>

                </View>

                <View style={{flexDirection: 'row', marginTop: 10, marginLeft: 'auto', marginRight: 'auto'}}>

                    <View style={estilo.adm}>

                        <Text style={{color: 'white'}}>Administrador</Text>

                        <Text style={{color: 'white'}}>{formatar(adm)}</Text>

                    </View>

                    <View style={estilo.verificacao}>

                        <Text style={{color: 'white'}}>Verificacao do email</Text>

                        <Text style={{color: 'white'}}>{formatare(verificacao)}</Text>

                    </View>

                    <View style={estilo.ativo}>

                        <Text style={{color: 'white'}}>Ativo</Text>

                        <Text style={{color: 'white'}}>{formatarv(ativa)}</Text>

                    </View>

                </View>

            </View>

        </View>

    )

}

const estilo = StyleSheet.create({

    container: {

        flex: 1,
        backgroundColor: "#171E26",

    },

    containervoltar: { 

        position: "absolute", 
        top: 60, 
        marginLeft: 8, 
        flexDirection: "row" ,
    
    },

    setavoltar: { 
        
        fontSize: 25, 
        marginTop: 2, 
        color: "white"
    
    },

    pessoa: {

        color: 'white',
        fontSize: 60,
        marginLeft: 'auto',
        marginRight: 'auto',
        marginTop: 130,


    },

    nome: {

        color: 'white',
        fontSize: 25,
        marginLeft: 'auto',
        marginRight: 'auto',
        marginBottom: 10,

    },

    telefone: {

        backgroundColor: '#222c38',
        width: 130,
        height: 80,
        marginLeft: 10,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 10,
        borderColor: '#232a49',
        borderWidth: 1

    },

    planos: {

        backgroundColor: '#222c38',
        width: 100,
        height: 80,
        marginLeft: 5,
        alignItems: 'center',
        borderRadius: 10,
        borderColor: '#232a49',
        borderWidth: 1  

    },

    email: {

        backgroundColor: '#222c38',
        width: '95%',
        height: 50,
        marginTop: 10,
        marginLeft: 'auto',
        marginRight: 'auto',
        alignItems: 'center',
        borderRadius: 10,
        borderColor: '#232a49',
        borderWidth: 1

    },

    datas: {

        backgroundColor: '#222c38',
        width: 150,
        height: 60,
        marginLeft: 5,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 10,
        borderColor: '#232a49',
        borderWidth: 1  

    },

    adm: {

        backgroundColor: '#222c38',
        width: 110,
        height: 80,
        marginLeft: 5,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 10,
        borderColor: '#232a49',
        borderWidth: 1  

    },

    verificacao: {

        backgroundColor: '#222c38',
        width: 145,
        height: 80,
        marginLeft: 5,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 10,
        borderColor: '#232a49',
        borderWidth: 1  

    },

    ativo: {

        backgroundColor: '#222c38',
        width: 80,
        height: 80,
        marginLeft: 5,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 10,
        borderColor: '#232a49',
        borderWidth: 1  

    },

    ultimo: {

        backgroundColor: '#222c38',
        width: 150,
        height: 80,
        marginLeft: 5,
        alignItems: 'center',
        borderRadius: 10,
        borderColor: '#232a49',
        borderWidth: 1  

    }

})
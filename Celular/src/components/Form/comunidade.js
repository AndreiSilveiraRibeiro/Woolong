import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from "@react-navigation/native";

export default function Comunidade() {

    const navegacao = useNavigation()

    return(

        <View style={estilo.container}>

            <View>
            
                <Text style={estilo.anuncio}>Em breve</Text>

            </View>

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

        backgroundColor: "#171E26",
        flex: 1,

    },

    anuncio: {

        color: 'white',
        fontSize: 30,
        textAlign: 'center',
        paddingTop: 100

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
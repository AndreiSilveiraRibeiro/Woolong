import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import Login from './src/components/Form/login';
import Cadastrar from './src/components/Form/cadastro';
import Inicial from './src/components/Form/planilhas';
import Addpf from './src/components/Form/addpf';
import Comunidade from './src/components/Form/comunidade';
import Configuracao from './src/components/Form/configuracao';
import Graficos from './src/components/Form/graficos';
import Mudaremail from './src/components/Form/mudaremail';
import Mudarsenha from './src/components/Form/mudarsenha';
import Mudartelefone from './src/components/Form/mudartelefone';
import Investimento from './src/components/Form/investimento';
import Recuperarsenha from './src/components/Form/recuperarsenha';
import Meta from './src/components/Form/metas';
import Metaconcluida from './src/components/Form/metaconcluida';
import Assinatura from './src/components/Form/assinatura';
import Contato from './src/components/Form/contato';
import Addmeta from './src/components/Form/addmeta';
import Graficov from './src/components/Form/graficov';
import Adm from './src/components/Form/adm';
import Usuarios from './src/components/Form/usuarios';
import Receita from './src/components/Form/receita';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

const Stack = createStackNavigator()

export default function App() {
  return (

    <GestureHandlerRootView style={{ flex: 1 }}>

      <NavigationContainer>

        <Stack.Navigator initialRouteName='Login' screenOptions={{headerShown: false}}>

          <Stack.Screen name='Login' component={Login} />

          <Stack.Screen name='Cadastrar' component={Cadastrar}/>

          <Stack.Screen name='Addpf' component={Addpf}/>

          <Stack.Screen name='Inicial' component={Inicial}/>

          <Stack.Screen name='Comunidade' component={Comunidade}/>

          <Stack.Screen name='Configuracao' component={Configuracao}/>

          <Stack.Screen name='Graficos' component={Graficos}/>

          <Stack.Screen name='Mudaremail' component={Mudaremail}/>
          
          <Stack.Screen name='Mudartelefone' component={Mudartelefone}/>

          <Stack.Screen name='Mudarsenha' component={Mudarsenha}/>

          <Stack.Screen name='Investimento' component={Investimento}/>

          <Stack.Screen name='Recuperarsenha' component={Recuperarsenha} />

          <Stack.Screen name='Meta' component={Meta} />

          <Stack.Screen name='Metaconcluida' component={Metaconcluida} />

          <Stack.Screen name='Assinatura' component={Assinatura} />

          <Stack.Screen name='Contato' component={Contato} />

          <Stack.Screen name='Addmeta' component={Addmeta} />

          <Stack.Screen name='Graficov' component={Graficov} />

          <Stack.Screen name='Adm' component={Adm} />

          <Stack.Screen name='Usuarios' component={Usuarios} />

          <Stack.Screen name='Receita' component={Receita} />

        </Stack.Navigator>

      </NavigationContainer>

    </GestureHandlerRootView>

  );
}
import { StyleSheet, TextInput } from "react-native";

export default function CustomInput(props){

return(
<TextInput
{...props}
style={styles.input}
/>
)

}


const styles=StyleSheet.create({

input:{
height:55,
borderWidth:1,
borderColor:"#ddd",
borderRadius:12,
paddingHorizontal:15,
marginBottom:15,
fontSize:16
}

});

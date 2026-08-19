import { StyleSheet, Text, TouchableOpacity } from "react-native";


export default function CustomButton({title,onPress}){

return(

<TouchableOpacity
style={styles.button}
onPress={onPress}
>

<Text style={styles.text}>
{title}
</Text>

</TouchableOpacity>

)

}



const styles=StyleSheet.create({

button:{
height:55,
backgroundColor:"#2563EB",
borderRadius:12,
justifyContent:"center",
alignItems:"center"
},

text:{
color:"#fff",
fontSize:18,
fontWeight:"bold"
}

});
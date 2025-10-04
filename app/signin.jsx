
import { Link, useRouter } from "expo-router";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useState } from "react";
import { Image, KeyboardAvoidingView, Platform, SafeAreaView, StyleSheet, Text, TextInput, View } from "react-native";
import { ActivityIndicator, Button } from "react-native-paper";
import Toast from "react-native-toast-message";
import { auth } from "../FirebaseConfig";

export default function SignInScreen() {

    const [email, setEmail] = useState('');
    const [emailError, setEmailError] = useState('');
    const [password, setPassword] = useState('');
    const [passwordError, setErrorPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const validate = () => {

        console.log(email, password);
        

        let isValid = true;

        if(!email) {
            setEmailError('Email is required');
            isValid = false;
        } else {
            setEmailError('');
        }

        if(!password) {
            setErrorPassword('Password is required');
            isValid = false;
        } else {
            setErrorPassword('');
        }

        return isValid;

    }

    const getMessage = (message) => {
        return message.split('/')[1];
    }

    const signin = async () => {

        setLoading(true);

        if(!validate()) {
            Toast.show({
                type: 'error',
                text1: "Can't signin",
                text2: 'Please check your informations!.',
                position: 'top',
                visibilityTime: 3000,
            });
            setLoading(false);
            return;
        }

        const router = useRouter();

        try {
            console.log(email, password);
            
            const user = await signInWithEmailAndPassword(auth, email, password);
            console.log(user);
            Toast.show({
                type: 'success',
                text1: "Signin successfully",
                text2: 'Welcome back!',
                position: 'top',
                visibilityTime: 3000,
            });
            router.replace("/");
        } catch (err) {
            setEmailError('');
            console.log("Firebase signup error:", err);
            Toast.show({
                type: 'error',
                text1: "Can't signin",
                text2: getMessage(err.code),
                position: 'top',
                visibilityTime: 3000,
            });
            setLoading(false);
        }
    }

    return (
        <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>

            <SafeAreaView style={{ marginTop: -36, flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>

                <View style={styles.content}>

                    <Image source={require("../assets/images/noti_signin.png")} style={{ width: 240, height: 240, display: "flex", alignSelf: "center", resizeMode: "contain", marginBottom: 16 }} />
                    
                    <Text style={{ textAlign: "center", fontSize: 27, fontWeight: "bold", marginBottom: 7 }}>Login to your account</Text>
                    <Text style={{ fontWeight: "normal", textAlign: "center", marginBottom: 36,fontSize: 12 }}>Sign in using your email and password</Text>
                    
                    <Text style={{ fontWeight: "bold", marginBottom: 5 }}>Email</Text>
                    <TextInput onChangeText={setEmail} style={[styles.textInput, emailError ? { borderWidth: 1, borderColor: "red" } : null]} keyboardType="email-address" autoCapitalize="none" placeholderTextColor="#7f8c8d" placeholder="Enter your email" mode="outlined"></TextInput>
                    {emailError && <Text style={{ color: "red", marginTop: -7, marginBottom: 10 }}>{emailError}</Text>}

                    <Text style={{ fontWeight: "bold", marginBottom: 5 }}>Password</Text>
                    <TextInput secureTextEntry={true} onChangeText={setPassword} style={[styles.textInput, emailError ? { borderWidth: 1, borderColor: "red" } : null]} label="@password" placeholderTextColor="#7f8c8d" placeholder="Enter your password" autoCapitalize="none"></TextInput>
                    {passwordError && <Text style={{ color: "red", marginTop: -7, marginBottom: 10 }}>{passwordError}</Text>}
                    
                    {/* <Text style={{ fontSize: 12,color: "#2E8EE7",fontWeight: "bold", marginBottom: 5, textDecorationLine: "underline",textAlign: "right" }}>Forgot password?</Text> */}
                    
                    <Button style={styles.button} disabled={loading} mode="contained" onPress={signin}>{loading ? <ActivityIndicator size={20} color="white" /> : "Sign In"}</Button>
                    
                    <View style={{ display: "flex", flexDirection: "row", justifyContent: "center", marginTop: 15 }}>
                        <Text style={{ marginRight: 5, fontWeight: "bold" }}>Don't have an account?</Text>
                        <Link href={"/signup"} style={{ color: "#2E8EE7", fontWeight: "bold" }}>Sign Up</Link>
                    </View>
                </View>
            </SafeAreaView>

            <Toast/>

        </KeyboardAvoidingView>

    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "white"
    },
    content: {
        flex: 1,
        padding: 26,
        justifyContent: "center",
        backgroundColor: "",
    },
    button: {
        marginTop: 10,
        borderRadius: 8,
        padding: 3,
        backgroundColor: "#2E8EE7",
        borderRadius: 7,
        shadowColor: "rgba(0, 0, 0, 0.48)",
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.5,
        shadowRadius: 15,
    },
    textInput: {
        backgroundColor: "#F2F2F2",
        paddingHorizontal: 10,
        paddingVertical: 15,
        borderWidth: 0,
        borderRadius: 7,
        marginBottom: 15,
        color: 'black'
    }
})
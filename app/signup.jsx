
import { useRouter } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { addDoc, collection } from 'firebase/firestore';
import { useState } from "react";
import { Image, KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { ActivityIndicator, Button } from "react-native-paper";
import Toast from "react-native-toast-message";
import { auth, db } from "../FirebaseConfig";

export default function SignUpScreen() {

    const router = useRouter();

    const [name, setName] = useState('');
    const [nameError, setNameError] = useState('');
    const [empcode, setEmpcode] = useState('');
    const [empcodeError, setEmpcodeError] = useState('');
    const [email, setEmail] = useState('');
    const [emailError, setEmailError] = useState('');
    const [password, setPassword] = useState('');
    const [passwordError, setErrorPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [confirmPasswordError, setConfirmPasswordError] = useState('');
    const [loading, setLoading] = useState(false);

    const checkPassword = (password) => {
        if (password.length < 6) {
            setErrorPassword('Password must be at least 6 characters long');
        }

        if (password.length == 0 || password.length >= 6) {
            setErrorPassword('');
        }

        checkPasswordsMatch(password, confirmPassword);

        setPassword(password);

    }

    const checkConfirmPassword = (confirmPassword) => {

        checkPasswordsMatch(password, confirmPassword);

        setConfirmPassword(confirmPassword);
    }

    const checkPasswordsMatch = (password, confirmPassword) => {

        if (password != confirmPassword) {
            setConfirmPasswordError('Passwords do not match');
            return false;
        } else {
            setConfirmPasswordError('');
            return true;
        }
    }

    const getMessage = (message) => {
        return message.split('/')[1];
    }

    const validate = () => {

        let isValid = true;

        if (!name) {
            setNameError('Name is required');
            isValid = false;
        } else {
            setNameError('');
        }

        if (!empcode) {
            setEmpcodeError('Employee code is required');
            isValid = false;
        } else {
            setEmpcodeError('');
        }

        if (!email) {
            setEmailError('Email is required');
            isValid = false;
        } else {
            setEmailError('');
        }

        if (!password) {
            setErrorPassword('Password is required');
            isValid = false;
        } else {
            setErrorPassword('');
        }


        if (!confirmPassword) {
            setConfirmPasswordError('Confirm password is required');
            isValid = false;
        } else {
            setConfirmPasswordError('');
        }


        if (!checkPasswordsMatch(password, confirmPassword)) {
            isValid = false;
        }


        return isValid;

    }

    const signUp = async () => {

        setLoading(true);

        if (!validate()) {
            Toast.show({
                type: 'error',
                text1: "Can't signup",
                text2: 'Please check your informations!.',
                position: 'top',
                visibilityTime: 3000,
            });
            setLoading(false);
            return;
        }

        try {
            const user = await createUserWithEmailAndPassword(auth, email, password);

            const docRef = await addDoc(collection(db, 'users'), {
                uid: user.user.uid,
                name: name,
                emp_code: empcode,
                email: email,
                password: password
            });

            await addDoc(collection(db, 'switches'),
                {
                    uid: user.user.uid,
                    system: 'return_and_exchange',
                    isSwitch: false
                });

            await addDoc(collection(db, 'switches'),
                {
                    uid: user.user.uid,
                    system: 'request_document_system',
                    isSwitch: false
                });

            Toast.show({
                type: 'success',
                text1: "Signup successfully",
                position: 'top',
                visibilityTime: 3000,
            });

            console.log('Document written with ID: ', docRef.id);
            setLoading(false);
            router.replace("/");

        } catch (err) {
            console.log("Firebase signup error:", err);

            Toast.show({
                type: 'error',
                text1: getMessage(err.code),
                position: 'top',
                visibilityTime: 3000,
            });

            setLoading(false);

        }
    };

    return (
        <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
            <SafeAreaView style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <ScrollView>
                    <View style={styles.content}>
                        <Button
                            icon="chevron-left"
                            style={{ width: 70, marginTop: Platform.OS === "android" ? 40 : 0}}
                            textColor="#2E8EE7"
                            backgroundColor="#2E8EE7"
                            labelStyle={{ fontSize: 15, borderRadius: 0, fontWeight: "bold" }}
                            mode="text"
                            onPress={() => router.back()}
                        >
                            Back
                        </Button>

                        <Image source={require("../assets/images/noti_signup.png")} style={{ width: 240, height: 240, display: "flex", alignSelf: "center", resizeMode: "contain", marginBottom: 16 }} />

                        {/* header */}
                        <Text style={{ textAlign: "center", fontSize: 28, fontWeight: "bold", marginBottom: 7 }}>Create an account</Text>
                        <Text style={{ fontWeight: "normal", textAlign: "center", marginBottom: 36, fontSize: 12 }}>Sign up using your email and password</Text>

                        <View style={{ display: "flex", flexDirection: "row", justifyContent: "space-between" }}>
                            {/* name */}
                            <View style={{ width: Platform.OS === 'android' ? 173 : 176 }}>
                                <Text style={{ fontWeight: "bold", marginBottom: 5 }}>Name</Text>
                                <TextInput onChangeText={setName} style={[styles.textInput, nameError ? { borderWidth: 1, borderColor: "red" } : null]} label="Email" placeholderTextColor="#7f8c8d" placeholder="Enter your name"></TextInput>
                                {nameError && <Text style={{ color: "red", marginTop: -10, marginBottom: 13 }}>{nameError}</Text>}
                            </View>

                            {/* emp code */}
                            <View style={{ width: Platform.OS === 'android' ? 173 : 176 }}>
                                <Text style={{ fontWeight: "bold", marginBottom: 5 }}>Employee Code</Text>
                                <TextInput onChangeText={setEmpcode} style={[styles.textInput, empcodeError ? { borderWidth: 1, borderColor: "red" } : null]} label="Email" placeholderTextColor="#7f8c8d" placeholder="Enter your employee code"></TextInput>
                                {empcodeError && <Text style={{ color: "red", marginTop: -10, marginBottom: 13 }}>{empcodeError}</Text>}
                            </View>
                        </View>

                        {/* email */}
                        <Text style={{ fontWeight: "bold", marginBottom: 5 }}>Email</Text>
                        <TextInput onChangeText={setEmail} style={[styles.textInput, emailError ? { borderWidth: 1, borderColor: "red" } : null]} label="Email" placeholderTextColor="#7f8c8d" keyboardType="email-address" autoCapitalize="none" placeholder="Enter your email"></TextInput>
                        {emailError && <Text style={{ color: "red", marginTop: -10, marginBottom: 13 }}>{emailError}</Text>}


                        <View style={{ display: "flex", flexDirection: "row", justifyContent: "space-between" }}>
                            {/* password */}
                            <View style={{ width: Platform.OS === 'android' ? 173 : 176 }}>
                                <Text style={{ fontWeight: "bold", marginBottom: 5 }}>Password</Text>
                                <TextInput value={password} secureTextEntry={true} onChangeText={(e) => checkPassword(e)} style={[styles.textInput, passwordError ? { borderWidth: 1, borderColor: "red" } : null]} label="Password" placeholderTextColor="#7f8c8d" placeholder="Enter your password" autoCapitalize="none" autoComplete="off" textContentType="username" spellCheck={false} autoCorrect={false}></TextInput>
                                {passwordError && <Text style={{ color: "red", marginTop: -10, marginBottom: 13 }}>{passwordError}</Text>}
                            </View>

                            {/* confirmpassword */}
                            <View style={{ width: Platform.OS === 'android' ? 173 : 176 }}>
                                <Text style={{ fontWeight: "bold", marginBottom: 5 }}>Confirm password</Text>
                                <TextInput value={confirmPassword} secureTextEntry={true} onChangeText={(e) => checkConfirmPassword(e)} style={[styles.textInput, confirmPasswordError ? { borderWidth: 1, borderColor: "red" } : null]} label="Confirm password" placeholderTextColor="#7f8c8d" placeholder="Retype your password" autoCapitalize="none" autoComplete="off" textContentType="username" spellCheck={false} autoCorrect={false}></TextInput>
                                {confirmPasswordError && <Text style={{ color: "red", marginTop: -10, marginBottom: 13 }}>{confirmPasswordError}</Text>}
                            </View>
                        </View>



                        <Button style={styles.button} disabled={loading} mode="contained" onPress={signUp}>{loading ? <ActivityIndicator size={20} color="white" /> : "Sign Up"}</Button>
                    </View>
                </ScrollView>
            </SafeAreaView>
            <Toast />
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
        padding: 16,
        justifyContent: "center",
        backgroundColor: ""
    },
    button: {
        marginTop: 8,
        borderRadius: 8,
        padding: 3,
        backgroundColor: "#2E8EE7",
        borderRadius: 8,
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
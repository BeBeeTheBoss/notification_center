import Entypo from '@expo/vector-icons/Entypo';
import EvilIcons from '@expo/vector-icons/EvilIcons';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import SimpleLineIcons from '@expo/vector-icons/SimpleLineIcons';
import Constants from "expo-constants";
import { signOut } from "firebase/auth";
import { collection, doc, getDocs, query, updateDoc, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Image, Platform, SafeAreaView, StyleSheet, Text, TextInput, TouchableWithoutFeedback, View } from "react-native";
import { ActivityIndicator, Button } from "react-native-paper";
import Toast from 'react-native-toast-message';
import { auth, db } from "../../FirebaseConfig";
import { useAuth } from "../../lib/authContext";

const logout = async () => {
    try {
        await signOut(auth);
        console.log('User signed out!');
    } catch (error) {
        console.error('Error signing out:', error.message);
    }
};

export default function Profile() {

    const { user, authLoading } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [empcode, setEmpCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [userData, setUserData] = useState(null);
    const [docId, setDocId] = useState(null);

    const appVersion = Constants.expoConfig.version;

    const getUserData = async () => {
        if (!user?.uid) return;

        setLoading(true);

        try {
            const usersRef = collection(db, "users");
            const q = query(usersRef, where("uid", "==", user.uid));
            const querySnapshot = await getDocs(q);

            setLoading(false);

            if (!querySnapshot.empty) {
                const doc = querySnapshot.docs[0];
                setDocId(doc.id);
                setUserData(doc.data());
                setName(doc.data().name);
                setEmail(doc.data().email);
                setEmpCode(doc.data().emp_code);
                console.log("User data:", doc.data());
            } else {
                console.log("No user found with this UID.");
            }
        } catch (error) {

            setLoading(false);

            console.error("Error fetching user data:", error);
        }
    };


    const updateUserData = async () => {

        setLoading(true);

        try {
            const user = doc(db, 'users', docId);
            await updateDoc(user, {
                name: name,
                emp_code: empcode
            });

            setLoading(false);

            Toast.show({
                type: 'success',
                text1: "Updated successfully",
                position: 'top',
                visibilityTime: 3000,
            });

            setEditMode(!editMode)

        } catch (e) {

            setLoading(false);
            console.log(e);
        }
    }

    const cancelEditUserData = () => {

        setName(userData.name);
        setEmpCode(userData.emp_code);
        setEditMode(!editMode);
    }

    useEffect(() => {

        getUserData();

    }, [user])

    return (

        <SafeAreaView style={styles.container}>
            <View style={styles.content}>

                {!editMode ?
                    <View style={{ display: "flex", flexDirection: "row", justifyContent: "flex-end", paddingRight: 15 }}>
                        <FontAwesome name="pencil-square-o" size={24} color="#2E8EE7" onPress={() => setEditMode(!editMode)} />
                    </View> :
                    <View style={{ display: "flex", flexDirection: "row", justifyContent: "space-between", paddingRight: 15 }}>
                        <Entypo name="cross" size={24} color="red" onPress={() => cancelEditUserData()} />
                        <FontAwesome6 name="check" size={23} color="green" onPress={updateUserData} />
                    </View>
                }

                <View style={{ alignItems: "center", marginBottom: 30 }}>
                    <Image
                        source={require('../../assets/images/user_profile.jpg')}
                        style={{ width: 120, height: 120, borderRadius: 400, marginTop: -105, borderWidth: 5, borderColor: "white" }}
                    />
                </View>

                {loading ?
                    <ActivityIndicator size={40} color="#2E8EE7" style={{ marginTop: 150 }} /> :
                    <View>

                        <Text style={{ fontWeight: "bold", marginBottom: 5, marginLeft: 5, fontSize: 15 }}>Name</Text>
                        <TextInput onChangeText={setName} style={styles.textInput} editable={editMode} value={name} placeholder="Enter your name"></TextInput>

                        <Text style={{ fontWeight: "bold", marginBottom: 5, marginLeft: 5, fontSize: 15 }}>Employee Code</Text>
                        <TextInput onChangeText={setEmpCode} style={styles.textInput} editable={editMode} value={empcode} placeholder="Enter your employee code"></TextInput>

                        <View style={{ display: "flex", flexDirection: "row", justifyContent: "space-between", marginBottom: 5 }}>
                            <Text style={{ fontWeight: "bold", marginLeft: 5, fontSize: 15 }}>Email</Text>
                            <EvilIcons name="lock" size={24} color="black" />
                        </View>
                        {Platform.OS === 'android' ? (
                            <TouchableWithoutFeedback
                                onPress={() => {

                                    if (editMode) {
                                        Toast.show({
                                            type: 'info',
                                            text1: 'Not allowed!',
                                            text2: "You can't change your email",
                                            position: 'top',
                                        });
                                    }
                                }}
                            >
                                <View pointerEvents={editMode ? 'auto' : 'none'}>
                                    <TextInput
                                        style={styles.textInput}
                                        value={email}
                                        placeholder="Enter your email"
                                        editable={false} // Toggle edit mode correctly
                                    />
                                </View>
                            </TouchableWithoutFeedback>

                        ) : (
                            <TextInput style={styles.textInput} value={email} placeholder="Enter your email" editable={false}
                                onPress={() => {
                                    if (!editMode) return;
                                    Toast.show({
                                        type: 'info',
                                        text1: 'Not allowed!',
                                        text2: "You can't change your email",
                                        position: 'top'
                                    })
                                }}
                            ></TextInput>
                        )}

                        {/* <Text style={{ fontWeight: "bold", marginBottom: 5 }}>Phone</Text>
                <TextInput style={styles.textInput} label="Email" placeholder="Enter your phone"></TextInput> */}

                        <Button style={styles.button} onPress={logout} textColor="#E73B33"><SimpleLineIcons name="logout" size={12} color="#E73B33" />  Sign out</Button>
                        <View style={{ display: "flex", flexDirection: "row", justifyContent: "space-between", marginTop: 20 }}>
                            <Text style={{ marginBottom: 5, marginLeft: 5, fontSize: 12, color: "grey" }}>
                                © 2025 Pro1Global
                            </Text>
                            <Text style={{ marginBottom: 5, marginLeft: 5, fontSize: 12, color: "grey" }}>
                                Version : {appVersion}
                            </Text>
                        </View>
                    </View>
                }

            </View>
            <Toast />
        </SafeAreaView>

    )
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: "#2E8EE7",
        height: "100%"
    },
    content: {
        marginTop: 100,
        padding: 30,
        backgroundColor: "white",
        height: "100%",
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
        shadowColor: "rgba(0, 0, 0, 0.75)",
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.5,
        shadowRadius: 15,
    },
    button: {
        marginTop: 8,
        borderRadius: 8,
        padding: 3,
        borderWidth: 1,
        borderColor: "#E73B33",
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
        paddingHorizontal: 15,
        paddingVertical: 17,
        borderWidth: 0,
        borderRadius: 15,
        marginBottom: 15,
    }
});
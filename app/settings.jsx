import * as Notifications from 'expo-notifications';
import { collection, doc, getDocs, query, updateDoc, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import { FlatList, Platform, StyleSheet, Text, View } from "react-native";
import { ActivityIndicator, Switch } from 'react-native-paper';
import { db } from "../FirebaseConfig";
import createAPI from "../lib/api";
import { useAuth } from "../lib/authContext";

export default function Settings() {

    const [switchArray, setSwitchArray] = useState([]);
    const [loading, setLoading] = useState(false);
    const [toggling, setToggling] = useState(false);
    const { user, authLoading } = useAuth();
    const [userData, setUserData] = useState(null);
    const [expoPushToken, setExpoPushToken] = useState('');

    const getSystemName = (name) => {

        return name.replace(/_/g, " ");
    }

    const getSwitch = async () => {

        setLoading(true);

        try {
            const c = collection(db, "switches");
            const q = query(c, where('uid', '==', user.uid));
            const switches = await getDocs(q);

            const newSwitches = [];

            if (!switches.empty) {
                switches.docs.forEach((doc) => {

                    newSwitches.push({ id: doc.id, ...doc.data() });

                })
            }

            setSwitchArray(newSwitches);
            setLoading(false);

        } catch (error) {

            setLoading(false);
            console.log(error);
        }
    }

    const toggleSwitch = async (id) => {

        setSwitchArray(switchArray.map((item) => item.id === id ? { ...item, isSwitch: !item.isSwitch } : item));
        setToggling(true);

        const api = createAPI(switchArray.find((item) => item.id === id).system);

        try {

            const _switch = doc(db, 'switches', id);

            if (!switchArray.find((item) => item.id === id).isSwitch) {
                await api.post('users/set-push-notification-token', {
                    expoPushToken: expoPushToken,
                    uid: userData.uid,
                    empCode: userData.emp_code
                });
            } else {
                await api.post('users/remove-push-notification-token', {
                    empCode: userData.emp_code
                });
            }

            await updateDoc(_switch, {
                isSwitch: !switchArray.find((item) => item.id === id).isSwitch
            })


        } catch (error) {
            setToggling(false);
            setSwitchArray(switchArray.map((item) => item.id === id ? { ...item, isSwitch: item.isSwitch } : item));
            
            console.log(error);
        }

    }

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
                setUserData(doc.data());
                console.log("User data:", doc.data());
            } else {
                console.log("No user found with this UID.");
            }
        } catch (error) {

            setLoading(false);

            console.error("Error fetching user data:", error);
        }
    };

    const registerForPushNotificationsAsync = async () => {
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        if (finalStatus !== 'granted') {
            alert('Notification permissions not granted!');
            return;
        }

        const tokenData = await Notifications.getExpoPushTokenAsync();
        const token = tokenData.data;

        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('default', {
                name: 'default',
                importance: Notifications.AndroidImportance.MAX, // 👈 Ensures alert/sound
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#FF231F7C',
            });
        }

        return token;
    }

    useEffect(() => {
        getSwitch();
        getUserData();
        registerForPushNotificationsAsync().then(token => setExpoPushToken(token));
    }, [])

    if (loading) {

        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "white" }}>
                <ActivityIndicator size={40} color="#2E8EE7" />
            </View>
        );

    } else {
        return (
            <View style={styles.container}>
                <View style={styles.card}>
                    <Text style={styles.header}>Systems</Text>
                    <FlatList
                        data={switchArray}
                        extraData={switchArray}
                        scrollEnabled={false}
                        renderItem={({ item }) =>
                            <View key={item.id} style={{ display: "flex", flexDirection: "row", justifyContent: "space-between", marginVertical: 10, alignItems: "center" }}>
                                <Text style={{ fontSize: 15, textTransform: "capitalize", width: "80%", flexWrap: "wrap" }}>{getSystemName(item.system)}</Text>
                                <Switch value={item.isSwitch} color="#2E8EE7" onValueChange={() => toggleSwitch(item.id)} />
                            </View>
                        }
                        keyExtractor={item => item.id.toString()}
                    />
                </View>

            </View>
        );
    }

}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
        padding: 20
    },
    header: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#2E8EE7",
        borderBottomWidth: 1,
        paddingBottom: 15,
        marginBottom: 5,
        borderBottomColor: "#ccd1d1"
    },
    card: {
        backgroundColor: "white",
        width: "100%",
        marginBottom: 2,
        paddingHorizontal: 14,
        paddingVertical: 15,
        borderRadius: 7,
        backgroundColor: "white",
        shadowColor: "rgba(0, 0, 0, 0.69)",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    }
});
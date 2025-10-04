import Ionicons from '@expo/vector-icons/Ionicons';
import * as Notifications from 'expo-notifications';
import { Link } from 'expo-router';
import { addDoc, collection, doc, getDocs, orderBy, query, updateDoc, where } from 'firebase/firestore';
import { useEffect, useRef, useState } from "react";
import { AppState, FlatList, Image, Platform, RefreshControl, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ActivityIndicator } from "react-native-paper";
import NotiSkeleton from '../../components/NotiSkeleton';
import { db } from '../../FirebaseConfig';
import { useAuth } from "../../lib/authContext";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function Index() {

  const { user, authLoading } = useAuth();
  const [expoPushToken, setExpoPushToken] = useState('');
  const [notification, setNotification] = useState(null);
  const notificationListener = useRef();
  const responseListener = useRef();
  const [todayReceivedNotifications, setTodayReceivedNotifications] = useState([]);
  const [yesterdayReceivedNotifications, setYesterdayReceivedNotifications] = useState([]);
  const [oldReceivedNotifications, setOldReceivedNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [unreadNotiCount, setUnreadNoticount] = useState(0);
  const appState = useRef(AppState.currentState);

  const days = [
    {
      id: 1,
      type: "header",
      day: "Today"
    },
    {
      id: 2,
      type: "header",
      day: "Yesterday"
    },
    {
      id: 3,
      type: "header",
      day: "Older"
    }
  ]

  const getNotifications = async () => {

    if (!user?.uid) return;

    setLoading(true);

    try {

      const today = new Date().toDateString();

      const yesterday = new Date(Date.now() - 86400000).toDateString();


      const q = query(collection(db, 'notifications'), where('uid', '==', user.uid), orderBy('date', 'desc'));
      const notifications = await getDocs(q);

      const todayNotifications = notifications.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(doc => new Date(doc.date).toDateString() === today);

      const yesterdayNotifications = notifications.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(doc => new Date(doc.date).toDateString() === yesterday);

      const oldNotifications = notifications.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(doc => new Date(doc.date).toDateString() !== today && new Date(doc.date).toDateString() !== yesterday);

      let newTodayNotifications = [];
      let newYesterdayNotifications = [];
      let newOldNotifications = [];
      let unreadCount = 0;

      todayNotifications.map(noti => {
        newTodayNotifications.push({
          id: noti.id,
          uid: noti.uid,
          title: noti.title,
          body: noti.body,
          date: noti.date,
          isRead: noti.isRead
        })

        console.log(noti);


        if (Boolean(noti.isRead) === false) unreadCount++;

      });

      yesterdayNotifications.map(noti => {
        newYesterdayNotifications.push({
          id: noti.id,
          uid: noti.uid,
          title: noti.title,
          body: noti.body,
          date: noti.date,
          isRead: noti.isRead
        })

        if (Boolean(noti.isRead) === false) unreadCount++;

      });

      oldNotifications.map(noti => {
        newOldNotifications.push({
          id: noti.id,
          uid: noti.uid,
          title: noti.title,
          body: noti.body,
          date: noti.date,
          isRead: noti.isRead
        })

        if (Boolean(noti.isRead) === false) unreadCount++;

      });

      console.log(unreadCount);


      setTodayReceivedNotifications(newTodayNotifications);
      setYesterdayReceivedNotifications(newYesterdayNotifications);
      setOldReceivedNotifications(newOldNotifications);
      setUnreadNoticount(unreadCount);

      setLoading(false);

      // notifications.docs.map(notiDoc => {
      //   const noti = doc(db, 'notifications', notiDoc.id);
      //   if (notiDoc.data().isRead === false) {
      //     updateDoc(noti, {
      //       isRead: true
      //     })
      //   }
      // })


    } catch (error) {
      setLoading(false);

      console.log(error);

    }
  }

  const storeNotification = async (notification) => {
    try {

      const nowDate = new Date().toISOString();

      const docRef = await addDoc(collection(db, 'notifications'), {
        uid: user.uid,
        title: notification.request.content.title,
        body: notification.request.content.body,
        date: nowDate,
        isRead: false
      })

      setTodayReceivedNotifications(prev => [{
        id: docRef.id,
        uid: user.uid,
        title: notification.request.content.title,
        body: notification.request.content.body,
        date: nowDate,
        isRead: false

      }, ...prev]);

      if (appState.current === 'active') {

        const noti = doc(db, 'notifications', docRef.id);
        updateDoc(noti, {
          isRead: true
        })

      }

    } catch (error) {
      console.log(error);
    }
  }

  const getNotificationsByDay = (day) => {
    if (day === "Today") {
      return todayReceivedNotifications;
    } else if (day === "Yesterday") {
      return yesterdayReceivedNotifications;
    } else {
      return oldReceivedNotifications;
    }
  }

  const getDifferFromNow = (date) => {

    const dateObj = new Date(date);

    const now = new Date(Date.now() - (new Date()).getTimezoneOffset() * 60 * 1000);


    const diffInMs = now.getTime() - dateObj.getTime();
    const diffInMinutes = Math.floor(diffInMs / 1000 / 60);
    const diffInHours = Math.floor(diffInMs / 1000 / 60 / 60);
    const diffInDays = Math.floor(diffInMs / 1000 / 60 / 60 / 24);

    if (diffInMinutes < 1) {
      return 'just now';
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes} min ago`;
    } else if (diffInHours < 24) {
      return `${diffInHours} hr ago`;
    } else if (diffInDays < 30) {
      return `${diffInDays} days ago`;
    } else {
      return `${dateObj.toLocaleString('default', { month: 'long' })} ${dateObj.getDate()}, ${dateObj.getFullYear()}`;
    }
  }

  const setIsRead = (id) => {

    try {
      const noti = doc(db, 'notifications', id);
      updateDoc(noti, {
        isRead: true
      })
    } catch (error) {
      console.log(error);
    }

    setTodayReceivedNotifications(prev => prev.map(noti => {
      if (noti && noti.id === id) {
        return { ...noti, isRead: true };
      }
      return noti;
    }));

    setYesterdayReceivedNotifications(prev => prev.map(noti => {
      if (noti && noti.id === id) {
        return { ...noti, isRead: true };
      }
      return noti;
    }));

    setOldReceivedNotifications(prev => prev.map(noti => {
      if (noti && noti.id === id) {
        return { ...noti, isRead: true };
      }
      return noti;
    }));

    setUnreadNoticount(prev => prev - 1);

  }

  const markAllAsRead = async () => {

    let hasUnread = false;

    try {
      const q = query(collection(db, 'notifications'), where('uid', '==', user.uid));
      const notifications = await getDocs(q);

      notifications.docs.map(notiDoc => {
        const noti = doc(db, 'notifications', notiDoc.id);
        if (notiDoc.data().isRead === false) {
          hasUnread = true;
          updateDoc(noti, {
            isRead: true
          })
        }
      })
    } catch (error) {
      console.log(error);
    }

    if (hasUnread) {
      setTodayReceivedNotifications(prev => prev.map(noti => ({ ...noti, isRead: true })));
      setYesterdayReceivedNotifications(prev => prev.map(noti => ({ ...noti, isRead: true })));
      setOldReceivedNotifications(prev => prev.map(noti => ({ ...noti, isRead: true })));
      setUnreadNoticount(0);
    }

  }

  const onRefresh = () => {
    getNotifications();
  }

  useEffect(() => {

    getNotifications();

    registerForPushNotificationsAsync().then(token => setExpoPushToken(token));

    // Listener for receiving notification while app is foreground
    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      setNotification(notification);
      // storeNotification(notification);

      // if (appState.current === 'active') {
      //   setTodayReceivedNotifications(prev => [{
      //     id: notification.request.identifier,
      //     uid: user.uid,
      //     title: notification.request.content.title,
      //     body: notification.request.content.body,
      //     isRead: false,
      //     date: new Date().toISOString()
      //   }, ...prev]);
      // }

      console.log('Notification Received:', notification);
    });

    // Listener for when user interacts with the notification
    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('Notification Response:', response);
      const notification = response.notification;
      // storeNotification(notification);
      onRefresh();

    });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };

  }, [user]);

  if (authLoading && !user) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  } else {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ paddingVertical: 10, width: "100%", paddingHorizontal: 20, marginTop: Platform.OS === "android" ? 40 : 6 }}>
          <View style={{ display: "flex", flexDirection: "row", justifyContent: "space-between", alignItems: "center", }}>
            <Text style={styles.header}>Notification</Text>
            <Link href="/settings">
              <View
                style={{
                  padding: 7,
                  backgroundColor: '#d4e6f1',
                  borderRadius: 10,
                  alignSelf: 'flex-start', // optional: keeps tight layout
                }}
              >
                <Image
                  style={{
                    width: 20,
                    height: 20,
                  }}
                  source={require('../../assets/images/settings-sliders.png')}
                />
              </View>
            </Link>

          </View>

          <View style={{ display: "flex", flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 2, marginBottom: 15 }}>
            <View style={{ display: "flex", flexDirection: "row" }}>
              <Text>You have</Text>
              <Text style={{ fontWeight: "bold", color: "#2E8EE7" }}> {unreadNotiCount == 0  ? "no" : unreadNotiCount} notifications </Text>
              <Text>new!</Text>
            </View>

            <TouchableOpacity style={{ width: 140, padding: 5, borderRadius: 7,marginEnd: Platform.OS === "android" ? -10 : -6 }} onPress={markAllAsRead}>
              <View style={{ display: "flex", flexDirection: "row" }}>
                <Ionicons name="checkmark-done" size={17} color="#2E8EE7" />
                <Text style={{ marginLeft: 2, color: "#2E8EE7", fontWeight: "bold" }}>Mark all as read</Text>
              </View>
            </TouchableOpacity>
          </View>

          {loading ?


            <ScrollView style={{ height: "89%" }} showsVerticalScrollIndicator={false}>
              <View>

                <View style={{ paddingTop: 0 }}>
                  <Text style={styles.subheader}>Today</Text>
                </View>
                <NotiSkeleton />

                <View style={{ paddingTop: 10 }}>
                  <Text style={styles.subheader}>Yesterday</Text>
                </View>
                <NotiSkeleton />

                <View style={{ paddingTop: 10 }}>
                  <Text style={styles.subheader}>Older</Text>
                </View>
                <NotiSkeleton />

              </View>
            </ScrollView>

            :

            todayReceivedNotifications.length == 0 && yesterdayReceivedNotifications.length == 0 && oldReceivedNotifications.length == 0 ?

              <View style={{ height: "89%", justifyContent: "center", alignItems: "center" }}>
                <Image style={{ width: "50%", height: "40%", marginTop: -80 }} source={require("../../assets/images/no_data.png")}></Image>
                <Text>No notifications</Text>
              </View>

              :

              <FlatList style={{ paddingBottom: 100, height: "89%" }}
                showsVerticalScrollIndicator={false}
                data={days}
                renderItem={({ item }) => (
                  <>

                    {
                      item.day == 'Today' && todayReceivedNotifications.length > 0 &&
                      <View style={{ paddingTop: item.id == 1 ? 0 : 20 }}>
                        <Text style={styles.subheader}>{item.day}</Text>
                      </View>
                    }

                    {
                      item.day == 'Yesterday' && yesterdayReceivedNotifications.length > 0 &&
                      <View style={{ paddingTop: item.id == 1 ? 0 : 20 }}>
                        <Text style={styles.subheader}>{item.day}</Text>
                      </View>
                    }

                    {
                      item.day == 'Older' && oldReceivedNotifications.length > 0 &&
                      <View style={{ paddingTop: item.id == 1 ? 0 : 20 }}>
                        <Text style={styles.subheader}>{item.day}</Text>
                      </View>
                    }

                    <FlatList style={{ backgroundColor: "", paddingTop: 10 }}
                      data={getNotificationsByDay(item.day)}
                      renderItem={({ item }) => (
                        <TouchableOpacity onPress={() => {
                          if (item.isRead === false) {
                            setIsRead(item.id);
                          }
                        }}>
                          <View style={[styles.card, { backgroundColor: item.isRead ? "white" : "#ebf5fb" }]} key={item.id}>

                            {/* <Image style={{ width: "12%", height: 50, marginHorizontal: 10 }} source={
                              item.title === 'Return & Exchange' ? require("../../assets/images/return_and_exchange.png") : require("../../assets/images/notification_image.jpg")
                            }></Image> */}

                            <Image style={{ width: "12%", height: 50, marginHorizontal: 10 }} source={require("../../assets/images/notification_image.jpg")}></Image>

                            <View style={{ marginLeft: 10, paddingRight: 25 }}>
                              <Text style={{ fontWeight: "bold", fontSize: 15, marginBottom: 2 }}>{item.title}</Text>
                              <Text style={{ fontSize: 13, paddingRight: 45 }}>{item.body}</Text>
                              <Text style={{ color: "#b2babb", fontSize: 11, marginTop: 8 }}>{getDifferFromNow(item.date)}</Text>
                            </View>
                          </View>
                        </TouchableOpacity>
                      )}
                      keyExtractor={item => item.id}
                    />
                  </>
                )}
                keyExtractor={item => item.id}
                refreshControl={
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                  />
                }
              />

          }

        </View>
      </SafeAreaView>
    );
  }
}

async function registerForPushNotificationsAsync() {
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
  console.log(token);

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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },
  header: {
    fontSize: 25,
    fontWeight: "bold",
  },
  subheader: {
    fontSize: 17,
    fontWeight: "bold",
  },
  card: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    width: "100%",
    minHeight: 80,
    paddingVertical: 10,
    marginBottom: 2,
    backgroundColor: "white",
    shadowColor: "rgba(0, 0, 0, 0.16)",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.5,
    shadowRadius: 0,
  }

});

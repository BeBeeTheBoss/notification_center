import { Skeleton } from 'moti/skeleton';
import { StyleSheet, View } from 'react-native';

const NotiSkeleton = () => {
    return (
        <View style={{ backgroundColor: "", paddingTop: 10 }}>
            {[1,2,3].map((i) => (
                <View style={styles.card} key={i}>
                    <View style={{ marginHorizontal: 10 }}>
                        <Skeleton colorMode='light' height={50} width={50} />
                    </View>
                    <View style={{ marginLeft: 10 }}>
                        <Skeleton colorMode='light' height={10} width={100} />
                        <View style={{ marginTop: 3 }}>
                            <Skeleton colorMode='light' height={10} width={200} />
                        </View>

                        <View style={{ marginTop: 8 }}>
                            <Skeleton colorMode='light' height={10} width={70} />
                        </View>
                    </View>
                </View>
            ))}
        </View>
    )
}
export default NotiSkeleton;

const styles = StyleSheet.create({
    card: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    width: "100%",
    height: 80,
    marginBottom: 2,
    paddingVertical: 10,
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

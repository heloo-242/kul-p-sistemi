import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export function Toast({
  title,
  description,
  onClose,
}) {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {title ? <Text style={styles.title}>{title}</Text> : null}

        {description ? (
          <Text style={styles.description}>{description}</Text>
        ) : null}
      </View>

      {onClose ? (
        <TouchableOpacity onPress={onClose}>
          <Text style={styles.close}>×</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#1f1f2e",
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },

  content: {
    flex: 1,
  },

  title: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },

  description: {
    color: "#d1d1dc",
    fontSize: 14,
  },

  close: {
    color: "#ffffff",
    fontSize: 24,
    marginLeft: 12,
  },
});
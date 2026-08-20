import { useEffect } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useToast } from "../../hooks/use-toast";

export function Toaster() {
  const { toasts, dismiss } = useToast();

  return (
    <View
      pointerEvents="box-none"
      style={styles.container}
    >
      {toasts.map((toastItem) => (
        <ToastItem
          key={toastItem.id}
          toast={toastItem}
          onClose={() => dismiss(toastItem.id)}
        />
      ))}
    </View>
  );
}

function ToastItem({ toast, onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 2000);

    return () => {
      clearTimeout(timer);
    };
  }, [onClose]);

  const isError =
    toast.variant === "destructive";

  return (
    <View
      style={[
        styles.toast,
        isError
          ? styles.errorToast
          : styles.successToast,
      ]}
    >
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>
          {isError ? "!" : "✓"}
        </Text>
      </View>

      <View style={styles.textContainer}>
        {toast.title ? (
          <Text style={styles.title}>
            {toast.title}
          </Text>
        ) : null}

        {toast.description ? (
          <Text style={styles.description}>
            {toast.description}
          </Text>
        ) : null}
      </View>

      <Pressable
        onPress={onClose}
        style={styles.closeButton}
      >
        <Text style={styles.closeText}>
          ×
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    right: 18,
    bottom: 18,

    alignItems: "flex-end",

    zIndex: 99999,

    pointerEvents: "box-none",
  },

  toast: {
    width: 300,
    minHeight: 64,

    paddingVertical: 11,
    paddingHorizontal: 12,

    borderRadius: 16,

    flexDirection: "row",
    alignItems: "center",

    borderWidth: 1,

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.18,
    shadowRadius: 12,

    elevation: 8,
  },

  successToast: {
    backgroundColor: "rgba(35, 30, 65, 0.72)",
    borderColor: "rgba(140, 120, 255, 0.35)",
  },

  errorToast: {
    backgroundColor: "rgba(65, 25, 35, 0.72)",
    borderColor: "rgba(255, 90, 110, 0.45)",
  },

  iconContainer: {
    width: 30,
    height: 30,

    borderRadius: 15,

    alignItems: "center",
    justifyContent: "center",

    marginRight: 10,

    backgroundColor: "rgba(255, 255, 255, 0.10)",
  },

  icon: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "800",
  },

  textContainer: {
    flex: 1,
  },

  title: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",

    marginBottom: 2,
  },

  description: {
    color: "rgba(255, 255, 255, 0.65)",
    fontSize: 12,

    lineHeight: 16,
  },

  closeButton: {
    width: 24,
    height: 24,

    alignItems: "center",
    justifyContent: "center",

    marginLeft: 6,
  },

  closeText: {
    color: "rgba(255, 255, 255, 0.55)",
    fontSize: 19,
    fontWeight: "400",
  },
});
import { Colors } from "@/constants/colors";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { IconSymbol } from "../IconSymbol";

interface ReplyPreviewProps {
  senderName: string;
  content: string;
  onClose: () => void;
}

const ReplyPreview: React.FC<ReplyPreviewProps> = ({
  senderName,
  content,
  onClose,
}) => {
  return (
    <View
      style={{
        backgroundColor: Colors.glass.secondary,
        borderLeftWidth: 3,
        borderLeftColor: Colors.primary,
        padding: 12,
        margin: 12,
        marginBottom: 0,
        borderRadius: 12,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <View style={{ flex: 1 }}>
        <Text
          style={{
            color: Colors.primary,
            fontSize: 12,
            fontWeight: "600",
            marginBottom: 4,
          }}
        >
          Replying to {senderName}
        </Text>
        <Text
          style={{
            color: Colors.text.muted,
            fontSize: 14,
          }}
          numberOfLines={2}
        >
          {content}
        </Text>
      </View>
      <Pressable
        onPress={onClose}
        style={{
          padding: 4,
          marginLeft: 8,
        }}
      >
        <IconSymbol name="xmark" size={16} color={Colors.text.muted} />
      </Pressable>
    </View>
  );
};

export default ReplyPreview;

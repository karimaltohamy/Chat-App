import { Colors, GlassStyles } from "@/constants/colors";
import { useReactionActions } from "@/hooks/useReactionActions";
import React from "react";
import { Pressable, Text, View } from "react-native";

const COMMON_EMOJIS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

interface EmojiReactionsProps {
  messageId: string;
  setShowPicker: (show: boolean) => void;
}

const EmojiReactions: React.FC<EmojiReactionsProps> = ({
  messageId,
  setShowPicker,
}) => {
  const { addReactionMutation } = useReactionActions(messageId);

  const handleEmoji = async (emoji: string) => {
    await addReactionMutation.mutateAsync(emoji);
    setShowPicker(false);
  };

  return (
    <View
      style={{
        marginTop: 8,
        backgroundColor: Colors.glass.secondary,
        borderWidth: 1,
        borderColor: Colors.border.light,
        borderRadius: 16,
        padding: 12,
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        ...GlassStyles.shadow,
      }}
    >
      {COMMON_EMOJIS.map((emoji) => (
        <Pressable
          key={emoji}
          onPress={() => handleEmoji(emoji)}
          style={{
            padding: 8,
            backgroundColor: Colors.glass.dark,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: Colors.border.light,
          }}
        >
          <Text style={{ fontSize: 24 }}>{emoji}</Text>
        </Pressable>
      ))}
    </View>
  );
};

export default EmojiReactions;

import { Colors } from "@/constants/colors";
import {
  useMessageReactions,
  useReactionActions,
} from "@/hooks/useReactionActions";
import { MessageReaction } from "@/utils/types";
import { useUser } from "@clerk/clerk-expo";
import React from "react";
import { Pressable, Text, View } from "react-native";

interface MessageReactionsProps {
  messageId: string;
  showPicker: boolean;
  setShowPicker: (show: boolean) => void;
}

const MessageReactions: React.FC<MessageReactionsProps> = ({
  messageId,
  showPicker,
  setShowPicker,
}) => {
  const { user } = useUser();
  const { reactions } = useMessageReactions(messageId);
  const { handleToggleReaction } = useReactionActions(messageId);

  // toggle reaction
  const handleReaction = async (emoji: string) => {
    await handleToggleReaction(emoji, reactions);
    setShowPicker(false);
  };

  // Group reactions by emoji
  const groupedReactions = reactions.reduce((acc, reaction) => {
    if (!acc[reaction.emoji]) {
      acc[reaction.emoji] = [];
    }
    acc[reaction.emoji].push(reaction);
    return acc;
  }, {} as Record<string, MessageReaction[]>);

  return (
    <View style={{ marginTop: 4 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {/* Display existing reactions */}
        {Object.entries(groupedReactions).map(([emoji, reactionList]) => {
          const userReacted = reactionList.some((r) => r.userId === user?.id);
          return (
            <Pressable
              key={emoji}
              onPress={() => handleReaction(emoji)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: userReacted
                  ? Colors.primary + "20"
                  : Colors.glass.dark,
                borderWidth: 1,
                borderColor: userReacted ? Colors.primary : Colors.border.light,
                borderRadius: 12,
                paddingHorizontal: 8,
                paddingVertical: 4,
                gap: 4,
              }}
            >
              <Text style={{ fontSize: 14 }}>{emoji}</Text>
              <Text
                style={{
                  fontSize: 12,
                  color: userReacted ? Colors.primary : Colors.text.muted,
                  fontWeight: userReacted ? "600" : "400",
                }}
              >
                {reactionList.length}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

export default MessageReactions;

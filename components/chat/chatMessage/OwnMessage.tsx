import { Colors, GlassStyles } from "@/constants/colors";
import { Message } from "@/utils/types";
import React from "react";
import { Pressable, Text, View } from "react-native";
import EmojiReactions from "./EmojiReactions";
import MessageReactions from "./MessageReactions";

interface OwnMessageProps {
  item: Message;
  onReply?: (message: Message) => void;
  isGrouped: boolean;
  showActions: boolean;
  setShowActions: (show: boolean) => void;
  showPicker: boolean;
  setShowPicker: (show: boolean) => void;
}

const OwnMessage: React.FC<OwnMessageProps> = ({
  item,
  onReply,
  isGrouped,
  showActions,
  setShowActions,
  showPicker,
  setShowPicker,
}) => {
  return (
    <View
      style={{
        marginLeft: "auto",
        maxWidth: "90%",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          padding: 16,
          backgroundColor: Colors.message.own.background,
          borderWidth: 1,
          borderColor: Colors.message.own.border,
          borderRadius: 25,
          alignSelf: "flex-end",
          marginTop: isGrouped ? 5 : 25,
          ...GlassStyles.shadow,
          shadowColor: Colors.message.own.glow,
        }}
      >
        <View style={{ flexShrink: 1 }}>
          {/* Reply preview */}
          {item.replyToContent && (
            <View
              style={{
                backgroundColor: Colors.glass.dark,
                padding: 8,
                borderRadius: 12,
                marginBottom: 8,
                borderLeftWidth: 2,
                borderLeftColor: Colors.primary,
              }}
            >
              <Text
                style={{
                  color: Colors.primary,
                  fontSize: 11,
                  fontWeight: "600",
                  marginBottom: 2,
                }}
              >
                {item.replyToSenderName}
              </Text>
              <Text
                style={{
                  color: Colors.text.muted,
                  fontSize: 12,
                }}
                numberOfLines={2}
              >
                {item.replyToContent}
              </Text>
            </View>
          )}

          <Text
            style={{
              color: Colors.text.primary,
              fontSize: 16,
              lineHeight: 22,
            }}
          >
            {item?.content}
          </Text>
        </View>
      </View>

      <MessageReactions
        messageId={item.$id || item.id || ""}
        showPicker={showPicker}
        setShowPicker={setShowPicker}
      />

      {/* Quick Emoji Reactions */}
      {showPicker && (
        <EmojiReactions
          messageId={item.$id || item.id || ""}
          setShowPicker={setShowPicker}
        />
      )}

      {/* Reply Action */}
      {showActions && (
        <Pressable
          onPress={() => {
            onReply?.(item);
            setShowActions(false);
            setShowPicker(false);
          }}
          style={{
            marginTop: 4,
            alignSelf: "flex-end",
            backgroundColor: Colors.glass.secondary,
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 12,
          }}
        >
          <Text style={{ color: Colors.text.muted, fontSize: 12 }}>
            💬 Reply
          </Text>
        </Pressable>
      )}
    </View>
  );
};

export default OwnMessage;

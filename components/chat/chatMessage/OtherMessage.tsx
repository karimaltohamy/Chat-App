import { Colors, GlassStyles } from "@/constants/colors";
import { Message } from "@/utils/types";
import React from "react";
import { Image, Pressable, Text, View } from "react-native";
import EmojiReactions from "./EmojiReactions";
import MessageReactions from "./MessageReactions";

interface OtherMessageProps {
  item: Message;
  onReply?: (message: Message) => void;
  isGrouped: boolean;
  showActions: boolean;
  setShowActions: (show: boolean) => void;
  showPicker: boolean;
  setShowPicker: (show: boolean) => void;
}

const OtherMessage: React.FC<OtherMessageProps> = ({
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
        maxWidth: "90%",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          padding: 16,
          backgroundColor: Colors.message.other.background,
          borderWidth: 1,
          borderColor: Colors.message.other.border,
          borderRadius: 25,
          alignSelf: "flex-start",
          marginTop: isGrouped ? 5 : 25,
          ...GlassStyles.shadow,
          shadowColor: Colors.message.other.glow,
        }}
      >
        {/* Only show avatar if not grouped */}
        {!isGrouped && (
          <Image
            source={{ uri: item?.senderPhoto }}
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              marginRight: 12,
              borderWidth: 2,
              borderColor: Colors.border.light,
              ...GlassStyles.shadow,
            }}
          />
        )}
        <View style={{ flexShrink: 1 }}>
          {/* Only show name if not grouped */}
          {!isGrouped && (
            <Text
              style={{
                fontWeight: "600",
                marginBottom: 8,
                color: Colors.text.accent,
                fontSize: 14,
              }}
            >
              {item.senderName}
            </Text>
          )}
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
            {item.content}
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
            backgroundColor: Colors.glass.secondary,
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 12,
            alignSelf: "flex-start",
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

export default OtherMessage;

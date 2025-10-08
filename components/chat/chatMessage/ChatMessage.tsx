import { getDateLabel } from "@/utils";
import { Message } from "@/utils/types";
import { useUser } from "@clerk/clerk-expo";
import { BlurView } from "expo-blur";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import DateSeparator from "../DateSeparator";
import OtherMessage from "./OtherMessage";
import OwnMessage from "./OwnMessage";

interface Props {
  item: Message;
  previousMessage: Message;
  onReply?: (message: Message) => void;
}

const ChatMessage: React.FC<Props> = ({ item, previousMessage, onReply }) => {
  const { user } = useUser();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const [showActions, setShowActions] = useState(false);
  const [showPicker, setShowPicker] = useState(false);

  const showDateSeparator =
    !previousMessage ||
    getDateLabel(item.created_at) !== getDateLabel(previousMessage.created_at);

  const isOwn = item.senderId === user?.id;

  // check if grouped by sender AND time
  const isGrouped =
    previousMessage &&
    previousMessage.senderId === item.senderId &&
    Math.abs(
      new Date(item.created_at).getTime() -
        new Date(previousMessage.created_at).getTime()
    ) <
      5 * 60 * 1000; // 5 min gap

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  return (
    <>
      {/* Date separator */}
      {showDateSeparator && (
        <DateSeparator label={getDateLabel(item.created_at)} />
      )}

      {/* Normal Message Display (when not showing actions) */}
      {!(showActions || showPicker) && (
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          <Pressable
            onLongPress={() => {
              setShowActions(true);
              setShowPicker(true);
            }}
          >
            {isOwn ? (
              <OwnMessage
                item={item}
                onReply={onReply}
                isGrouped={isGrouped}
                showActions={false}
                setShowActions={setShowActions}
                showPicker={false}
                setShowPicker={setShowPicker}
              />
            ) : (
              <OtherMessage
                item={item}
                onReply={onReply}
                isGrouped={isGrouped}
                showActions={false}
                setShowActions={setShowActions}
                showPicker={false}
                setShowPicker={setShowPicker}
              />
            )}
          </Pressable>
        </Animated.View>
      )}

      {/* Modal Overlay with Blurred Background - Messenger Style */}
      {(showActions || showPicker) && (
        <Modal
          visible={true}
          transparent
          animationType="fade"
          onRequestClose={() => {
            setShowActions(false);
            setShowPicker(false);
          }}
        >
          <TouchableWithoutFeedback
            onPress={() => {
              setShowActions(false);
              setShowPicker(false);
            }}
          >
            <BlurView intensity={80} tint="dark" style={styles.blurContainer}>
              <TouchableWithoutFeedback>
                <View style={styles.messageContainer}>
                  {isOwn ? (
                    <OwnMessage
                      item={item}
                      onReply={onReply}
                      isGrouped={isGrouped}
                      showActions={showActions}
                      setShowActions={setShowActions}
                      showPicker={showPicker}
                      setShowPicker={setShowPicker}
                    />
                  ) : (
                    <OtherMessage
                      item={item}
                      onReply={onReply}
                      isGrouped={isGrouped}
                      showActions={showActions}
                      setShowActions={setShowActions}
                      showPicker={showPicker}
                      setShowPicker={setShowPicker}
                    />
                  )}
                </View>
              </TouchableWithoutFeedback>
            </BlurView>
          </TouchableWithoutFeedback>
        </Modal>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  blurContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  messageContainer: {
    width: "100%",
    paddingHorizontal: 20,
  },
});

export default ChatMessage;

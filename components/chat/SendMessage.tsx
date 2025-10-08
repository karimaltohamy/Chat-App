import { Colors, GlassStyles } from "@/constants/colors";
import { MessageBody, sendMessage, uploadImage } from "@/supabaseClient";
import { Message } from "@/utils/types";
import { useUser } from "@clerk/clerk-expo";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "expo-router/build/hooks";
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from "react";
import { Alert, Pressable, TextInput, View } from "react-native";
import { IconSymbol } from "../IconSymbol";
import ReplyPreview from "./ReplyPreview";

interface SendMessageProps {
  onMessageSent?: () => void;
  replyTo?: Message | null;
  onCancelReply?: () => void;
}

const SendMessage = ({ onMessageSent, replyTo, onCancelReply }: SendMessageProps) => {
  const [params] = useSearchParams();
  const { user } = useUser();
  const [message, setMessage] = useState("");
  const queryClient = useQueryClient();

  const { mutate: sendMessageMutation, isPending: isLoading } = useMutation({
    mutationFn: async (message: MessageBody) => {
      return await sendMessage(message);
    },
    onSuccess: () => {
      setMessage("");
      onCancelReply?.();
      queryClient.invalidateQueries({ queryKey: ["messages"] });
      onMessageSent?.();
      console.log("message sent");
    },
    onError: (error) => {
      console.log("error", error);
    },
  });

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Camera roll permissions are required!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      await handleImageUpload(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Camera permissions are required!');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      await handleImageUpload(result.assets[0].uri);
    }
  };

  const handleImageUpload = async (uri: string) => {
    try {
      const fileName = `image_${Date.now()}.jpg`;
      const imageUrl = await uploadImage(uri, fileName);
      
      sendMessageMutation({
        content: "📷 Image",
        senderId: user?.id || "",
        senderName: user?.fullName || "",
        senderPhoto: user?.imageUrl || "",
        chatRoomId: params[1],
        imageUrl,
        messageType: 'image',
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to upload image');
      console.error('Image upload error:', error);
    }
  };

  const showImageOptions = () => {
    Alert.alert(
      'Select Image',
      'Choose how you want to select an image',
      [
        { text: 'Camera', onPress: takePhoto },
        { text: 'Gallery', onPress: pickImage },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  return (
    <View>
      {/* Reply Preview */}
      {replyTo && (
        <ReplyPreview
          senderName={replyTo.senderName}
          content={replyTo.content}
          onClose={() => onCancelReply?.()}
        />
      )}

      <View
        style={{
          borderWidth: 1,
          borderColor: Colors.border.light,
          borderRadius: 28,
          padding: 18,
          flexDirection: "row",
          alignItems: "flex-end",
          gap: 12,
          margin: 12,
          backgroundColor: Colors.glass.secondary,
          ...GlassStyles.shadow,
        }}
      >
      <Pressable
        onPress={showImageOptions}
        style={{
          backgroundColor: Colors.glass.dark,
          borderRadius: 22,
          width: 44,
          height: 44,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <IconSymbol
          name="camera"
          color={Colors.text.muted}
          size={20}
        />
      </Pressable>
      
      <TextInput
        placeholder="Type a message..."
        placeholderTextColor={Colors.text.muted}
        style={{
          flex: 1,
          fontSize: 16,
          color: Colors.text.primary,
          borderRadius: 20,
          maxHeight: 100,
          lineHeight: 22,
        }}
        onChangeText={(text) => setMessage(text)}
        value={message}
        multiline
      />
      
      <Pressable
        onPress={() => {
          sendMessageMutation({
            content: message,
            senderId: user?.id || "",
            senderName: user?.fullName || "",
            senderPhoto: user?.imageUrl || "",
            chatRoomId: params[1],
            messageType: 'text',
            replyToId: replyTo?.$id || replyTo?.id,
            replyToContent: replyTo?.content,
            replyToSenderName: replyTo?.senderName,
          });
        }}
        disabled={isLoading || !message.trim()}
        style={{
          backgroundColor: message.trim() ? Colors.primary : Colors.glass.dark,
          borderRadius: 22,
          width: 44,
          height: 44,
          justifyContent: "center",
          alignItems: "center",
          ...GlassStyles.glowShadow,
          opacity: message.trim() ? 1 : 0.5,
        }}
      >
        <IconSymbol
          name="paperplane"
          color={message.trim() ? Colors.text.primary : Colors.text.muted}
          size={20}
        />
      </Pressable>
    </View>
    </View>
  );
};

export default SendMessage;

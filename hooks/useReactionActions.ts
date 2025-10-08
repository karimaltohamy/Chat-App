import {
  addReaction,
  getMessageReactions,
  removeReaction,
} from "@/supabaseClient";
import { MessageReaction } from "@/utils/types";
import { useUser } from "@clerk/clerk-expo";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useMessageReactions = (messageId: string) => {
  const { data: reactions = [], isLoading } = useQuery({
    queryKey: ["reactions", messageId],
    queryFn: () => getMessageReactions(messageId),
    enabled: !!messageId,
  });

  return { reactions, isLoading };
};

export const useReactionActions = (messageId: string) => {
  const { user } = useUser();
  const queryClient = useQueryClient();

  const addReactionMutation = useMutation({
    mutationFn: async (emoji: string) => {
      if (!user) throw new Error("User not authenticated");
      return addReaction(messageId, user.id, user.fullName || "Unknown", emoji);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reactions", messageId] });
    },
    onError: (error) => {
      console.error("Failed to add reaction:", error);
    },
  });

  const removeReactionMutation = useMutation({
    mutationFn: async (reactionId: string) => {
      return removeReaction(reactionId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reactions", messageId] });
    },
    onError: (error) => {
      console.error("Failed to remove reaction:", error);
    },
  });

  const handleToggleReaction = async (
    emoji: string,
    reactions: MessageReaction[]
  ) => {
    if (!user) return;

    const existingReaction = reactions.find(
      (r) => r.userId === user.id && r.emoji === emoji
    );

    if (existingReaction) {
      await removeReactionMutation.mutateAsync(existingReaction.id);
    } else {
      await addReactionMutation.mutateAsync(emoji);
    }
  };

  return {
    handleToggleReaction,
    addReactionMutation,
    isLoading:
      addReactionMutation.isPending || removeReactionMutation.isPending,
  };
};

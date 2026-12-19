import { useMutation } from "@tanstack/react-query";
import apiClient from "../lib/axios";
import { useAuth } from "../context/AuthContext";

export const useBecomeProvider = () => {
  const { updateUser } = useAuth();

  return useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post("/auth/become-provider");
      return data;
    },
    onSuccess: updateUser,
  });
};

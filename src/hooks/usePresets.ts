import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  presetClient,
  type CreatePresetRequest,
  type UpdatePresetRequest,
} from "../lib/presetClient";

const PRESETS_QUERY_KEY = ["presets"];

export function usePresets() {
  return useQuery({
    queryKey: PRESETS_QUERY_KEY,
    queryFn: () => presetClient.list(),
    staleTime: 1000 * 60 * 5,
  });
}

export function usePreset(id: string) {
  return useQuery({
    queryKey: [...PRESETS_QUERY_KEY, id],
    queryFn: () => presetClient.get(id),
    enabled: !!id,
  });
}

export function useCreatePreset() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePresetRequest) => presetClient.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRESETS_QUERY_KEY });
    },
  });
}

export function useUpdatePreset() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePresetRequest }) =>
      presetClient.update(id, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: PRESETS_QUERY_KEY });

      const previousPresets = queryClient.getQueryData(PRESETS_QUERY_KEY);

      queryClient.setQueryData(PRESETS_QUERY_KEY, (old: any) => {
        if (!old) return old;
        return old.map((preset: any) =>
          preset.id === id ? { ...preset, ...data } : preset
        );
      });

      return { previousPresets };
    },
    onError: (err, variables, context) => {
      if (context?.previousPresets) {
        queryClient.setQueryData(PRESETS_QUERY_KEY, context.previousPresets);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: PRESETS_QUERY_KEY });
    },
  });
}

export function useDeletePreset() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => presetClient.delete(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: PRESETS_QUERY_KEY });

      const previousPresets = queryClient.getQueryData(PRESETS_QUERY_KEY);

      queryClient.setQueryData(PRESETS_QUERY_KEY, (old: any) => {
        if (!old) return old;
        return old.filter((preset: any) => preset.id !== id);
      });

      return { previousPresets };
    },
    onError: (err, variables, context) => {
      if (context?.previousPresets) {
        queryClient.setQueryData(PRESETS_QUERY_KEY, context.previousPresets);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: PRESETS_QUERY_KEY });
    },
  });
}

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { createItem, deleteItem, listItems, updateItem } from "../api/items";
import type { ItemInput } from "../api/types";

const itemsKey = ["items"] as const;

export function useItems(page: number) {
  return useQuery({
    queryKey: [...itemsKey, page],
    queryFn: ({ signal }) => listItems(page, signal),
    // Keep showing the current page while the next one loads.
    placeholderData: keepPreviousData,
  });
}

function useInvalidateItems() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: itemsKey });
}

export function useCreateItem() {
  const invalidate = useInvalidateItems();
  return useMutation({ mutationFn: createItem, onSuccess: invalidate });
}

export function useUpdateItem() {
  const invalidate = useInvalidateItems();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: ItemInput }) => updateItem(id, input),
    onSuccess: invalidate,
  });
}

export function useDeleteItem() {
  const invalidate = useInvalidateItems();
  return useMutation({ mutationFn: deleteItem, onSuccess: invalidate });
}

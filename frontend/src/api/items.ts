import { request } from "./client";
import type { Item, ItemInput, Page } from "./types";

export const ITEMS_PAGE_SIZE = 10;

export function listItems(page: number, signal?: AbortSignal): Promise<Page<Item>> {
  const params = new URLSearchParams({
    limit: String(ITEMS_PAGE_SIZE),
    offset: String((page - 1) * ITEMS_PAGE_SIZE),
  });
  return request<Page<Item>>(`/api/items?${params}`, { signal });
}

export function createItem(input: ItemInput): Promise<Item> {
  return request<Item>("/api/items", { method: "POST", json: input });
}

export function updateItem(id: number, input: Partial<ItemInput>): Promise<Item> {
  return request<Item>(`/api/items/${id}`, { method: "PATCH", json: input });
}

export function deleteItem(id: number): Promise<void> {
  return request<void>(`/api/items/${id}`, { method: "DELETE" });
}

import { useState } from "react";

import { errorMessage } from "../api/client";
import type { Item } from "../api/types";
import { useDeleteItem, useUpdateItem } from "../hooks/useItems";
import { ItemForm } from "./ItemForm";

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

export function ItemRow({ item }: { item: Item }) {
  const [mode, setMode] = useState<"view" | "edit" | "confirm-delete">("view");
  const update = useUpdateItem();
  const remove = useDeleteItem();

  if (mode === "edit") {
    return (
      <li className="item">
        <ItemForm
          initial={{ title: item.title, description: item.description ?? "" }}
          submitLabel="Save"
          isSubmitting={update.isPending}
          serverError={update.error ? errorMessage(update.error) : undefined}
          onSubmit={async (input) => {
            try {
              await update.mutateAsync({ id: item.id, input });
              setMode("view");
            } catch {
              // The error is shown from update.error.
            }
          }}
          onCancel={() => {
            update.reset();
            setMode("view");
          }}
        />
      </li>
    );
  }

  return (
    <li className="item">
      <div className="item-body">
        <h3 className="item-title">{item.title}</h3>
        {item.description && <p className="item-description">{item.description}</p>}
        <p className="item-meta">
          Updated{" "}
          <time dateTime={item.updated_at}>{dateFormat.format(new Date(item.updated_at))}</time>
        </p>
        {remove.error && (
          <p className="form-error" role="alert">
            {errorMessage(remove.error)}
          </p>
        )}
      </div>
      <div className="row item-actions">
        {mode === "confirm-delete" ? (
          <>
            <button
              type="button"
              className="btn btn-danger"
              disabled={remove.isPending}
              onClick={() => remove.mutate(item.id)}
            >
              {remove.isPending ? "Deleting..." : "Confirm delete"}
            </button>
            <button type="button" className="btn" onClick={() => setMode("view")}>
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="btn"
              onClick={() => setMode("edit")}
              aria-label={`Edit ${item.title}`}
            >
              Edit
            </button>
            <button
              type="button"
              className="btn btn-ghost-danger"
              onClick={() => setMode("confirm-delete")}
              aria-label={`Delete ${item.title}`}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </li>
  );
}

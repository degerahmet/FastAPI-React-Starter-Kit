import { useEffect } from "react";
import { useSearchParams } from "react-router";

import { errorMessage } from "../api/client";
import { ITEMS_PAGE_SIZE } from "../api/items";
import { ItemForm } from "../components/ItemForm";
import { ItemRow } from "../components/ItemRow";
import { Pagination } from "../components/Pagination";
import { EmptyState, ErrorMessage, Loading } from "../components/Status";
import { useCreateItem, useItems } from "../hooks/useItems";

export function ItemsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const items = useItems(page);
  const create = useCreateItem();

  const total = items.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / ITEMS_PAGE_SIZE));

  function setPage(next: number) {
    setSearchParams(next === 1 ? {} : { page: String(next) });
  }

  // After deleting the last item on a page, step back to a page that has items.
  useEffect(() => {
    if (items.data && page > totalPages) {
      setSearchParams(totalPages === 1 ? {} : { page: String(totalPages) }, { replace: true });
    }
  }, [items.data, page, totalPages, setSearchParams]);

  return (
    <div className="stack-lg">
      <title>Items | FastAPI React Starter</title>
      <section className="card" aria-labelledby="new-item-heading">
        <h1 id="new-item-heading">New item</h1>
        <ItemForm
          submitLabel="Add item"
          isSubmitting={create.isPending}
          serverError={create.error ? errorMessage(create.error) : undefined}
          onSubmit={async (input) => {
            try {
              await create.mutateAsync(input);
              setPage(1);
              return "reset";
            } catch {
              // The error is shown from create.error.
            }
          }}
        />
      </section>

      <section className="card" aria-labelledby="items-heading" aria-busy={items.isFetching}>
        <div className="row row-between">
          <h2 id="items-heading">Your items</h2>
          {items.data && <span className="muted">{total} total</span>}
        </div>
        {items.isPending ? (
          <Loading label="Loading items" />
        ) : items.isError ? (
          <ErrorMessage message={errorMessage(items.error)} onRetry={items.refetch} />
        ) : items.data.items.length === 0 ? (
          <EmptyState title="No items yet">
            <p className="muted">Add your first item with the form above.</p>
          </EmptyState>
        ) : (
          <>
            <ul className="item-list">
              {items.data.items.map((item) => (
                <ItemRow key={item.id} item={item} />
              ))}
            </ul>
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </section>
    </div>
  );
}

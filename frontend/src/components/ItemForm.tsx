import type { ItemInput } from "../api/types";
import { type Errors, useForm } from "../hooks/useForm";
import { InputField, TextAreaField } from "./FormField";

const TITLE_MAX = 200;
const DESCRIPTION_MAX = 2000;

type ItemValues = { title: string; description: string };

function validate(values: ItemValues): Errors<ItemValues> {
  const errors: Errors<ItemValues> = {};
  if (!values.title.trim()) errors.title = "Title is required.";
  else if (values.title.length > TITLE_MAX) errors.title = `Keep it under ${TITLE_MAX} characters.`;
  if (values.description.length > DESCRIPTION_MAX) {
    errors.description = `Keep it under ${DESCRIPTION_MAX} characters.`;
  }
  return errors;
}

interface ItemFormProps {
  initial?: ItemValues;
  submitLabel: string;
  isSubmitting: boolean;
  serverError?: string;
  /** Resolve to clear the form (used after creating), or return nothing to keep it. */
  onSubmit: (input: ItemInput) => Promise<"reset" | void>;
  onCancel?: () => void;
}

export function ItemForm({
  initial = { title: "", description: "" },
  submitLabel,
  isSubmitting,
  serverError,
  onSubmit,
  onCancel,
}: ItemFormProps) {
  const form = useForm(initial, validate);

  const submit = form.handleSubmit(async (values) => {
    const description = values.description.trim();
    const result = await onSubmit({ title: values.title.trim(), description: description || null });
    if (result === "reset") form.reset();
  });

  return (
    <form className="stack" onSubmit={submit} noValidate>
      <InputField label="Title" maxLength={TITLE_MAX} required {...form.field("title")} />
      <TextAreaField
        label="Description"
        hint="Optional"
        rows={3}
        maxLength={DESCRIPTION_MAX}
        {...form.field("description")}
      />
      {serverError && (
        <p className="form-error" role="alert">
          {serverError}
        </p>
      )}
      <div className="row">
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

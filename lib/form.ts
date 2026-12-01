/** Read only the fields expected by a server action. */
export function readFormFields<T extends string>(formData: FormData, fields: readonly T[]) {
  return Object.fromEntries(fields.map((field) => [field, formData.get(field)])) as Record<
    T,
    FormDataEntryValue | null
  >;
}

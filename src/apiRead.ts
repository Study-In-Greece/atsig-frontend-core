/**
 * A schema of the OpenAPI as the API sends it. FastAPI writes every field of a response,
 * also those with a default (no `response_model_exclude_*` in the APIs), but the OpenAPI
 * marks some optional: here every field is present, at every depth. A `null` stays.
 * For the types of a response only; a request keeps the optional fields of its schema.
 */
export type ApiRead<T> = T extends readonly (infer U)[]
  ? ApiRead<U>[]
  : T extends object
    ? { [K in keyof T]-?: ApiRead<Exclude<T[K], undefined>> }
    : T

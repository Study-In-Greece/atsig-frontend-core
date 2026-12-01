// The type of a .vue file for tsc (vue-tsc reads the real one when it builds the types)
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<object, object, unknown>
  export default component
}

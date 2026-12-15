declare module 'react' {
  const React: any;
  export default React;
  export const createElement: any;
  export const useState: any;
  export const useEffect: any;
  export const useMemo: any;
}
declare module '*.css';
declare namespace JSX {
  interface IntrinsicElements { [element: string]: any; }
}
declare namespace React { type ReactNode = any; }

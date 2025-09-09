export interface JSXElement {
  type: string | Function;
  props: Record<string, any>;
  children: (JSXElement | string | number | null | undefined)[];
}

export function jsx(
  type: string | Function,
  props: Record<string, any> | null,
  ...children: any[]
): JSXElement {
  return {
    type,
    props: props || {},
    children: children.flat(Infinity).filter((child) => child != null),
  };
}

export function jsxs(
  type: string | Function,
  props: Record<string, any> | null,
): JSXElement {
  const { children, ...restProps } = props || {};
  return jsx(type, restProps, children);
}

export function Fragment(props: { children?: any }): JSXElement {
  return jsx("", {}, props.children);
}

export { jsx as jsxDEV };

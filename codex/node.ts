export type Props = Record<string, unknown>
export type Node = string | { type: string; props?: Props; children: Node[] }

export const text = (props: Props, ...children: Node[]): Node => ({
  type: 'text',
  props,
  children,
})

export const countNodes = (node: Node): number =>
  typeof node === 'string'
    ? 1
    : node.children.reduce((sum, child) => sum + countNodes(child), 1)

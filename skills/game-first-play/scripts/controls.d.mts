/** The portion of the page API used by this probe. */
interface TestPage {
  evaluate<Result, Arg>(fn: (arg: Arg) => Result, arg: Arg): Promise<Awaited<Result>>
}

export interface ControlState {
  name: string
  matches: number
  focused?: boolean
  hasBox?: boolean
  inFrame?: boolean
  centerReceivesPointer?: boolean
  hiddenByStyle?: boolean
  disabled?: boolean
  pressed?: boolean | null
  width?: number
  height?: number
}

export function inspectControls(page: TestPage, selectors: Record<string, string>): Promise<{
  focus: string
  controls: ControlState[]
}>

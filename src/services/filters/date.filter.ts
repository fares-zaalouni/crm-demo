export type DateFilter = {
  equals?: Date
  before?: Date
  after?: Date
  between?: {
    from: Date
    to: Date
  }
}

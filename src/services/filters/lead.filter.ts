import { StringFilter } from './string.filter'
import { DateFilter } from './date.filter'
import { LeadStatus } from 'src/domain/lead/leadStatus.enum'

export type LeadFilter = {
  id?: StringFilter
  name?: StringFilter
  email?: StringFilter
  status?: LeadStatus | LeadStatus[]
  createdAt?: DateFilter
  updatedAt?: DateFilter
}

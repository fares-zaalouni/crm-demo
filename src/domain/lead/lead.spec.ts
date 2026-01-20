import { Lead } from './lead';
import { LeadStatus } from './leadStatus.enum';

describe('Lead Domain', () => {
  it('should create a new lead with status NEW', () => {
    const lead = Lead.create('John Doe', 'john@example.com');
    expect(lead.getStatus()).toBe(LeadStatus.NEW);
    expect(lead.getName()).toBe('John Doe');
    expect(lead.getEmail()).toBe('john@example.com');
  });

  it('should transition to a valid status', () => {
    const lead = Lead.create('Jane', 'jane@example.com');
    lead.transitionTo(LeadStatus.CONTACTED);
    expect(lead.getStatus()).toBe(LeadStatus.CONTACTED);
  });

  it('should throw if transition is invalid', () => {
    const lead = Lead.create('Jane', 'jane@example.com');
    expect(() => lead.transitionTo(LeadStatus.WON)).toThrow();
  });
});

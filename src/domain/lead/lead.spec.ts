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

  it('should allow NEW -> CONTACTED', () => {
  const lead = Lead.create('John', 'john@test.com');

  lead.transitionTo(LeadStatus.CONTACTED);

  expect(lead.getStatus()).toBe(LeadStatus.CONTACTED);
});

it('should allow CONTACTED -> QUALIFIED', () => {
  const lead = Lead.create('John', 'john@test.com');

  lead.transitionTo(LeadStatus.CONTACTED);
  lead.transitionTo(LeadStatus.QUALIFIED);

  expect(lead.getStatus()).toBe(LeadStatus.QUALIFIED);
});

it('should allow QUALIFIED -> WON', () => {
  const lead = Lead.create('John', 'john@test.com');

  lead.transitionTo(LeadStatus.CONTACTED);
  lead.transitionTo(LeadStatus.QUALIFIED);
  lead.transitionTo(LeadStatus.WON);

  expect(lead.getStatus()).toBe(LeadStatus.WON);
});
it('should not allow transitions after WON', () => {
  const lead = Lead.create('John', 'john@test.com');

  lead.transitionTo(LeadStatus.CONTACTED);
  lead.transitionTo(LeadStatus.QUALIFIED);
  lead.transitionTo(LeadStatus.WON);

  expect(() =>
    lead.transitionTo(LeadStatus.LOST),
  ).toThrow();
});

});

import { LeadSnapshot } from "./leadSnapshot";
import { LeadStatus } from "./leadStatus.enum";
import { LeadTransitions } from "./leadStatusTransitions";


export class Lead {
    private id: string | undefined;
    private name: string;
    private email: string;
    private createdAt: Date;
    private updatedAt: Date;
    private status: LeadStatus;

    public getId(): string | undefined {
        return this.id;
    }

    public getName(): string {
        return this.name;
    }

    public getEmail(): string {
        return this.email;
    }

    public getStatus(): LeadStatus {
        return this.status;
    }

    public getCreatedAt(): Date {
        return this.createdAt;
    }

    public getUpdatedAt(): Date {
        return this.updatedAt;
    }

    private constructor(
        id: string | undefined,
        name: string,
        email: string,
        createdAt: Date,
        updatedAt: Date,
        status: LeadStatus,
    ) {
        this.id = id
        this.name = name;
        this.email = email;
        this.createdAt = createdAt
        this.updatedAt = updatedAt
        this.status = status
    }

    public static create(name: string, email: string) {
        return new Lead(
            undefined,
            name,
            email,
            new Date(),
            new Date(),
            LeadStatus.NEW
        )
    }

    public static rehydrate(prop: LeadSnapshot) {
        return new Lead(
            prop.id,
            prop.name,
            prop.email,
            prop.createdAt,
            prop.updatedAt,
            prop.status
        )
    }

    public transitionTo(next: LeadStatus): void {
        const allowed = LeadTransitions[this.status];

        if (!allowed.includes(next)) {
            throw new Error(
                `Invalid transition from ${this.status} to ${next}`
            );
        }

        this.status = next;
        this.updatedAt = new Date();
    }

}
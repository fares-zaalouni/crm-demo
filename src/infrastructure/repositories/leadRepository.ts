import { Injectable } from "@nestjs/common";
import { StringFilter } from "generated/prisma/commonInputTypes";
import { Lead } from "src/domain/lead/lead";
import { LeadStatus } from "src/domain/lead/leadStatus.enum";
import { PrismaService } from "src/infrastructure/prisma/prisma.service";
import { DateFilter } from "src/services/filters/date.filter";
import { LeadFilter } from "src/services/filters/lead.filter";

@Injectable()
export class LeadRepository {
    constructor(private readonly prisma: PrismaService) { }

    async create(name: string, email: string): Promise<Lead> {
        const data = await this.prisma.lead.create({
            data: { email, name, status: LeadStatus.NEW },
        });

        return Lead.rehydrate({
            id: data.id,
            name: data.name,
            email: data.email,
            status: this.mapPrismaStatusToDomain(data.status),
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
        });
    }

    async save(lead: Lead): Promise<Lead> {
        if (!lead.getId()) {
            // Insert new lead
            const created = await this.prisma.lead.create({
                data: {
                    name: lead.getName(),
                    email: lead.getEmail(),
                    status: lead.getStatus(),
                    createdAt: lead.getCreatedAt(),
                    updatedAt: lead.getUpdatedAt(),
                },
            })
            return Lead.rehydrate({
                id: created.id,
                name: created.name,
                email: created.email,
                status: this.mapPrismaStatusToDomain(created.status),
                createdAt: created.createdAt,
                updatedAt: created.updatedAt,
            })
        } else {
            // Update existing lead
            const updated = await this.prisma.lead.update({
                where: { id: lead.getId() },
                data: {
                    status: lead.getStatus(),
                    updatedAt: lead.getUpdatedAt(),
                },
            })
            return Lead.rehydrate({
                id: updated.id,
                name: updated.name,
                email: updated.email,
                status: this.mapPrismaStatusToDomain(updated.status),
                createdAt: updated.createdAt,
                updatedAt: updated.updatedAt,
            })
        }
    }

    async find(leadFilter?: LeadFilter): Promise<Lead[]> {
        const data = await this.prisma.lead.findMany({
            where: this.toPrismaWhere(leadFilter),
        });

        return data.map((d) => Lead.rehydrate(
            {
                id: d.id,
                name: d.name,
                email: d.email,
                status: this.mapPrismaStatusToDomain(d.status),
                createdAt: d.createdAt,
                updatedAt: d.updatedAt,
            }
        ));
    }

    async findById(id: string): Promise<Lead | null> {
        const data = await this.prisma.lead.findUnique({ where: { id } });
        if (!data) return null;

        return Lead.rehydrate({
            id: data.id,
            name: data.name,
            email: data.email,
            status: this.mapPrismaStatusToDomain(data.status),
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
        });
    }

    /// FILTERS
    private toPrismaWhere(filter?: LeadFilter) {
        if (!filter) return {};

        return {
            id: this.mapString(filter.id),
            name: this.mapString(filter.name),
            email: this.mapString(filter.email),
            status: this.mapStatus(filter.status),
            createdAt: this.mapDate(filter.createdAt),
            updatedAt: this.mapDate(filter.updatedAt),
        };
    }

    private mapString(filter?: StringFilter) {
        if (!filter) return undefined;

        return {
            equals: filter.equals,
            contains: filter.contains,
            startsWith: filter.startsWith,
            endsWith: filter.endsWith,
        };
    }

    private mapDate(filter?: DateFilter) {
        if (!filter) return undefined;

        if (filter.between) {
            return {
                gte: filter.between.from,
                lte: filter.between.to,
            };
        }

        return {
            equals: filter.equals,
            lt: filter.before,
            gt: filter.after,
        };
    }

    private mapStatus(status?: LeadFilter['status']) {
        if (!status) return undefined;

        if (Array.isArray(status)) {
            return { in: status };
        }

        return { equals: status };
    }

    /// Mapper
    private mapPrismaStatusToDomain(status: import('generated/prisma/enums').LeadStatus): LeadStatus {
        switch (status) {
            case 'NEW': return LeadStatus.NEW;
            case 'CONTACTED': return LeadStatus.CONTACTED;
            case 'QUALIFIED': return LeadStatus.QUALIFIED;
            case 'LOST': return LeadStatus.LOST;
            case 'WON': return LeadStatus.WON;
            default:
                throw new Error(`Unknown status from DB: ${status}`);
        }
    }

}

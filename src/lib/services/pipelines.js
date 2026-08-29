"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listPipelines = listPipelines;
exports.getPipelineWithStages = getPipelineWithStages;
exports.createPipeline = createPipeline;
exports.deletePipelineStage = deletePipelineStage;
exports.deletePipeline = deletePipeline;
const db_1 = require("../db");
async function listPipelines(tenantId) {
    return db_1.prisma.pipeline.findMany({
        where: { tenantId },
        include: {
            stages: {
                orderBy: { position: 'asc' },
            },
            _count: {
                select: { opportunities: true },
            },
        },
        orderBy: { createdAt: 'asc' },
    });
}
async function getPipelineWithStages(tenantId, pipelineId) {
    return db_1.prisma.pipeline.findFirst({
        where: { id: pipelineId, tenantId },
        include: {
            stages: {
                orderBy: { position: 'asc' },
                include: {
                    _count: {
                        select: { opportunities: true },
                    },
                },
            },
        },
    });
}
async function createPipeline(tenantId, data) {
    const defaultStages = data.stages && data.stages.length > 0
        ? data.stages
        : ['New Lead', 'Contacted', 'Quoted', 'Booked', 'Completed'];
    return db_1.prisma.$transaction(async (tx) => {
        // If setting isDefault true, unset previous defaults
        if (data.isDefault) {
            await tx.pipeline.updateMany({
                where: { tenantId, isDefault: true },
                data: { isDefault: false },
            });
        }
        const pipeline = await tx.pipeline.create({
            data: {
                tenantId,
                name: data.name,
                isDefault: data.isDefault || false,
                stages: {
                    create: defaultStages.map((stageName, idx) => ({
                        tenantId,
                        name: stageName,
                        position: idx + 1,
                    })),
                },
            },
            include: { stages: { orderBy: { position: 'asc' } } },
        });
        return pipeline;
    });
}
async function deletePipelineStage(tenantId, stageId) {
    const stage = await db_1.prisma.pipelineStage.findFirst({
        where: { id: stageId, tenantId },
    });
    if (!stage)
        throw new Error('Stage not found or unauthorized');
    // SAFEGUARD: Check for associated opportunities
    const oppCount = await db_1.prisma.opportunity.count({
        where: { stageId },
    });
    if (oppCount > 0) {
        throw new Error(`Cannot delete stage "${stage.name}" because it contains ${oppCount} active opportunities. Please relocate them to another stage first.`);
    }
    return db_1.prisma.pipelineStage.delete({
        where: { id: stageId },
    });
}
async function deletePipeline(tenantId, pipelineId) {
    const pipeline = await db_1.prisma.pipeline.findFirst({
        where: { id: pipelineId, tenantId },
    });
    if (!pipeline)
        throw new Error('Pipeline not found or unauthorized');
    const oppCount = await db_1.prisma.opportunity.count({
        where: { pipelineId },
    });
    if (oppCount > 0) {
        throw new Error(`Cannot delete pipeline "${pipeline.name}" because it contains ${oppCount} opportunities. Please relocate or resolve them first.`);
    }
    return db_1.prisma.pipeline.delete({
        where: { id: pipelineId },
    });
}

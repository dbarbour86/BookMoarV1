import { prisma } from '../db';

export async function listPipelines(tenantId: string) {
  return prisma.pipeline.findMany({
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

export async function getPipelineWithStages(tenantId: string, pipelineId: string) {
  return prisma.pipeline.findFirst({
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

export async function createPipeline(tenantId: string, data: { name: string; isDefault?: boolean; stages?: string[] }) {
  const defaultStages = data.stages && data.stages.length > 0
    ? data.stages
    : ['New Lead', 'Contacted', 'Quoted', 'Booked', 'Completed'];

  return prisma.$transaction(async (tx) => {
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

export async function deletePipelineStage(tenantId: string, stageId: string) {
  const stage = await prisma.pipelineStage.findFirst({
    where: { id: stageId, tenantId },
  });

  if (!stage) throw new Error('Stage not found or unauthorized');

  // SAFEGUARD: Check for associated opportunities
  const oppCount = await prisma.opportunity.count({
    where: { stageId },
  });

  if (oppCount > 0) {
    throw new Error(`Cannot delete stage "${stage.name}" because it contains ${oppCount} active opportunities. Please relocate them to another stage first.`);
  }

  return prisma.pipelineStage.delete({
    where: { id: stageId },
  });
}

export async function deletePipeline(tenantId: string, pipelineId: string) {
  const pipeline = await prisma.pipeline.findFirst({
    where: { id: pipelineId, tenantId },
  });

  if (!pipeline) throw new Error('Pipeline not found or unauthorized');

  const oppCount = await prisma.opportunity.count({
    where: { pipelineId },
  });

  if (oppCount > 0) {
    throw new Error(`Cannot delete pipeline "${pipeline.name}" because it contains ${oppCount} opportunities. Please relocate or resolve them first.`);
  }

  return prisma.pipeline.delete({
    where: { id: pipelineId },
  });
}

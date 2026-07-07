"use client";

import React from "react";
import { getBootstrap, type BootstrapPayload } from "@/services/api";
import type {
  ActivityLogEntry,
  AdminMetrics,
  ComparisonResult,
  DashboardMetrics,
  Document,
  KnowledgeEdge,
  KnowledgeNode,
  ObservabilityTrace,
  QAQuery,
  Report,
  RetrievalMetrics,
  SearchResult,
  User,
  Workspace,
  PipelineStage,
} from "@/types";

type BootstrapState = {
  users: User[];
  workspaces: Workspace[];
  documents: Document[];
  activityLog: ActivityLogEntry[];
  qaQueries: QAQuery[];
  searchResults: SearchResult[];
  knowledgeNodes: KnowledgeNode[];
  knowledgeEdges: KnowledgeEdge[];
  reports: Report[];
  adminMetrics: AdminMetrics;
  retrievalMetrics: RetrievalMetrics;
  observabilityTraces: ObservabilityTrace[];
  latencyDistribution: BootstrapPayload["latencyDistribution"];
  queryVolumeData: BootstrapPayload["queryVolumeData"];
  embeddingCostData: BootstrapPayload["embeddingCostData"];
  comparisonResult: ComparisonResult;
  pipelineStages: Record<string, PipelineStage[]>;
  dashboardMetrics: DashboardMetrics;
};

const fallbackBootstrap: BootstrapState = {
  users: [],
  workspaces: [],
  documents: [],
  activityLog: [],
  qaQueries: [],
  searchResults: [],
  knowledgeNodes: [],
  knowledgeEdges: [],
  reports: [],
  adminMetrics: {
    activeUsers: 0,
    storageUsed: 0,
    storageLimit: 0,
    apiRequests: 0,
    embeddingCost: 0,
    queryVolume: 0,
  },
  retrievalMetrics: {
    precisionAtK: 0,
    recallAtK: 0,
    mrr: 0,
    avgLatency: 0,
  },
  observabilityTraces: [],
  latencyDistribution: [],
  queryVolumeData: [],
  embeddingCostData: [],
  comparisonResult: {
    documentA: {
      id: "",
      name: "",
      type: "md",
      size: 0,
      pages: 0,
      status: "pending",
      tags: [],
      workspaceId: "",
      uploadedBy: "",
      createdAt: "",
      updatedAt: "",
    },
    documentB: {
      id: "",
      name: "",
      type: "md",
      size: 0,
      pages: 0,
      status: "pending",
      tags: [],
      workspaceId: "",
      uploadedBy: "",
      createdAt: "",
      updatedAt: "",
    },
    similarityScore: 0,
    sharedTopics: [],
    uniqueToA: [],
    uniqueToB: [],
    contradictions: [],
    summary: "",
  },
  pipelineStages: {},
  dashboardMetrics: {
    totalDocuments: 0,
    processedDocuments: 0,
    pendingProcessing: 0,
    vectorChunks: 0,
    queriesThisMonth: 0,
    avgRetrievalAccuracy: 0,
  },
};

export function useBootstrapData() {
  const [data, setData] = React.useState<BootstrapState>(fallbackBootstrap);

  React.useEffect(() => {
    let active = true;

    getBootstrap()
      .then((payload) => {
        if (!active) return;
        setData({
          users: payload.users,
          workspaces: payload.workspaces,
          documents: payload.documents,
          activityLog: payload.activityLog,
          qaQueries: payload.qaQueries,
          searchResults: payload.searchResults,
          knowledgeNodes: payload.knowledgeNodes,
          knowledgeEdges: payload.knowledgeEdges,
          reports: payload.reports,
          adminMetrics: payload.adminMetrics,
          retrievalMetrics: payload.retrievalMetrics,
          observabilityTraces: payload.observabilityTraces,
          latencyDistribution: payload.latencyDistribution,
          queryVolumeData: payload.queryVolumeData,
          embeddingCostData: payload.embeddingCostData,
          comparisonResult: payload.comparisonResult,
          pipelineStages: payload.pipelineStages,
          dashboardMetrics: payload.documents.length ? {
            totalDocuments: payload.documents.length,
            processedDocuments: payload.documents.filter((doc) => doc.status === "indexed").length,
            pendingProcessing: payload.documents.filter((doc) => doc.status === "processing" || doc.status === "pending").length,
            vectorChunks: 12840,
            queriesThisMonth: 642,
            avgRetrievalAccuracy: 0.942,
          } : fallbackBootstrap.dashboardMetrics,
        });
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, []);

  return data;
}
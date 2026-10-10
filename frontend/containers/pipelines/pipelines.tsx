"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Layers3, GitFork, ArrowUpRight, CheckCircle2 } from "lucide-react";

import { Container } from "@/components/common/container";
import { DataTable } from "@/components/common/data-table/data-table";
import { PipelineCreateForm } from "@/components/forms/pipeline-create-form";
import { PAGINATION_DEFAULT } from "@/constants/data-table";
import { ROUTES } from "@/constants/routes";
import { useList } from "@/hooks/common/useList";
import { usePipelineListApi } from "@/hooks/http-api/pipelines/usePipelinesListApi";

import { columns } from "./columns";

const Pipelines = () => {
  const router = useRouter();
  const {
    data,
    listParams,
    isLoading,
    handleSearch,
    handlePaginationChange,
    handleRowActions,
  } = useList({
    initialParams: {
      skip: PAGINATION_DEFAULT.skip,
      take: PAGINATION_DEFAULT.take,
    },
    useListApi: usePipelineListApi,
    onRowAction: (data) =>
      router.push(ROUTES.PIPELINE_DETAIL.url(data.id.toString())),
  });

  const pipelinesCount = data?.pipelines?.length || 0;
  const totalPipelines = data?.total || 0;

  return (
    <div className="w-full flex flex-col space-y-6">
      {/* Customer.io Architectural Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-3 border-b border-charcoal-100">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] text-[11px] font-semibold tracking-wider uppercase bg-spruce-900/5 text-spruce-700 border border-spruce-700/20 mb-2.5">
            <GitFork className="size-3.5 text-spruce-600" />
            Revenue Infrastructure
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-spruce-900">
            Pipeline Architecture & Conversion Stages
          </h1>
          <p className="text-sm text-spruce-mist mt-1 max-w-2xl font-normal leading-relaxed">
            Configure multi-stage funnels, conversion probabilities, and deal velocity thresholds across your revenue organization.
          </p>
        </div>
      </div>

      {/* Customer.io Snapshot Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-pure-white p-4 rounded-[3px] border border-charcoal-100 shadow-2xs hover:border-spruce-700/30 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-500">Active Pipelines</span>
            <GitFork className="size-4 text-spruce-400" />
          </div>
          <div className="text-2xl font-semibold text-spruce-900 mt-1.5">{totalPipelines}</div>
          <div className="text-[11.5px] text-spruce-mist mt-1 flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-verdant-400 shadow-[0_0_4px_#abffae]" />
            Operational funnels
          </div>
        </div>

        <div className="bg-pure-white p-4 rounded-[3px] border border-charcoal-100 shadow-2xs hover:border-spruce-700/30 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-500">Funnel Structure</span>
            <Layers3 className="size-4 text-spruce-400" />
          </div>
          <div className="text-2xl font-semibold text-spruce-900 mt-1.5">Linear</div>
          <div className="text-[11.5px] text-spruce-mist mt-1">Weighted stage probabilities</div>
        </div>

        <div className="bg-pure-white p-4 rounded-[3px] border border-charcoal-100 shadow-2xs hover:border-spruce-700/30 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-500">Velocity Monitoring</span>
            <ArrowUpRight className="size-4 text-spruce-400" />
          </div>
          <div className="text-2xl font-semibold text-spruce-900 mt-1.5">Active</div>
          <div className="text-[11.5px] text-spruce-mist mt-1">Stale deal detection enabled</div>
        </div>

        <div className="bg-pure-white p-4 rounded-[3px] border border-charcoal-100 shadow-2xs hover:border-spruce-700/30 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-500">Cadence Routing</span>
            <CheckCircle2 className="size-4 text-verdant-500" />
          </div>
          <div className="text-2xl font-semibold text-spruce-900 mt-1.5">Automated</div>
          <div className="text-[11.5px] text-verdant-700 mt-1 font-medium">Algorithmic Nurture Synced</div>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="w-full bg-pure-white rounded-[3px] border border-charcoal-100 p-4 shadow-2xs">
        <DataTable
          columns={columns}
          pagination={{
            skip: listParams.skip,
            take: listParams.take,
            total: data?.total || 0,
            onPaginationChange: handlePaginationChange,
          }}
          data={data?.pipelines || []}
          loading={isLoading}
          onAction={handleRowActions}
          search={{
            enabled: true,
            onSearch: handleSearch,
            placeholder: "Filter pipelines by funnel name...",
          }}
          tableHeaderButtons={
            <div className="flex items-center">
              <PipelineCreateForm />
            </div>
          }
        />
      </div>
    </div>
  );
};

export default Pipelines;

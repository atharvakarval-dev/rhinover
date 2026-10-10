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
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-charcoal-100">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium tracking-wide uppercase bg-spruce-mist text-spruce-800 border border-spruce-200 mb-2">
            <GitFork className="w-3 h-3 text-spruce-700" />
            Revenue Infrastructure
          </div>
          <h1 className="text-3xl lg:text-4xl font-normal tracking-tight text-spruce-950 font-display">
            Pipeline <span className="text-[#863d1c]">Architecture</span> & Conversion <span className="text-[#123a88]">Stages</span>
          </h1>
          <p className="text-sm text-spruce-800/70 mt-1 max-w-2xl font-light leading-relaxed">
            Configure multi-stage funnels, conversion probabilities, and deal velocity thresholds across your revenue organization.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <PipelineCreateForm />
        </div>
      </div>

      {/* Customer.io Snapshot Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 transition-all duration-200 hover:shadow-[0_0_0_2px_#abffae]">
          <div className="text-[11px] uppercase tracking-wider font-medium text-spruce-600">Active Pipelines</div>
          <div className="text-2xl font-normal text-spruce-950 mt-1 font-display">{totalPipelines}</div>
          <div className="text-[11px] text-spruce-700 mt-1 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-verdant-500"></span>
            Operational funnels
          </div>
        </div>

        <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 transition-all duration-200 hover:shadow-[0_0_0_2px_#abffae]">
          <div className="text-[11px] uppercase tracking-wider font-medium text-spruce-600">Funnel Structure</div>
          <div className="text-2xl font-normal text-spruce-950 mt-1 font-display">Linear & Stage-gated</div>
          <div className="text-[11px] text-spruce-700 mt-1">Weighted probabilities</div>
        </div>

        <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 transition-all duration-200 hover:shadow-[0_0_0_2px_#abffae]">
          <div className="text-[11px] uppercase tracking-wider font-medium text-spruce-600">Velocity Monitoring</div>
          <div className="text-2xl font-normal text-spruce-950 mt-1 font-display">Active</div>
          <div className="text-[11px] text-spruce-700 mt-1">Stale deal detection enabled</div>
        </div>

        <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 transition-all duration-200 hover:shadow-[0_0_0_2px_#abffae]">
          <div className="text-[11px] uppercase tracking-wider font-medium text-spruce-600">Cadence Routing</div>
          <div className="text-2xl font-normal text-spruce-950 mt-1 font-display">Automated</div>
          <div className="text-[11px] text-verdant-700 mt-1 font-medium">Algorithmic Nurture Synced</div>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="w-full bg-pure-white rounded-[2px] border border-charcoal-100 p-4">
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
            <div className="flex">
              <PipelineCreateForm />
            </div>
          }
        />
      </div>
    </div>
  );
};

export default Pipelines;

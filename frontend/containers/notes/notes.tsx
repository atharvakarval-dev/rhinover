'use client';

import React from 'react';
import { FileText, BookOpen, Search } from 'lucide-react';

import { Container } from '@/components/common/container';
import { DataTable } from '@/components/common/data-table/data-table';
import { PAGINATION_DEFAULT } from '@/constants/data-table';
import { useList } from '@/hooks/common/useList';
import { useNotesListApi } from '@/hooks/http-api/notes/useNotesListApi';

import { columns } from './columns';

const Notes = () => {
    const {
      data,
      listParams,
      isLoading,
      handleSearch,
      handlePaginationChange,
      handleRowActions,
      handleUpdateSuccess,
      editItemId,
    } = useList({
        initialParams: { skip: PAGINATION_DEFAULT.skip, take: PAGINATION_DEFAULT.take },
        useListApi: useNotesListApi,
    });

    const totalNotes = isLoading && !data ? "…" : (data?.total ?? 0);

    return (
        <div className="w-full flex flex-col space-y-6">
            {/* Customer.io Architectural Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-charcoal-100">
                <div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium tracking-wide uppercase bg-spruce-mist text-spruce-800 border border-spruce-200 mb-2">
                        <FileText className="w-3 h-3 text-spruce-700" />
                        Intelligence Repository
                    </div>
                    <h1 className="text-3xl lg:text-4xl font-normal tracking-tight text-spruce-950 font-display">
                        Executive <span className="text-[#863d1c]">Notes</span> & Meeting <span className="text-[#123a88]">Journals</span>
                    </h1>
                    <p className="text-sm text-spruce-800/70 mt-1 max-w-2xl font-light leading-relaxed">
                        Internal conversation logs, stakeholder meeting minutes, account context memos, and decision timelines.
                    </p>
                </div>
            </div>

            {/* Customer.io Snapshot Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 transition-all duration-200 hover:shadow-[0_0_0_2px_#abffae]">
                    <div className="text-[11px] uppercase tracking-wider font-medium text-spruce-600">Total Entries</div>
                    <div className="text-2xl font-normal text-spruce-950 mt-1 font-display">{totalNotes}</div>
                    <div className="text-[11px] text-spruce-700 mt-1">Archived memos</div>
                </div>

                <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 transition-all duration-200 hover:shadow-[0_0_0_2px_#abffae]">
                    <div className="text-[11px] uppercase tracking-wider font-medium text-spruce-600">Cross-Entity Linkage</div>
                    <div className="text-2xl font-normal text-spruce-950 mt-1 font-display">Active</div>
                    <div className="text-[11px] text-spruce-700 mt-1">Deals, Contacts, & Companies</div>
                </div>

                <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 transition-all duration-200 hover:shadow-[0_0_0_2px_#abffae]">
                    <div className="text-[11px] uppercase tracking-wider font-medium text-spruce-600">Search Index</div>
                    <div className="text-2xl font-normal text-spruce-950 mt-1 font-display">Real-Time</div>
                    <div className="text-[11px] text-spruce-700 mt-1">Full body token search</div>
                </div>

                <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 transition-all duration-200 hover:shadow-[0_0_0_2px_#abffae]">
                    <div className="text-[11px] uppercase tracking-wider font-medium text-spruce-600">Privacy Scope</div>
                    <div className="text-2xl font-normal text-spruce-950 mt-1 font-display">Team Internal</div>
                    <div className="text-[11px] text-verdant-700 mt-1 font-medium">RBAC Protected</div>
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
                    data={data?.notes || []}
                    loading={isLoading}
                    onAction={handleRowActions}
                    search={{
                        enabled: true,
                        onSearch: handleSearch,
                        placeholder: 'Search notes by keyword or title...',
                    }}
                    tableHeaderButtons={<div />}
                />
            </div>
        </div>
    );
};

export default Notes;

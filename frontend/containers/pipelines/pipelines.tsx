'use client';

import React from 'react';

import { useRouter } from 'next/navigation';

import { Container } from '@/components/common/container';
import { DataTable } from '@/components/common/data-table/data-table';
import { PipelineCreateForm } from '@/components/forms/pipeline-create-form';
import { PAGINATION_DEFAULT } from '@/constants/data-table';
import { ROUTES } from '@/constants/routes';
import { useList } from '@/hooks/common/useList';
import { usePipelineListApi } from '@/hooks/http-api/pipelines/usePipelinesListApi';

import { columns } from './columns';

const filters: any = [
  {
    label: 'Job Title',
    type: 'select',
    options: [
        {
        label: 'Software Engineer',
        value: 1
        },
        {
        label: 'Engineering Head',
        value: 2
        },
        {
        label: 'Senior QA',
        value: 3
        },
    ],
    name: 'job_title',
    props: {
      placeholder: 'Select job title'
    }
  },
]

const Pipelines = () => {
    const router = useRouter();
    const { data, listParams, isLoading, handleSearch, handlePaginationChange, handleRowActions } = useList({
        initialParams: { skip: PAGINATION_DEFAULT.skip, take: PAGINATION_DEFAULT.take },
        useListApi: usePipelineListApi,
        onRowAction: (data) => router.push(ROUTES.PIPELINE_DETAIL.url(data.id.toString()))
    });

    return (
        <Container className="w-full h-full">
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
                    placeholder: 'Search pipeline by name',
                }}
                tableHeaderButtons={
                    <div className="flex">
                        <PipelineCreateForm />
                        {/* <FilterDrawer
                            filters={filters}
                            onApply={handleFilterApply}
                        /> */}
                    </div>
                }
            />
        </Container>
    );
}

export default Pipelines;

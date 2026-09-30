'use client';

import React from 'react';
import { DataTable } from '@/components/common/data-table/data-table';
import { columns } from './columns';
import { Container } from '@/components/common/container';
import { CompanyForm } from '@/components/forms/company-form';
import { useList } from '@/hooks/common/useList';
import { useRouter } from 'next/navigation';
import { ROUTES } from '@/constants/routes';
import { ROW_ACTIONS } from '@/constants/data-table';
import { useCompaniesListApi } from '@/hooks/http-api/companies/useCompanyListApi';
import { PAGINATION_DEFAULT } from '@/constants/data-table';

const Companies = () => {
    const router = useRouter();
    const { data, listParams, isLoading, handleSearch, handlePaginationChange, handleRowActions, handleUpdateSuccess, editItemId } = useList({
        initialParams: { skip: PAGINATION_DEFAULT.skip, take: PAGINATION_DEFAULT.take }, 
        useListApi: useCompaniesListApi,
        onRowAction: (data, action) => {
            if (action === ROW_ACTIONS.VIEW) {
                router.push(ROUTES.COMPANY_DETAIL.url(data.id.toString()));
            }
        }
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
                data={data?.companies || []}
                loading={isLoading}
                onAction={handleRowActions}
                search={{
                    enabled: true,
                    onSearch: handleSearch,
                    placeholder: 'Search company by name',
                }}
                tableHeaderButtons={
                    <div className="flex">
                        <CompanyForm id={editItemId} onClose={handleUpdateSuccess} />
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

export default Companies;

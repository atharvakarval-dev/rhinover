'use client';

import React from 'react';

import { useRouter } from 'next/navigation';

import { Container } from '@/components/common/container';
import { DataTable } from '@/components/common/data-table/data-table';
import { CompanyForm } from '@/components/forms/company-form';
import { ROW_ACTIONS , PAGINATION_DEFAULT } from '@/constants/data-table';
import { ROUTES } from '@/constants/routes';
import { useList } from '@/hooks/common/useList';
import { useCompanyArchiveApi } from '@/hooks/http-api/companies/useCompanyArchiveApi';
import { useCompaniesListApi } from '@/hooks/http-api/companies/useCompanyListApi';

import { columns } from './columns';

const Companies = () => {
    const router = useRouter();
    const { mutate: archiveCompany } = useCompanyArchiveApi();
    const { data, listParams, isLoading, handleSearch, handlePaginationChange, handleRowActions, handleUpdateSuccess, editItemId } = useList({
        initialParams: { skip: PAGINATION_DEFAULT.skip, take: PAGINATION_DEFAULT.take },
        useListApi: useCompaniesListApi,
        onRowAction: (data, action) => {
            if (action === ROW_ACTIONS.VIEW) {
                router.push(ROUTES.COMPANY_DETAIL.url(data.id.toString()));
                return true;
            }
            if (action === ROW_ACTIONS.DELETE) {
                archiveCompany(data.id);
                return true;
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

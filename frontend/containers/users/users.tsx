'use client';

import React from 'react';

import { Container } from '@/components/common/container';
import { DataTable } from '@/components/common/data-table/data-table';
import { UserForm } from '@/components/forms/user-form';
import { PAGINATION_DEFAULT } from '@/constants/data-table';
import { useList } from '@/hooks/common/useList';
import { useUsersListApi } from '@/hooks/http-api/users/useUserListApi';

import { columns } from './columns';

const Users = () => {
    const { data, listParams, isLoading, handleSearch, handlePaginationChange, handleRowActions, handleUpdateSuccess, editItemId } = useList({
        initialParams: { skip: PAGINATION_DEFAULT.skip, take: PAGINATION_DEFAULT.take },
        useListApi: useUsersListApi,
    })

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
                data={data?.users || []}
                loading={isLoading}
                onAction={handleRowActions}
                search={{
                    enabled: true,
                    onSearch: handleSearch,
                    placeholder: 'Search user by name, email, phone number',
                }}
                tableHeaderButtons={
                    <div className="flex">
                        <UserForm id={editItemId} onClose={handleUpdateSuccess} />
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

export default Users;

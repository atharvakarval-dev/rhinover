import { Column, Entity, Index, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import type { RoleAccess } from '../role-policy';

@Entity('workspace_roles')
@Index('uq_workspace_role_org_id', ['organizationId', 'id'], { unique: true })
export class WorkspaceRole {
  @PrimaryGeneratedColumn() id: number;
  @Column({ name: 'organization_id' }) organizationId: number;
  @Column({ length: 80 }) name: string;
  @Column({ type: 'text', default: '' }) description: string;
  @Column({ type: 'jsonb' }) access: RoleAccess;
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;
}

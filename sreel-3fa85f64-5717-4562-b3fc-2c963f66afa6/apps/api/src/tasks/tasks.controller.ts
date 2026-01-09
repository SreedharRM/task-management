import { Controller, Post, Body, UseGuards, Req, Get, Query, Put, Param, Delete, Patch, NotFoundException } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { AuditService } from './audit.service';
import { JwtAuthGuard, RbacGuard, Permissions } from '@sreel-3fa85f64-5717-4562-b3fc-2c963f66afa6/auth';
import { Permission, TaskStatus } from '@sreel-3fa85f64-5717-4562-b3fc-2c963f66afa6/data';
import { OrgsService } from '../orgs/orgs.service';

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(private tasksService: TasksService, private orgsService: OrgsService, private auditService: AuditService) {}

  @Post()
  @Permissions(Permission.CREATE_TASK)
  @UseGuards(RbacGuard)
  async create(@Body() body: any, @Req() req: any) {
    const user = req.user;
    // ensure organization context is set from authenticated user
    return this.tasksService.create({ ...body }, user.sub, user.organizationId);
  }

  @Get()
  @Permissions(Permission.READ_TASK)
  @UseGuards(RbacGuard)
  async findAll(@Query() query: any, @Req() req: any) {
    // resolve visible organizations for user's roles (simple approach: include the user's org and parents/children via OrgsService)
    const user = req.user;
    // For simplicity, allow orgs defined in query.organizationIds, otherwise user's org
    const visibleOrgs = query.organizationIds ? (Array.isArray(query.organizationIds) ? query.organizationIds : [query.organizationIds]) : [user.organizationId];
    return this.tasksService.findAll(query, visibleOrgs);
  }

  @Put(':id')
  @Permissions(Permission.UPDATE_TASK)
  @UseGuards(RbacGuard)
  async update(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    const user = req.user;
    return this.tasksService.update(id, body, user.sub);
  }

  @Patch(':id/toggle')
  @Permissions(Permission.TOGGLE_COMPLETE)
  @UseGuards(RbacGuard)
  async toggleComplete(@Param('id') id: string, @Req() req: any) {
    const user = req.user;
    const t = await this.tasksService.findById(id);
    if (!t) throw new NotFoundException('Task not found');
    const newStatus = t.status === TaskStatus.DONE ? TaskStatus.TODO : TaskStatus.DONE;
    return this.tasksService.update(id, { status: newStatus }, user.sub);
  }

  @Delete(':id')
  @Permissions(Permission.DELETE_TASK)
  @UseGuards(RbacGuard)
  async remove(@Param('id') id: string, @Req() req: any) {
    const user = req.user;
    return this.tasksService.remove(id, user.sub);
  }

  @Patch('order')
  @Permissions(Permission.UPDATE_TASK)
  @UseGuards(RbacGuard)
  async reorder(@Body('ids') ids: string[], @Req() req: any) {
    const user = req.user;
    return this.tasksService.reorder(ids, user.sub);
  }

  @Get('/audit-log')
  @Permissions(Permission.VIEW_AUDIT)
  @UseGuards(RbacGuard)
  async audit(@Req() req: any) {
    return this.auditService.getAll();
  }
}

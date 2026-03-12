import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  UsePipes,
  UseGuards,
  UseInterceptors,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { IdempotencyInterceptor } from '../../common/interceptors/idempotency.interceptor';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiParam,
  ApiHeader,
} from '@nestjs/swagger';
import { TaskService } from '../services/task.service';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import {
  CreateTaskSchema,
  UpdateTaskSchema,
  TaskFilterSchema,
} from '@tasks/shared';
import type {
  CreateTaskInput,
  UpdateTaskInput,
  TaskFilter,
} from '@tasks/shared';

interface AuthRequest extends Request {
  user: {
    id: string;
    email: string;
  };
}

@ApiTags('Tasks')
@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Post()
  @UseInterceptors(IdempotencyInterceptor)
  @ApiOperation({ summary: 'Create a new task' })
  @ApiHeader({ name: 'Idempotency-Key', description: 'Unique UUID to prevent duplicate requests', required: false })
  @ApiResponse({ status: 201, description: 'Task created successfully' })
  @ApiResponse({ status: 400, description: 'Validation failed' })
  @ApiResponse({ status: 409, description: 'Conflict: Request is already processing' })
  @UsePipes(new ZodValidationPipe(CreateTaskSchema))
  create(@Body() createTaskDto: CreateTaskInput, @Req() req: AuthRequest) {
    return this.taskService.createTask(req.user.id, createTaskDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all tasks with filtering and sorting' })
  @ApiResponse({ status: 200, description: 'List of tasks' })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: ['pending', 'in-progress', 'completed'],
  })
  @ApiQuery({
    name: 'priority',
    required: false,
    enum: ['low', 'medium', 'high'],
  })
  @ApiQuery({ name: 'assignee', required: false, type: String })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    enum: ['dueDate', 'priority', 'createdAt'],
  })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['asc', 'desc'] })
  @UsePipes(new ZodValidationPipe(TaskFilterSchema))
  findAll(@Query() filters: TaskFilter, @Req() req: AuthRequest) {
    return this.taskService.getAllTasks(req.user.id, filters);
  }

  @Get('statistics')
  @ApiOperation({
    summary: 'Get task statistics grouped by status and priority',
  })
  @ApiResponse({ status: 200, description: 'Task statistics' })
  getStatistics(@Req() req: AuthRequest) {
    return this.taskService.getStatistics(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a task by ID' })
  @ApiParam({ name: 'id', description: 'Task ID' })
  @ApiResponse({ status: 200, description: 'The found task' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  findOne(@Param('id') id: string, @Req() req: AuthRequest) {
    return this.taskService.getTaskById(id, req.user.id);
  }

  @Patch(':id')
  @UseInterceptors(IdempotencyInterceptor)
  @ApiOperation({ summary: 'Update a task' })
  @ApiHeader({ name: 'Idempotency-Key', description: 'Unique UUID to prevent duplicate requests', required: false })
  @ApiParam({ name: 'id', description: 'Task ID' })
  @ApiResponse({ status: 200, description: 'Task updated successfully' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  @ApiResponse({ status: 400, description: 'Validation failed' })
  @ApiResponse({ status: 409, description: 'Conflict: Request is already processing' })
  update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateTaskSchema))
    updateTaskDto: UpdateTaskInput,
    @Req() req: AuthRequest
  ) {
    return this.taskService.updateTask(id, req.user.id, updateTaskDto);
  }

  @Delete(':id')
  @UseInterceptors(IdempotencyInterceptor)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a task' })
  @ApiHeader({ name: 'Idempotency-Key', description: 'Unique UUID to prevent duplicate requests', required: false })
  @ApiParam({ name: 'id', description: 'Task ID' })
  @ApiResponse({ status: 204, description: 'Task deleted successfully' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  @ApiResponse({ status: 409, description: 'Conflict: Request is already processing' })
  remove(@Param('id') id: string, @Req() req: AuthRequest) {
    return this.taskService.deleteTask(id, req.user.id);
  }
}

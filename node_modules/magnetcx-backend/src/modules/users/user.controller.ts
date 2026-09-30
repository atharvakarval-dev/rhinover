import { Controller, Get, Post, Put, UseGuards, Request, Query, Param, Body, ParseIntPipe } from '@nestjs/common';
import { UserService } from './user.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { plainToInstance } from 'class-transformer';
import { GetCurrentUserResponseDto } from './dto/current-user.response.dto';
import { SearchUserDto } from './dto/search-user.dto';
import { ListUserDto } from './dto/list-user.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { SearchUserResponseDto } from './dto/search-user.response.dto';
import { ListUserResponseDto } from './dto/list-user.response.dto';
import { UserResponseDto } from './dto/user.response.dto';
import { CreateUserResponseDto } from './dto/create-user.response.dto';
import { UpdateUserResponseDto } from './dto/update-user.response.dto';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UserController {
    constructor(private readonly usersService: UserService) {}

    @Get('me')
    async getCurrentUser() {
        const user = await this.usersService.me();
        return plainToInstance(GetCurrentUserResponseDto, user);
    }

    @Post()
    async create(@Body() body: CreateUserDto) {
        const response = await this.usersService.create(body);
        return plainToInstance(CreateUserResponseDto, response);
    }

    @Get('search')
    async search(@Query() params: SearchUserDto) {
        const users = await this.usersService.search(params.query);
        return plainToInstance(SearchUserResponseDto, users);
    }

    @Get()
    async findAll(@Query() params: ListUserDto) {
        const listResponse = await this.usersService.findAll(params);
        return plainToInstance(ListUserResponseDto, listResponse);
    }

    @Get(':id')
    async findOne(@Param('id', ParseIntPipe) id: number) {
        const user = await this.usersService.findOne(id);
        return plainToInstance(UserResponseDto, user);
    }

    @Put(':id')
    async update(@Param('id', ParseIntPipe) id: number, @Body() body: UpdateUserDto) {
        const response = await this.usersService.update(id, body);
        return plainToInstance(UpdateUserResponseDto, response);
    }
}

import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { ActivityService } from "./activity.service";
import { ListActivityDto } from "./dto/list-activity.dto";
import { plainToInstance } from "class-transformer";
import { ListActivityResponseDto } from "./dto/list-activity.response.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@Controller('activities')
@UseGuards(JwtAuthGuard)
export class ActivityController {
    constructor(
        private readonly activityService: ActivityService
    ) { }

    @Get()
    async findAll(@Query() params: ListActivityDto) {
        const listResponse = await this.activityService.findAll(params);
        return plainToInstance(ListActivityResponseDto, listResponse);
    }
}
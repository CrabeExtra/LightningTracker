import { Controller, Get, Query } from '@nestjs/common';
import { StrikesService, type StrikeSvsRes } from '../Services/strikes.service';
import { Strike } from 'src/Database/entities/strike';

// generic controller

@Controller()
export class StrikeController {
  constructor(private readonly strikesService: StrikesService) {}

    @Get('record')
    beginRecording(): StrikeSvsRes {
        return this.strikesService.beginRecordingStrikes();
    }

    @Get('close')
    close(): StrikeSvsRes {
        return this.strikesService.stopRecordingStrikes();
    }

    @Get('strikes')
    getStrikes(
        @Query('page') page?: number | undefined,
        @Query('pageSize') pageSize?: number | undefined,
        @Query('sortField') sortField?: string | undefined,
        @Query('sortAscending') sortAscending?: boolean | undefined,
    ): Promise<Strike[]> {
        const pageNumber = Number(page) || 1;
        const pageSizeNumber = Number(pageSize) || 10;
        const sortFieldStr = String(sortField || "id");
        const ascending = Boolean(sortAscending);

        return this.strikesService.getStrikes({ 
            page: pageNumber,
            pageSize: pageSizeNumber,
            sortField: sortFieldStr,
            sortAscending: ascending ?? false,
        });
    }

    @Get('clear')
    clearStrikes()
    : StrikeSvsRes {
        return this.strikesService.clearStrikes();
    }
}

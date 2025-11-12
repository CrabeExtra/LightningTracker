import { Injectable } from '@nestjs/common';
import { Strike } from 'src/Database/entities/strike';
import strikes from '../Data/strikes.data.json';
import { listen, close } from './websocket.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Logger } from '@nestjs/common';

const logger = new Logger('StrikeService');

export interface StrikeSvsRes {
    success: boolean,
    reason?: string
}

// TODO, this could be in a generic interfaces file.    
export interface PageDetails {
    page: number,
    pageSize: number,
    sortField: string,
    sortAscending?: boolean 
}

@Injectable()
export class StrikesService {
     constructor(
        @InjectRepository(Strike)
        private readonly strikeRepo: Repository<Strike>,
    ) {}

    beginRecordingStrikes(): StrikeSvsRes {
        try {
            logger.log('Beginning to record strikes.')
            listen(strikes.url, JSON.stringify(strikes.initialMessage), this.recordStrike);
            return {
                success: true
            };
        } catch(error) {
            const e = processError(error)
            logger.error(error);
            return {
                success: false,
                reason: e
            }
        }
    }

    private recordStrike = async (strike: Strike) => {
        try {
            logger.log(`Recording strike: ${JSON.stringify(strike)}`)
            const query = this.strikeRepo.create(strike)
            await this.strikeRepo.save(query);

            logger.log(`Strike recorded successfully: ${JSON.stringify(query)}`);
        } catch(error) {
            const e = processError(error)
            logger.error(error);
            return {
                success: false,
                reason: e
            }
        }
        
    }

    stopRecordingStrikes(): StrikeSvsRes {
        try {
            close();
            return {
                success: true
            };
        } catch(error) {
            const e = processError(error)
            logger.error(error);
            return {
                success: false,
                reason: e
            }
        }
    }

    async getStrikes(pageDetails: PageDetails): Promise<Strike[]> {
        try {
            logger.log(JSON.stringify(pageDetails));
            
            return await this.strikeRepo.find({
                skip: (pageDetails.page - 1) * pageDetails.pageSize,
                take: pageDetails.pageSize,
                order: {
                    [pageDetails.sortField]: (pageDetails.sortAscending ?? false) ? 'ASC' : 'DESC',
                },
            });
        } catch(error) {
            const e = processError(error)
            logger.error(error);
            return [];
        }
    }

    clearStrikes(): StrikeSvsRes {
        try {
            this.strikeRepo.clear();
            return {
                success: true
            };
        } catch(error) {
            const e = processError(error)
            logger.error(error);
            return {
                success: false,
                reason: e
            }
        }
    }
    
}

const processError = (error: unknown) => {
    if (error instanceof Error) {
        logger.error("Caught an Error object:", error.message);
        return error.message;
    } else if (typeof error === 'string') {
        logger.error("Caught a string error:", error);
        return error;
    } else {
        logger.error("Caught an unknown error type:", error);
        return 'An un-processable error has occurred.';
    }
}
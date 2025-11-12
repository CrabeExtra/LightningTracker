import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import { Strike } from './entities/strike';

export default TypeOrmModule.forRoot({
    type: 'sqlite',
    database: join(__dirname, '..', '..', 'src', 'Database', 'SQL', 'strikes.sqlite'), 
    entities: [Strike],
    synchronize: true   
});
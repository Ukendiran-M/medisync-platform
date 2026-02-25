import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { NotesModule } from './notes/notes.module';
import { CollaborationModule } from './collaboration/collaboration.module';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        NotesModule,
        CollaborationModule,
    ],
})
export class ClinicaModule { }

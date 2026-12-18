import { MigrationInterface, QueryRunner } from "typeorm";

export class EventAttachmentFiles1797562017651 implements MigrationInterface {
    name = 'EventAttachmentFiles1797562017651'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Antes não havia upload: as linhas antigas só apontavam para um arquivo que nunca existiu.
        await queryRunner.query(`DELETE FROM "event_attachments"`);
        await queryRunner.query(`ALTER TABLE "event_attachments" DROP COLUMN "storage_key"`);
        await queryRunner.query(`ALTER TABLE "event_attachments" ADD "mime_type" character varying(100) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "event_attachments" ADD "size" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "event_attachments" ADD "data" bytea NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "event_attachments" DROP COLUMN "data"`);
        await queryRunner.query(`ALTER TABLE "event_attachments" DROP COLUMN "size"`);
        await queryRunner.query(`ALTER TABLE "event_attachments" DROP COLUMN "mime_type"`);
        await queryRunner.query(`ALTER TABLE "event_attachments" ADD "storage_key" character varying(300) NOT NULL`);
    }

}

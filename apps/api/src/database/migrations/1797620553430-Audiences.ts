import { MigrationInterface, QueryRunner } from "typeorm";

export class Audiences1797620553430 implements MigrationInterface {
    name = 'Audiences1797620553430'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "announcements" ADD "audience" character varying(20) NOT NULL DEFAULT 'all'`);
        await queryRunner.query(`ALTER TABLE "club_settings" ADD "board_access_code" character varying(40)`);
        await queryRunner.query(`ALTER TABLE "club_settings" ADD "board_access_code_version" integer NOT NULL DEFAULT '1'`);
        await queryRunner.query(`ALTER TABLE "events" ADD "audience" character varying(20) NOT NULL DEFAULT 'all'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "events" DROP COLUMN "audience"`);
        await queryRunner.query(`ALTER TABLE "club_settings" DROP COLUMN "board_access_code_version"`);
        await queryRunner.query(`ALTER TABLE "club_settings" DROP COLUMN "board_access_code"`);
        await queryRunner.query(`ALTER TABLE "announcements" DROP COLUMN "audience"`);
    }

}

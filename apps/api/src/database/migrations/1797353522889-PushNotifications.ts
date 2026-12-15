import { MigrationInterface, QueryRunner } from "typeorm";

export class PushNotifications1797353522889 implements MigrationInterface {
    name = 'PushNotifications1797353522889'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "push_devices" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "token" character varying(200) NOT NULL, "platform" character varying(10) NOT NULL, "role" character varying(20) NOT NULL, "access_code_version" integer, "leadership_user_id" uuid, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "last_seen_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_f847e055cb2f1c758694dd9b480" UNIQUE ("token"), CONSTRAINT "PK_46b68decfd1164e1a796f48dc4a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "events" ADD "reminder_sent_at" TIMESTAMP WITH TIME ZONE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "events" DROP COLUMN "reminder_sent_at"`);
        await queryRunner.query(`DROP TABLE "push_devices"`);
    }

}

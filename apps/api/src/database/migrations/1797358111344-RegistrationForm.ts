import { MigrationInterface, QueryRunner } from "typeorm";

export class RegistrationForm1797358111344 implements MigrationInterface {
    name = 'RegistrationForm1797358111344'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "registrations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "full_name" character varying(120) NOT NULL, "values" jsonb NOT NULL, "signature" jsonb NOT NULL, "status" character varying(10) NOT NULL DEFAULT 'pending', "entered_at" TIMESTAMP WITH TIME ZONE, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_6013e724d7b22929da9cd7282d1" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_3d402ac2b3d5de5403a2ff7cab" ON "registrations"  ("created_at") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_3d402ac2b3d5de5403a2ff7cab"`);
        await queryRunner.query(`DROP TABLE "registrations"`);
    }

}

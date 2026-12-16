import { MigrationInterface, QueryRunner } from "typeorm";

export class RegistrationReceipts1797380708149 implements MigrationInterface {
    name = 'RegistrationReceipts1797380708149'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "registration_receipts" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "identity_hash" character varying(64) NOT NULL, "year" integer NOT NULL, "allow_resubmit" boolean NOT NULL DEFAULT false, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_b39acd359a601f00a6597c02a22" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_15379406b3e6ea64b1a858ae39" ON "registration_receipts"  ("identity_hash") `);
        await queryRunner.query(`ALTER TABLE "registrations" ADD "identity_hash" character varying(64)`);
        await queryRunner.query(`CREATE INDEX "IDX_74174b850a4118a1345f82a70a" ON "registrations"  ("identity_hash") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_74174b850a4118a1345f82a70a"`);
        await queryRunner.query(`ALTER TABLE "registrations" DROP COLUMN "identity_hash"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_15379406b3e6ea64b1a858ae39"`);
        await queryRunner.query(`DROP TABLE "registration_receipts"`);
    }

}

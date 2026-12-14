import { MigrationInterface, QueryRunner } from "typeorm";

export class EstruturaInicial1797265927017 implements MigrationInterface {
    name = 'EstruturaInicial1797265927017'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "eventos" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "titulo" character varying(120) NOT NULL, "descricao" text, "tipo" character varying(20) NOT NULL, "local" character varying(200), "inicio" TIMESTAMP WITH TIME ZONE NOT NULL, "fim" TIMESTAMP WITH TIME ZONE, "criado_em" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "atualizado_em" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_40d4a3c6a4bfd24280cb97a509e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_fb093c3a5a94aad018f0cb102b" ON "eventos"  ("inicio") `);
        await queryRunner.query(`CREATE TABLE "anexos_evento" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "nome" character varying(160) NOT NULL, "chave_storage" character varying(300) NOT NULL, "evento_id" uuid NOT NULL, "criado_em" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_f8c3d6a3d985e8beee2a838349d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "usuarios_direcao" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "nome" character varying(120) NOT NULL, "email" character varying(160) NOT NULL, "cargo" character varying(60) NOT NULL, "senha_hash" character varying NOT NULL, "ativo" boolean NOT NULL DEFAULT true, "criado_em" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_fd8403c3dfb946a84ab7740650f" UNIQUE ("email"), CONSTRAINT "PK_b73476d7aaf259e7ea3a7c6e1fe" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "avisos" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "titulo" character varying(120) NOT NULL, "mensagem" text NOT NULL, "prioridade" character varying(20) NOT NULL DEFAULT 'normal', "autor_id" uuid NOT NULL, "criado_em" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_f5879845d8caa44151fd8747e21" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_6621deb9e71e8633e5d14332d6" ON "avisos"  ("criado_em") `);
        await queryRunner.query(`CREATE TABLE "config_clube" ("id" integer NOT NULL DEFAULT '1', "codigo_acesso" character varying(40) NOT NULL, "versao_codigo" integer NOT NULL DEFAULT '1', "atualizado_em" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_e1f5fde5e9b5298ecb58bf81e10" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "anexos_evento" ADD CONSTRAINT "FK_7aa25d275a7725cbfd8348940dd" FOREIGN KEY ("evento_id") REFERENCES "eventos"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "avisos" ADD CONSTRAINT "FK_bf5da535c43347facf4692400d3" FOREIGN KEY ("autor_id") REFERENCES "usuarios_direcao"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "avisos" DROP CONSTRAINT "FK_bf5da535c43347facf4692400d3"`);
        await queryRunner.query(`ALTER TABLE "anexos_evento" DROP CONSTRAINT "FK_7aa25d275a7725cbfd8348940dd"`);
        await queryRunner.query(`DROP TABLE "config_clube"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_6621deb9e71e8633e5d14332d6"`);
        await queryRunner.query(`DROP TABLE "avisos"`);
        await queryRunner.query(`DROP TABLE "usuarios_direcao"`);
        await queryRunner.query(`DROP TABLE "anexos_evento"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_fb093c3a5a94aad018f0cb102b"`);
        await queryRunner.query(`DROP TABLE "eventos"`);
    }

}

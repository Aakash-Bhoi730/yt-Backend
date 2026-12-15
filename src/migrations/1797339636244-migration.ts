import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1797339636244 implements MigrationInterface {
    name = 'Migration1797339636244'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`password_reset_tokens\` (\`id\` int NOT NULL AUTO_INCREMENT, \`userId\` int NOT NULL, \`tokenHash\` char(64) NOT NULL, \`expiresAt\` datetime(6) NOT NULL, \`usedAt\` datetime(6) NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), INDEX \`IDX_d6a19d4b4f6c62dcd29daa497e\` (\`userId\`), UNIQUE INDEX \`IDX_1143abb8c3fad8b06dd857a8c9\` (\`tokenHash\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`users\` ADD \`passwordChangedAt\` datetime(6) NULL`);
        await queryRunner.query(`ALTER TABLE \`password_reset_tokens\` ADD CONSTRAINT \`FK_d6a19d4b4f6c62dcd29daa497e2\` FOREIGN KEY (\`userId\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`password_reset_tokens\` DROP FOREIGN KEY \`FK_d6a19d4b4f6c62dcd29daa497e2\``);
        await queryRunner.query(`ALTER TABLE \`users\` DROP COLUMN \`passwordChangedAt\``);
        await queryRunner.query(`DROP INDEX \`IDX_1143abb8c3fad8b06dd857a8c9\` ON \`password_reset_tokens\``);
        await queryRunner.query(`DROP INDEX \`IDX_d6a19d4b4f6c62dcd29daa497e\` ON \`password_reset_tokens\``);
        await queryRunner.query(`DROP TABLE \`password_reset_tokens\``);
    }

}

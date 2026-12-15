import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1797336404940 implements MigrationInterface {
    name = 'Migration1797336404940'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`users\` (\`id\` int NOT NULL AUTO_INCREMENT, \`fullName\` varchar(100) NOT NULL, \`email\` varchar(150) NOT NULL, \`password\` varchar(255) NOT NULL, \`role\` enum ('admin', 'member') NOT NULL DEFAULT 'member', \`status\` enum ('active', 'inactive') NOT NULL DEFAULT 'active', \`lastLoginAt\` datetime NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` datetime(6) NULL, UNIQUE INDEX \`IDX_97672ac88f789774dd47f7c8be\` (\`email\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`comments\` (\`id\` int NOT NULL AUTO_INCREMENT, \`issueId\` int NOT NULL, \`authorId\` int NOT NULL, \`text\` text NOT NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` datetime(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`issue_activities\` (\`id\` int NOT NULL AUTO_INCREMENT, \`issueId\` int NOT NULL, \`actorId\` int NOT NULL, \`message\` varchar(500) NOT NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`issues\` (\`id\` int NOT NULL AUTO_INCREMENT, \`key\` varchar(20) NOT NULL, \`number\` int NOT NULL, \`projectId\` int NOT NULL, \`title\` varchar(200) NOT NULL, \`description\` text NULL, \`state\` enum ('open', 'in_progress', 'in_review', 'done') NOT NULL DEFAULT 'open', \`priority\` enum ('critical', 'major', 'normal', 'minor') NOT NULL DEFAULT 'normal', \`type\` enum ('bug', 'task', 'feature', 'improvement') NOT NULL DEFAULT 'task', \`assigneeId\` int NULL, \`reporterId\` int NOT NULL, \`environment\` varchar(100) NULL, \`modules\` json NOT NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` datetime(6) NULL, INDEX \`IDX_1c59f2aca0f41c933570c641c2\` (\`projectId\`, \`state\`), UNIQUE INDEX \`IDX_6fff7b9344e0ddc8831844611b\` (\`projectId\`, \`number\`), UNIQUE INDEX \`IDX_f1b4b8a3c04159d1e185de2b52\` (\`key\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`projects\` (\`id\` int NOT NULL AUTO_INCREMENT, \`key\` varchar(5) NOT NULL, \`name\` varchar(100) NOT NULL, \`description\` varchar(500) NULL, \`color\` varchar(7) NOT NULL DEFAULT '#008eff', \`leadId\` int NOT NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` datetime(6) NULL, UNIQUE INDEX \`IDX_63e67599567b2126cfef14e147\` (\`key\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`field_values\` (\`id\` int NOT NULL AUTO_INCREMENT, \`kind\` enum ('environment', 'module') NOT NULL, \`label\` varchar(100) NOT NULL, \`color\` varchar(7) NULL, \`badge\` varchar(2) NULL, \`hint\` varchar(150) NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_1c46af75eabda65aed02814304\` (\`kind\`, \`label\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`comments\` ADD CONSTRAINT \`FK_87df5cc9d40c252f38b85618be1\` FOREIGN KEY (\`issueId\`) REFERENCES \`issues\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`comments\` ADD CONSTRAINT \`FK_4548cc4a409b8651ec75f70e280\` FOREIGN KEY (\`authorId\`) REFERENCES \`users\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`issue_activities\` ADD CONSTRAINT \`FK_6e37d2a20040e0ddefd8a6cabeb\` FOREIGN KEY (\`issueId\`) REFERENCES \`issues\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`issue_activities\` ADD CONSTRAINT \`FK_ec16a27188300934edb35a2f1b1\` FOREIGN KEY (\`actorId\`) REFERENCES \`users\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`issues\` ADD CONSTRAINT \`FK_9f82fdfad8087663f95e203da67\` FOREIGN KEY (\`projectId\`) REFERENCES \`projects\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`issues\` ADD CONSTRAINT \`FK_9a9187fec2a363ed3bbea2a6b63\` FOREIGN KEY (\`assigneeId\`) REFERENCES \`users\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`issues\` ADD CONSTRAINT \`FK_084190ca006e446a6387baef595\` FOREIGN KEY (\`reporterId\`) REFERENCES \`users\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`projects\` ADD CONSTRAINT \`FK_646afe752c665e1b454a6e0dcc0\` FOREIGN KEY (\`leadId\`) REFERENCES \`users\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`projects\` DROP FOREIGN KEY \`FK_646afe752c665e1b454a6e0dcc0\``);
        await queryRunner.query(`ALTER TABLE \`issues\` DROP FOREIGN KEY \`FK_084190ca006e446a6387baef595\``);
        await queryRunner.query(`ALTER TABLE \`issues\` DROP FOREIGN KEY \`FK_9a9187fec2a363ed3bbea2a6b63\``);
        await queryRunner.query(`ALTER TABLE \`issues\` DROP FOREIGN KEY \`FK_9f82fdfad8087663f95e203da67\``);
        await queryRunner.query(`ALTER TABLE \`issue_activities\` DROP FOREIGN KEY \`FK_ec16a27188300934edb35a2f1b1\``);
        await queryRunner.query(`ALTER TABLE \`issue_activities\` DROP FOREIGN KEY \`FK_6e37d2a20040e0ddefd8a6cabeb\``);
        await queryRunner.query(`ALTER TABLE \`comments\` DROP FOREIGN KEY \`FK_4548cc4a409b8651ec75f70e280\``);
        await queryRunner.query(`ALTER TABLE \`comments\` DROP FOREIGN KEY \`FK_87df5cc9d40c252f38b85618be1\``);
        await queryRunner.query(`DROP INDEX \`IDX_1c46af75eabda65aed02814304\` ON \`field_values\``);
        await queryRunner.query(`DROP TABLE \`field_values\``);
        await queryRunner.query(`DROP INDEX \`IDX_63e67599567b2126cfef14e147\` ON \`projects\``);
        await queryRunner.query(`DROP TABLE \`projects\``);
        await queryRunner.query(`DROP INDEX \`IDX_f1b4b8a3c04159d1e185de2b52\` ON \`issues\``);
        await queryRunner.query(`DROP INDEX \`IDX_6fff7b9344e0ddc8831844611b\` ON \`issues\``);
        await queryRunner.query(`DROP INDEX \`IDX_1c59f2aca0f41c933570c641c2\` ON \`issues\``);
        await queryRunner.query(`DROP TABLE \`issues\``);
        await queryRunner.query(`DROP TABLE \`issue_activities\``);
        await queryRunner.query(`DROP TABLE \`comments\``);
        await queryRunner.query(`DROP INDEX \`IDX_97672ac88f789774dd47f7c8be\` ON \`users\``);
        await queryRunner.query(`DROP TABLE \`users\``);
    }

}

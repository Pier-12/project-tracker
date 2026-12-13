<?php

namespace App\Tests\Api;

use App\Enum\TaskStatus;
use App\Tests\ApiWebTestCase;

final class StatsTest extends ApiWebTestCase
{
    public function testStatsCountTasksByStatusAndOverdue(): void
    {
        $owner = $this->createUser('owner@example.com');
        $project = $this->createProject($owner, 'Refonte du site');

        $this->createTask($project, 'À faire');
        $this->createTask($project, 'En cours', TaskStatus::InProgress);
        $this->createTask($project, 'Terminée en retard', TaskStatus::Done, new \DateTimeImmutable('-3 days'));
        $this->createTask($project, 'En retard', TaskStatus::Todo, new \DateTimeImmutable('-2 days'));

        $stats = $this->api('GET', '/api/stats', null, $this->login($owner));

        $this->assertStatus(200);
        $this->assertSame(1, $stats['totals']['projects']);
        $this->assertSame(4, $stats['totals']['tasks']);
        $this->assertSame(1, $stats['totals']['done']);
        $this->assertSame(1, $stats['totals']['overdue']);
        $this->assertSame(['todo' => 2, 'in_progress' => 1, 'done' => 1], $stats['byStatus']);
        $this->assertCount(1, $stats['overdueTasks']);
        $this->assertSame('En retard', $stats['overdueTasks'][0]['title']);
    }

    public function testStatsOnlyCountOwnData(): void
    {
        $owner = $this->createUser('owner@example.com');
        $stranger = $this->createUser('stranger@example.com');
        $project = $this->createProject($owner);
        $this->createTask($project, 'Tâche', TaskStatus::Todo, new \DateTimeImmutable('-1 day'));

        $stats = $this->api('GET', '/api/stats', null, $this->login($stranger));

        $this->assertStatus(200);
        $this->assertSame(0, $stats['totals']['projects']);
        $this->assertSame(0, $stats['totals']['tasks']);
        $this->assertSame(0, $stats['totals']['overdue']);
    }

    public function testMemberStatsIncludeSharedProject(): void
    {
        $owner = $this->createUser('owner@example.com');
        $member = $this->createUser('member@example.com');
        $project = $this->createProject($owner);
        $this->addMember($project, $member);
        $this->createTask($project, 'Partagée');

        $stats = $this->api('GET', '/api/stats', null, $this->login($member));

        $this->assertStatus(200);
        $this->assertSame(1, $stats['totals']['projects']);
        $this->assertSame(1, $stats['totals']['tasks']);
    }
}
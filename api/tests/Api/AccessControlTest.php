<?php

namespace App\Tests\Api;

use App\Tests\ApiWebTestCase;

final class AccessControlTest extends ApiWebTestCase
{
    public function testOwnerCanCreateListUpdateAndDeleteOwnProject(): void
    {
        $owner = $this->createUser('owner@example.com');
        $token = $this->login($owner);

        $created = $this->api('POST', '/api/projects', ['name' => 'Refonte du site', 'description' => 'Test'], $token);
        $this->assertStatus(201);
        $this->assertSame('Refonte du site', $created['name']);

        $list = $this->api('GET', '/api/projects', null, $token);
        $this->assertStatus(200);
        $this->assertSame(1, $list['totalItems']);

        $updated = $this->api('PATCH', '/api/projects/'.$created['id'], ['name' => 'Nouveau nom'], $token);
        $this->assertStatus(200);
        $this->assertSame('Nouveau nom', $updated['name']);

        $this->api('DELETE', '/api/projects/'.$created['id'], null, $token);
        $this->assertStatus(204);
    }

    public function testStrangerDoesNotSeeOthersProjectsInTheList(): void
    {
        $owner = $this->createUser('owner@example.com');
        $stranger = $this->createUser('stranger@example.com');
        $this->createProject($owner);

        $list = $this->api('GET', '/api/projects', null, $this->login($stranger));

        $this->assertStatus(200);
        $this->assertSame(0, $list['totalItems']);
    }

    public function testStrangerCannotReadUpdateOrDeleteOthersProject(): void
    {
        $owner = $this->createUser('owner@example.com');
        $stranger = $this->createUser('stranger@example.com');
        $project = $this->createProject($owner);
        $token = $this->login($stranger);
        $uri = '/api/projects/'.$project->getId();

        $this->api('GET', $uri, null, $token);
        $this->assertStatus(403);

        $this->api('PATCH', $uri, ['name' => 'Piraté'], $token);
        $this->assertStatus(403);

        $this->api('DELETE', $uri, null, $token);
        $this->assertStatus(403);
    }

    public function testOwnerCanCreateAndReadTasks(): void
    {
        $owner = $this->createUser('owner@example.com');
        $project = $this->createProject($owner);
        $token = $this->login($owner);

        $task = $this->api('POST', '/api/tasks', [
            'title' => 'Préparer la démo',
            'priority' => 1,
            'project' => '/api/projects/'.$project->getId(),
        ], $token);
        $this->assertStatus(201);
        $this->assertSame('todo', $task['status']);

        $list = $this->api('GET', '/api/tasks?project=/api/projects/'.$project->getId(), null, $token);
        $this->assertStatus(200);
        $this->assertSame(1, $list['totalItems']);
    }

    public function testOwnerCanChangeTaskStatus(): void
    {
        $owner = $this->createUser('owner@example.com');
        $task = $this->createTask($this->createProject($owner), 'À terminer');
        $token = $this->login($owner);

        $updated = $this->api('PATCH', '/api/tasks/'.$task->getId(), ['status' => 'done'], $token);

        $this->assertStatus(200);
        $this->assertSame('done', $updated['status']);
    }

    public function testStrangerCannotAccessOthersTasks(): void
    {
        $owner = $this->createUser('owner@example.com');
        $stranger = $this->createUser('stranger@example.com');
        $project = $this->createProject($owner);
        $task = $this->createTask($project, 'Secrète');
        $token = $this->login($stranger);

        $list = $this->api('GET', '/api/tasks', null, $token);
        $this->assertStatus(200);
        $this->assertSame(0, $list['totalItems']);

        $this->api('GET', '/api/tasks/'.$task->getId(), null, $token);
        $this->assertStatus(403);

        $this->api('PATCH', '/api/tasks/'.$task->getId(), ['status' => 'done'], $token);
        $this->assertStatus(403);

        $this->api('DELETE', '/api/tasks/'.$task->getId(), null, $token);
        $this->assertStatus(403);
    }

    public function testStrangerCannotCreateTaskInOthersProject(): void
    {
        $owner = $this->createUser('owner@example.com');
        $stranger = $this->createUser('stranger@example.com');
        $project = $this->createProject($owner);

        $this->api('POST', '/api/tasks', [
            'title' => 'Intrusion',
            'project' => '/api/projects/'.$project->getId(),
        ], $this->login($stranger));

        $this->assertStatus(403);
    }

    public function testMemberCanViewProjectAndAddTasks(): void
    {
        $owner = $this->createUser('owner@example.com');
        $member = $this->createUser('member@example.com');
        $project = $this->createProject($owner);
        $this->addMember($project, $member);
        $token = $this->login($member);

        $list = $this->api('GET', '/api/projects', null, $token);
        $this->assertStatus(200);
        $this->assertSame(1, $list['totalItems']);

        $this->api('GET', '/api/projects/'.$project->getId(), null, $token);
        $this->assertStatus(200);

        $this->api('POST', '/api/tasks', [
            'title' => 'Tâche du membre',
            'project' => '/api/projects/'.$project->getId(),
        ], $token);
        $this->assertStatus(201);
    }

    public function testMemberCannotDeleteProject(): void
    {
        $owner = $this->createUser('owner@example.com');
        $member = $this->createUser('member@example.com');
        $project = $this->createProject($owner);
        $this->addMember($project, $member);

        $this->api('DELETE', '/api/projects/'.$project->getId(), null, $this->login($member));

        $this->assertStatus(403);
    }

    public function testAdminSeesEverything(): void
    {
        $owner = $this->createUser('owner@example.com');
        $admin = $this->createUser('admin@example.com', ['ROLE_ADMIN']);
        $project = $this->createProject($owner);
        $this->createTask($project, 'Une tâche');
        $token = $this->login($admin);

        $projects = $this->api('GET', '/api/projects', null, $token);
        $this->assertStatus(200);
        $this->assertSame(1, $projects['totalItems']);

        $tasks = $this->api('GET', '/api/tasks', null, $token);
        $this->assertStatus(200);
        $this->assertSame(1, $tasks['totalItems']);

        $this->api('GET', '/api/projects/'.$project->getId(), null, $token);
        $this->assertStatus(200);
    }
}
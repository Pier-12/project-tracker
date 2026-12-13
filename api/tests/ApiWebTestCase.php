<?php

namespace App\Tests;

use App\Entity\Project;
use App\Entity\ProjectMember;
use App\Entity\Task;
use App\Entity\User;
use App\Enum\TaskStatus;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

abstract class ApiWebTestCase extends WebTestCase
{
    protected const PASSWORD = 'password123';

    protected KernelBrowser $client;

    protected function setUp(): void
    {
        $this->client = static::createClient();
        $this->resetDatabase();
    }

    protected function em(): EntityManagerInterface
    {
        return static::getContainer()->get('doctrine')->getManager();
    }

    private function resetDatabase(): void
    {
        $connection = $this->em()->getConnection();

        $database = (string) $connection->getDatabase();
        if (!str_ends_with($database, '_test')) {
            throw new \RuntimeException(sprintf('Les tests doivent utiliser une base "_test" (base actuelle : "%s").', $database));
        }

        $connection->executeStatement('SET FOREIGN_KEY_CHECKS=0');
        foreach ($connection->createSchemaManager()->listTableNames() as $table) {
            if ('doctrine_migration_versions' === $table) {
                continue;
            }
            $connection->executeStatement(sprintf('TRUNCATE TABLE `%s`', $table));
        }
        $connection->executeStatement('SET FOREIGN_KEY_CHECKS=1');
    }

    /**
     * Envoie une requête à l'API et renvoie le JSON décodé.
     */
    protected function api(string $method, string $uri, ?array $body = null, ?string $token = null): array
    {
        $server = [
            'HTTP_ACCEPT' => 'application/ld+json',
            'CONTENT_TYPE' => 'PATCH' === $method ? 'application/merge-patch+json' : 'application/json',
        ];
        if (null !== $token) {
            $server['HTTP_AUTHORIZATION'] = 'Bearer '.$token;
        }

        $this->client->request(
            $method,
            $uri,
            server: $server,
            content: null !== $body ? json_encode($body, JSON_THROW_ON_ERROR) : null,
        );

        $content = $this->client->getResponse()->getContent();

        return $content ? (json_decode($content, true) ?? []) : [];
    }

    protected function assertStatus(int $expected): void
    {
        $response = $this->client->getResponse();
        $this->assertSame($expected, $response->getStatusCode(), (string) $response->getContent());
    }

    protected function createUser(string $email, array $roles = []): User
    {
        $user = (new User())->setEmail($email)->setName('Test')->setRoles($roles);
        $hasher = static::getContainer()->get(UserPasswordHasherInterface::class);
        $user->setPassword($hasher->hashPassword($user, self::PASSWORD));

        $em = $this->em();
        $em->persist($user);
        $em->flush();

        return $user;
    }

    protected function login(User $user): string
    {
        $data = $this->api('POST', '/api/login', [
            'email' => $user->getEmail(),
            'password' => self::PASSWORD,
        ]);
        $this->assertStatus(200);

        return $data['token'];
    }

    protected function createProject(User $owner, string $name = 'Projet'): Project
    {
        $em = $this->em();
        $project = (new Project())
            ->setName($name)
            ->setOwner($em->getReference(User::class, $owner->getId()));
        $em->persist($project);
        $em->flush();

        return $project;
    }

    protected function addMember(Project $project, User $user): void
    {
        $em = $this->em();
        $member = (new ProjectMember())
            ->setProject($em->getReference(Project::class, $project->getId()))
            ->setUser($em->getReference(User::class, $user->getId()));
        $em->persist($member);
        $em->flush();
    }

    protected function createTask(
        Project $project,
        string $title,
        TaskStatus $status = TaskStatus::Todo,
        ?\DateTimeImmutable $dueDate = null,
    ): Task {
        $em = $this->em();
        $task = (new Task())
            ->setTitle($title)
            ->setStatus($status)
            ->setDueDate($dueDate)
            ->setProject($em->getReference(Project::class, $project->getId()));
        $em->persist($task);
        $em->flush();

        return $task;
    }
}
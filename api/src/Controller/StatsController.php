<?php

namespace App\Controller;

use App\Entity\Project;
use App\Entity\ProjectMember;
use App\Entity\Task;
use App\Entity\User;
use App\Enum\TaskStatus;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\QueryBuilder;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

class StatsController extends AbstractController
{
    #[Route('/api/stats', name: 'api_stats', methods: ['GET'])]
    public function __invoke(EntityManagerInterface $em): JsonResponse
    {
        $user = $this->getUser();
        if (!$user instanceof User) {
            return $this->json(['error' => 'Non authentifié.'], 401);
        }
        $isAdmin = $this->isGranted('ROLE_ADMIN');

        // Projets visibles (y compris ceux sans tâche)
        $projects = [];
        $rows = $this->visible(
            $em->createQueryBuilder()
                ->select('p.id AS id, p.name AS name')
                ->from(Project::class, 'p')
                ->orderBy('p.name', 'ASC'),
            $user,
            $isAdmin,
        )->getQuery()->getArrayResult();

        foreach ($rows as $r) {
            $projects[$r['id']] = [
                'id' => (int) $r['id'],
                'name' => $r['name'],
                'todo' => 0,
                'in_progress' => 0,
                'done' => 0,
            ];
        }

        // Tâches par projet et par statut
        $byStatus = ['todo' => 0, 'in_progress' => 0, 'done' => 0];
        $rows = $this->visible(
            $em->createQueryBuilder()
                ->select('p.id AS projectId, t.status AS status, COUNT(t.id) AS total')
                ->from(Task::class, 't')
                ->join('t.project', 'p')
                ->groupBy('p.id')
                ->addGroupBy('t.status'),
            $user,
            $isAdmin,
        )->getQuery()->getArrayResult();

        foreach ($rows as $r) {
            $status = $r['status'] instanceof \BackedEnum ? $r['status']->value : (string) $r['status'];
            $count = (int) $r['total'];
            if (isset($byStatus[$status])) {
                $byStatus[$status] += $count;
            }
            if (isset($projects[$r['projectId']][$status])) {
                $projects[$r['projectId']][$status] += $count;
            }
        }

        // Tâches en retard : échéance dépassée et pas terminées
        $now = new \DateTimeImmutable();
        $overdue = (int) $this->visible(
            $em->createQueryBuilder()
                ->select('COUNT(t.id)')
                ->from(Task::class, 't')
                ->join('t.project', 'p')
                ->andWhere('t.dueDate IS NOT NULL AND t.dueDate < :now AND t.status <> :done')
                ->setParameter('now', $now, Types::DATETIME_IMMUTABLE)
                ->setParameter('done', TaskStatus::Done->value),
            $user,
            $isAdmin,
        )->getQuery()->getSingleScalarResult();

        $overdueRows = $this->visible(
            $em->createQueryBuilder()
                ->select('t.id AS id, t.title AS title, t.dueDate AS dueDate, p.id AS projectId, p.name AS projectName')
                ->from(Task::class, 't')
                ->join('t.project', 'p')
                ->andWhere('t.dueDate IS NOT NULL AND t.dueDate < :now AND t.status <> :done')
                ->setParameter('now', $now, Types::DATETIME_IMMUTABLE)
                ->setParameter('done', TaskStatus::Done->value)
                ->orderBy('t.dueDate', 'ASC')
                ->setMaxResults(5),
            $user,
            $isAdmin,
        )->getQuery()->getArrayResult();

        $overdueTasks = array_map(static fn (array $r) => [
            'id' => (int) $r['id'],
            'title' => $r['title'],
            'dueDate' => $r['dueDate']->format(\DATE_ATOM),
            'projectId' => (int) $r['projectId'],
            'projectName' => $r['projectName'],
        ], $overdueRows);

        return $this->json([
            'totals' => [
                'projects' => count($projects),
                'tasks' => array_sum($byStatus),
                'done' => $byStatus['done'],
                'overdue' => $overdue,
            ],
            'byStatus' => $byStatus,
            'byProject' => array_values($projects),
            'overdueTasks' => $overdueTasks,
        ]);
    }

    private function visible(QueryBuilder $qb, User $user, bool $isAdmin): QueryBuilder
    {
        if ($isAdmin) {
            return $qb;
        }

        return $qb
            ->andWhere(sprintf(
                'p.owner = :me OR EXISTS (SELECT pm.id FROM %s pm WHERE pm.project = p AND pm.user = :me)',
                ProjectMember::class,
            ))
            ->setParameter('me', $user);
    }
}
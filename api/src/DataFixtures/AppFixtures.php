<?php

namespace App\DataFixtures;

use App\Entity\Project;
use App\Entity\ProjectMember;
use App\Entity\Task;
use App\Entity\User;
use App\Enum\TaskStatus;
use Doctrine\Bundle\FixturesBundle\Fixture;
use Doctrine\Persistence\ObjectManager;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

class AppFixtures extends Fixture
{
    private const PASSWORD = 'password123';

    public function __construct(private UserPasswordHasherInterface $hasher)
    {
    }

    public function load(ObjectManager $manager): void
    {
        $demo = $this->user($manager, 'demo@example.com', 'Alex Martin');
        $camille = $this->user($manager, 'camille@example.com', 'Camille Durand');
        $this->user($manager, 'admin@example.com', 'Administrateur', ['ROLE_ADMIN']);

        // Projet 1 : le plus fourni, avec des retards pour le dashboard
        $site = $this->project($manager, $demo, 'Refonte du site vitrine', 'Nouveau site pour le cabinet : maquettes, intégration et mise en ligne.');
        $this->task($manager, $site, 'Valider les maquettes', TaskStatus::Done, 1, '-6 days');
        $this->task($manager, $site, 'Rédiger les textes des pages', TaskStatus::Done, 2, '-3 days');
        $this->task($manager, $site, 'Intégrer la page d’accueil', TaskStatus::InProgress, 1, '+2 days');
        $this->task($manager, $site, 'Optimiser les images', TaskStatus::InProgress, 3, '+6 days');
        $this->task($manager, $site, 'Configurer le formulaire de contact', TaskStatus::Todo, 2, '-1 day');
        $this->task($manager, $site, 'Tester sur mobile', TaskStatus::Todo, 2, '+9 days');
        $this->task($manager, $site, 'Mettre en ligne', TaskStatus::Todo, 1, '+14 days');

        // Projet 2 : plus calme
        $app = $this->project($manager, $demo, 'Application de réservation', 'Prise de rendez-vous en ligne pour un salon de coiffure.');
        $this->task($manager, $app, 'Définir le parcours de réservation', TaskStatus::Done, 1, '-10 days');
        $this->task($manager, $app, 'Créer le calendrier des créneaux', TaskStatus::InProgress, 1, '+4 days');
        $this->task($manager, $app, 'Envoyer les emails de confirmation', TaskStatus::Todo, 2, '+11 days');
        $this->task($manager, $app, 'Ajouter le back-office', TaskStatus::Todo, 3, '+20 days');

        // Projet 3 : archivé
        $audit = $this->project($manager, $demo, 'Audit de sécurité', 'Revue des accès et des mots de passe de l’équipe.', 'archived');
        $this->task($manager, $audit, 'Lister les comptes actifs', TaskStatus::Done, 2, '-30 days');
        $this->task($manager, $audit, 'Rédiger le rapport', TaskStatus::Done, 1, '-25 days');

        // Projet de Camille, partagé avec Alex (démontre les droits des membres)
        $campagne = $this->project($manager, $camille, 'Campagne de printemps', 'Calendrier éditorial et visuels pour les réseaux.');
        $this->task($manager, $campagne, 'Choisir les visuels', TaskStatus::InProgress, 2, '+3 days');
        $this->task($manager, $campagne, 'Planifier les publications', TaskStatus::Todo, 2, '+8 days');

        $member = (new ProjectMember())->setProject($campagne)->setUser($demo);
        $manager->persist($member);

        $manager->flush();
    }

    private function user(ObjectManager $manager, string $email, string $name, array $roles = []): User
    {
        $user = (new User())->setEmail($email)->setName($name)->setRoles($roles);
        $user->setPassword($this->hasher->hashPassword($user, self::PASSWORD));
        $manager->persist($user);

        return $user;
    }

    private function project(ObjectManager $manager, User $owner, string $name, string $description, string $status = 'active'): Project
    {
        $project = (new Project())
            ->setName($name)
            ->setDescription($description)
            ->setStatus($status)
            ->setOwner($owner);
        $manager->persist($project);

        return $project;
    }

    private function task(ObjectManager $manager, Project $project, string $title, TaskStatus $status, int $priority, ?string $due): void
    {
        $task = (new Task())
            ->setTitle($title)
            ->setStatus($status)
            ->setPriority($priority)
            ->setDueDate(null !== $due ? new \DateTimeImmutable($due) : null)
            ->setProject($project);
        $manager->persist($task);
    }
}
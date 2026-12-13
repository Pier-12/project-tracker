<?php

namespace App\Entity;

use App\Enum\TaskStatus;
use Doctrine\ORM\Mapping as ORM;
use ApiPlatform\Doctrine\Orm\Filter\SearchFilter;
use ApiPlatform\Metadata\ApiFilter;
use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Delete;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\Metadata\Post;
use Symfony\Component\Serializer\Attribute\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ApiResource(
    operations: [
        new GetCollection(),
        new Get(security: "is_granted('PROJECT_VIEW', object.getProject())"),
        new Post(securityPostDenormalize: "object.getProject() !== null and is_granted('PROJECT_EDIT', object.getProject())"),
        new Patch(
            security: "is_granted('PROJECT_EDIT', object.getProject())",
            securityPostDenormalize: "is_granted('PROJECT_EDIT', object.getProject())",
        ),
        new Delete(security: "is_granted('PROJECT_EDIT', object.getProject())"),
    ],
    normalizationContext: ['groups' => ['task:read']],
    denormalizationContext: ['groups' => ['task:write']],
    order: ['createdAt' => 'DESC'],
)]
#[ApiFilter(SearchFilter::class, properties: ['project' => 'exact', 'status' => 'exact'])]

#[ORM\Entity]
class Task
{
    #[ORM\Id, ORM\GeneratedValue, ORM\Column]
    #[Groups(['task:read'])] 
    private ?int $id = null;

    #[ORM\Column(length: 200)]
    #[Groups(['task:read', 'task:write'])]
    #[Assert\NotBlank, Assert\Length(max: 200)]
    private string $title = '';

    #[ORM\Column(type: 'text', nullable: true)]
    #[Groups(['task:read', 'task:write'])]
    private ?string $description = null;

    #[ORM\Column(enumType: TaskStatus::class)]
    #[Groups(['task:read', 'task:write'])]
    private TaskStatus $status = TaskStatus::Todo;

    #[ORM\Column(type: 'smallint')]
    #[Groups(['task:read', 'task:write'])]
    #[Assert\Range(min: 1, max: 3)]
    private int $priority = 2; // 1 = haute, 2 = normale, 3 = basse

    #[ORM\Column(nullable: true)]
    #[Groups(['task:read', 'task:write'])]
    private ?\DateTimeImmutable $dueDate = null;

    #[ORM\Column]
    #[Groups(['task:read'])]
    private \DateTimeImmutable $createdAt;

    #[ORM\ManyToOne(inversedBy: 'tasks')]
    #[Groups(['task:read', 'task:write'])]
    #[Assert\NotNull]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]

    private ?Project $project = null;

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(nullable: true, onDelete: 'SET NULL')]
    private ?User $assignee = null;

    public function __construct()
    {
        $this->createdAt = new \DateTimeImmutable();
    }

    public function getId(): ?int { return $this->id; }

    public function getTitle(): string { return $this->title; }
    public function setTitle(string $title): static { $this->title = $title; return $this; }

    public function getDescription(): ?string { return $this->description; }
    public function setDescription(?string $description): static { $this->description = $description; return $this; }

    public function getStatus(): TaskStatus { return $this->status; }
    public function setStatus(TaskStatus $status): static { $this->status = $status; return $this; }

    public function getPriority(): int { return $this->priority; }
    public function setPriority(int $priority): static { $this->priority = $priority; return $this; }

    public function getDueDate(): ?\DateTimeImmutable { return $this->dueDate; }
    public function setDueDate(?\DateTimeImmutable $dueDate): static { $this->dueDate = $dueDate; return $this; }

    public function getCreatedAt(): \DateTimeImmutable { return $this->createdAt; }

    public function getProject(): ?Project { return $this->project; }
    public function setProject(?Project $project): static { $this->project = $project; return $this; }

    public function getAssignee(): ?User { return $this->assignee; }
    public function setAssignee(?User $assignee): static { $this->assignee = $assignee; return $this; }
}
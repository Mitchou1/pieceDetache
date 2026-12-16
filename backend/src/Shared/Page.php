<?php
namespace App\Shared;
use Symfony\Component\Validator\Constraints as Assert;
final readonly class Page
{
    public function __construct(
        #[Assert\Range(min:1,max:100000)] public int $page,
        #[Assert\Range(min:1,max:100)] public int $limit,
        #[Assert\Length(max:100)] public string $q,
        #[Assert\Choice(['asc','desc'])] public string $sort,
        #[Assert\Uuid] public ?string $warehouse,
        #[Assert\Uuid] public ?string $category
    ) {}
}
